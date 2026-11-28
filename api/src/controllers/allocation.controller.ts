    import { Request, Response } from "express";
    import { prisma } from "../config/prisma.js";

    // Get all allocations
    export const getAllocations = async (_req: Request, res: Response) => {
    try {
        const allocations = await prisma.allocation.findMany({
        include: {
            orderLine: true,
            drum: true,
        },
        orderBy: { createdAt: "desc" },
        });

        return res.status(200).json(allocations);
    } catch (error) {
        console.error("Get Allocations Error:", error);
        return res.status(500).json({
        message: "Failed to fetch allocations",
        });
    }
    };

    // Create an allocation
    export const createAllocation = async (req: Request, res: Response) => {
    try {
        const { orderLineId, drumId } = req.body;

        if (!orderLineId || !drumId) {
        return res.status(400).json({
            message: "Order line ID and drum ID are required",
        });
        }

        const allocation = await prisma.$transaction(async (tx) => {
        const orderLine = await tx.orderLine.findUnique({
            where: { id: Number(orderLineId) },
        });

        if (!orderLine) {
            throw new Error("ORDER_LINE_NOT_FOUND");
        }

        const drum = await tx.drum.findUnique({
            where: { id: Number(drumId) },
        });

        if (!drum) {
            throw new Error("DRUM_NOT_FOUND");
        }

        if (drum.productId !== orderLine.productId) {
            throw new Error("PRODUCT_MISMATCH");
        }

        const cutMetres = orderLine.lengthMetres;

        if (drum.remainingMetres < cutMetres) {
            throw new Error("INSUFFICIENT_METRES");
        }

        const leftoverMetres = drum.remainingMetres - cutMetres;

        await tx.drum.update({
            where: { id: drum.id },
            data: { remainingMetres: leftoverMetres },
        });

        return await tx.allocation.create({
            data: {
            orderLineId: orderLine.id,
            drumId: drum.id,
            cutMetres,
            leftoverMetres,
            },
            include: {
            orderLine: true,
            drum: true,
            },
        });
        });

        return res.status(201).json(allocation);
    } catch (error) {
        console.error("Create Allocation Error:", error);

        if (error instanceof Error) {
        const messages: Record<string, string> = {
            ORDER_LINE_NOT_FOUND: "Order line not found",
            DRUM_NOT_FOUND: "Drum not found",
            PRODUCT_MISMATCH: "Drum product does not match order line product",
            INSUFFICIENT_METRES: "Not enough metres remaining in this drum",
        };

        if (messages[error.message]) {
            return res.status(400).json({
            message: messages[error.message],
            });
        }
        }

        return res.status(500).json({
        message: "Failed to create allocation",
        });
    }
    };