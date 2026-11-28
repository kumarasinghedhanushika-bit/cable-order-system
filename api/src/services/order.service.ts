
import { prisma } from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import { selectDrum } from "../utils/drum-selection.js";

export interface CreateOrderInput {
orderNumber: string;
customerId: number;
lines: {
productId: number;
lengthMetres: number;
}[];
}

async function createOrderTransaction(input: CreateOrderInput) {
return prisma.$transaction(
async (tx) => {
    const customer = await tx.customer.findUnique({
    where: { id: input.customerId },
    });

    if (!customer) {
    throw new Error("CUSTOMER_NOT_FOUND");
    }

    const order = await tx.order.create({
    data: {
        orderNumber: input.orderNumber,
        customerId: input.customerId,
    },
    });

    for (const requestedLine of input.lines) {
    const { productId, lengthMetres } = requestedLine;

    const product = await tx.product.findUnique({
        where: { id: productId },
    });

    if (!product) {
        throw new Error("PRODUCT_NOT_FOUND");
    }

    if (product.status !== "ACTIVE") {
        throw new Error("PRODUCT_DISCONTINUED");
    }

    if (
        !Number.isInteger(lengthMetres) ||
        lengthMetres < product.minCutLength
    ) {
        throw new Error("INVALID_CUT_LENGTH");
    }

    const availableDrums = await tx.drum.findMany({
        where: {
        productId,
        remainingMetres: {
            gte: lengthMetres,
        },
        },
    });

    const selection = selectDrum(
        availableDrums,
        productId,
        lengthMetres
    );

    if (!selection) {
        throw new Error("INSUFFICIENT_STOCK");
    }

    // Update stock using the previous value to prevent
    // two orders from consuming the same stock.
    const stockUpdate = await tx.drum.updateMany({
        where: {
        id: selection.drum.id,
        remainingMetres: selection.drum.remainingMetres,
        },
        data: {
        remainingMetres: selection.remainingAfterCut,
        },
    });

    if (stockUpdate.count !== 1) {
        throw new Error("STOCK_CONFLICT");
    }

    const lineTotal = lengthMetres * product.pricePerMetre;

    const orderLine = await tx.orderLine.create({
        data: {
        orderId: order.id,
        productId,
        lengthMetres,
        pricePerMetre: product.pricePerMetre,
        lineTotal,
        },
    });

    await tx.allocation.create({
        data: {
        orderLineId: orderLine.id,
        drumId: selection.drum.id,
        cutMetres: selection.cutMetres,
        leftoverMetres: selection.leftoverMetres,
        },
    });

    if (selection.scrapMetres > 0) {
        await tx.scrapRecord.create({
        data: {
            drumId: selection.drum.id,
            scrapMetres: selection.scrapMetres,
        },
        });
    }
    }

    return tx.order.findUniqueOrThrow({
    where: { id: order.id },
    include: {
        customer: true,
        lines: {
        include: {
            product: true,
            allocation: {
            include: {
                drum: true,
            },
            },
        },
        },
    },
    });
},
{
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
}
);
}

export async function createOrderWithAllocation(
input: CreateOrderInput
) {
// Retry serialization conflicts caused by simultaneous orders.
for (let attempt = 1; attempt <= 3; attempt++) {
try {
    return await createOrderTransaction(input);
} catch (error) {
    const isSerializationConflict =
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2034";

    if (!isSerializationConflict || attempt === 3) {
    throw error;
    }
}
}

throw new Error("ORDER_CREATION_FAILED");
}
