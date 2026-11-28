    import { Request, Response } from "express";
    import { prisma } from "../config/prisma.js";

    // Get stock summary
    export const getStockSummary = async (_req: Request, res: Response) => {
    try {
        const products = await prisma.product.findMany({
        include: {
            drums: {
            select: {
                id: true,
                lotNumber: true,
                originalMetres: true,
                remainingMetres: true,
                receivedDate: true,
            },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        });

        const stockSummary = products.map((product) => {
        const totalOriginalMetres = product.drums.reduce(
            (total, drum) => total + drum.originalMetres,
            0
        );

        const totalRemainingMetres = product.drums.reduce(
            (total, drum) => total + drum.remainingMetres,
            0
        );

        return {
            productId: product.id,
            productCode: product.code,
            productName: product.name,
            totalDrums: product.drums.length,
            totalOriginalMetres,
            totalRemainingMetres,
            drums: product.drums,
        };
        });

        return res.status(200).json(stockSummary);
    } catch (error) {
        console.error("Get Stock Summary Error:", error);

        return res.status(500).json({
        message: "Failed to fetch stock summary",
        });
    }
    };