    import "dotenv/config";
    import { PrismaClient } from "../src/generated/prisma/client";
    import { PrismaPg } from "@prisma/adapter-pg";
    import { Pool } from "pg";

    const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    });

    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    async function main() {
    // 1. Products
    const products = [
        {
        code: "SC15R",
        name: "Single core 1.5 mm²",
        cores: "1",
        crossSection: "1.50",
        colour: "Red",
        pricePerMetre: 85,
        minCutLength: 5,
        status: "ACTIVE" as const,
        },
        {
        code: "SC25B",
        name: "Single core 2.5 mm²",
        cores: "1",
        crossSection: "2.50",
        colour: "Blue",
        pricePerMetre: 135,
        minCutLength: 5,
        status: "ACTIVE" as const,
        },
        {
        code: "TE25G",
        name: "Twin & Earth 2.5 mm²",
        cores: "2+E",
        crossSection: "2.50",
        colour: "Grey",
        pricePerMetre: 310,
        minCutLength: 5,
        status: "ACTIVE" as const,
        },
        {
        code: "TE40G",
        name: "Twin & Earth 4.0 mm²",
        cores: "2+E",
        crossSection: "4.00",
        colour: "Grey",
        pricePerMetre: 480,
        minCutLength: 10,
        status: "ACTIVE" as const,
        },
        {
        code: "FL15W",
        name: "Flex 3-core 1.5 mm²",
        cores: "3",
        crossSection: "1.50",
        colour: "White",
        pricePerMetre: 260,
        minCutLength: 5,
        status: "DISCONTINUED" as const,
        },
    ];

    for (const product of products) {
        await prisma.product.upsert({
        where: { code: product.code },
        update: product,
        create: product,
        });
    }

    console.log("Products seeded successfully.");

    // 2. Drums
    const drums = [
        { lotNumber: "L-1001", productCode: "SC15R", originalMetres: 500, remainingMetres: 500, receivedDate: "2026-09-01" },
        { lotNumber: "L-1002", productCode: "SC15R", originalMetres: 500, remainingMetres: 120, receivedDate: "2026-08-10" },
        { lotNumber: "L-1003", productCode: "SC15R", originalMetres: 500, remainingMetres: 37, receivedDate: "2026-07-15" },
        { lotNumber: "L-2001", productCode: "SC25B", originalMetres: 500, remainingMetres: 500, receivedDate: "2026-09-05" },
        { lotNumber: "L-2002", productCode: "SC25B", originalMetres: 250, remainingMetres: 250, receivedDate: "2026-09-05" },
        { lotNumber: "L-2003", productCode: "SC25B", originalMetres: 250, remainingMetres: 250, receivedDate: "2026-08-20" },
        { lotNumber: "L-3001", productCode: "TE25G", originalMetres: 300, remainingMetres: 300, receivedDate: "2026-09-10" },
        { lotNumber: "L-3002", productCode: "TE25G", originalMetres: 300, remainingMetres: 64, receivedDate: "2026-08-01" },
        { lotNumber: "L-4001", productCode: "TE40G", originalMetres: 100, remainingMetres: 100, receivedDate: "2026-09-12" },
        { lotNumber: "L-9001", productCode: "FL15W", originalMetres: 200, remainingMetres: 200, receivedDate: "2026-05-02" },
    ];

    for (const drum of drums) {
        const product = await prisma.product.findUnique({
        where: { code: drum.productCode },
        });

        if (!product) {
        throw new Error(`Product not found: ${drum.productCode}`);
        }

        await prisma.drum.upsert({
        where: { lotNumber: drum.lotNumber },
        update: {
        /* productId: product.id,
            originalMetres: drum.originalMetres,
            remainingMetres: drum.remainingMetres,
            receivedDate: new Date(`${drum.receivedDate}T00:00:00.000Z`),*/
        },
        create: {
            lotNumber: drum.lotNumber,
            productId: product.id,
            originalMetres: drum.originalMetres,
            remainingMetres: drum.remainingMetres,
            receivedDate: new Date(`${drum.receivedDate}T00:00:00.000Z`),
        },
        });
    }

    console.log("Drums seeded successfully.");

    // 3. Customers
    const customers = [
        { name: "Ceylon Electricals", type: "DEALER" as const },
        { name: "Silva Contractors", type: "CONTRACTOR" as const },
        { name: "Walk-in Retail", type: "RETAIL" as const },
    ];

    for (const customer of customers) {
        const existingCustomer = await prisma.customer.findFirst({
        where: { name: customer.name },
        });

        if (existingCustomer) {
        await prisma.customer.update({
            where: { id: existingCustomer.id },
            data: customer,
        });
        } else {
        await prisma.customer.create({
            data: customer,
        });
        }
    }

    console.log("Customers seeded successfully.");
    console.log("All seed data inserted successfully!");
    }

    main()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });