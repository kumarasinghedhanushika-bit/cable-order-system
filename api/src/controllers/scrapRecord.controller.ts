    import { Request, Response } from "express";
    import { prisma } from "../config/prisma.js";

    // Get all scrap records
    export const getScrapRecords = async (_req: Request, res: Response) => {
    try {
        const scrapRecords = await prisma.scrapRecord.findMany({
        include: {
            drum: true,
        },
        orderBy: {
            recordedAt: "desc",
        },
        });

        return res.status(200).json(scrapRecords);
    } catch (error) {
        console.error("Get Scrap Records Error:", error);

        return res.status(500).json({
        message: "Failed to fetch scrap records",
        });
    }
    };

    // Create a scrap record
    export const createScrapRecord = async (req: Request, res: Response) => {
    try {
        const { drumId, scrapMetres } = req.body;

        if (!drumId || scrapMetres == null) {
        return res.status(400).json({
            message: "Drum ID and scrap metres are required",
        });
        }

        if (!Number.isInteger(Number(scrapMetres)) || Number(scrapMetres) <= 0) {
        return res.status(400).json({
            message: "Scrap metres must be a positive integer",
        });
        }

        const scrapRecord = await prisma.$transaction(async (tx) => {
        const drum = await tx.drum.findUnique({
            where: { id: Number(drumId) },
        });

        if (!drum) {
            throw new Error("DRUM_NOT_FOUND");
        }

        if (Number(scrapMetres) > drum.remainingMetres) {
            throw new Error("INSUFFICIENT_METRES");
        }

        await tx.drum.update({
            where: { id: drum.id },
            data: {
            remainingMetres: drum.remainingMetres - Number(scrapMetres),
            },
        });

        return await tx.scrapRecord.create({
            data: {
            drumId: drum.id,
            scrapMetres: Number(scrapMetres),
            },
            include: {
            drum: true,
            },
        });
        });

        return res.status(201).json(scrapRecord);
    } catch (error) {
        console.error("Create Scrap Record Error:", error);

        if (error instanceof Error) {
        if (error.message === "DRUM_NOT_FOUND") {
            return res.status(404).json({
            message: "Drum not found",
            });
        }

        if (error.message === "INSUFFICIENT_METRES") {
            return res.status(400).json({
            message: "Scrap metres cannot exceed remaining metres",
            });
        }
        }

        return res.status(500).json({
        message: "Failed to create scrap record",
        });
    }
    };