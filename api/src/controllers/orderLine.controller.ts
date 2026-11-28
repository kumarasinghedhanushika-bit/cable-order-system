    import { Request, Response } from "express";
    import { prisma } from "../config/prisma.js";

    // Get all order lines
    export const getOrderLines = async (_req: Request, res: Response) => {
    try {
        const orderLines = await prisma.orderLine.findMany({
        include: {
            order: true,
            product: true,
        },
        orderBy: { id: "desc" },
        });

        return res.status(200).json(orderLines);
    } catch (error) {
        console.error("Get Order Lines Error:", error);
        return res.status(500).json({
        message: "Failed to fetch order lines",
        });
    }
    };

    // Create an order line
    export const createOrderLine = async (req: Request, res: Response) => {
    try {
        const { orderId, productId, lengthMetres } = req.body;

        if (
        !orderId ||
        !productId ||
        !Number.isInteger(lengthMetres) ||
        lengthMetres <= 0
        ) {
        return res.status(400).json({
            message: "Valid orderId, productId and lengthMetres are required",
        });
        }

        const order = await prisma.order.findUnique({
        where: { id: Number(orderId) },
        });

        if (!order) {
        return res.status(404).json({
            message: "Order not found",
        });
        }

        const product = await prisma.product.findUnique({
        where: { id: Number(productId) },
        });

        if (!product) {
        return res.status(404).json({
            message: "Product not found",
        });
        }

        if (lengthMetres < product.minCutLength) {
        return res.status(400).json({
            message: `Minimum cut length is ${product.minCutLength} metres`,
        });
        }

        const lineTotal = lengthMetres * product.pricePerMetre;

        const orderLine = await prisma.orderLine.create({
        data: {
            orderId: Number(orderId),
            productId: Number(productId),
            lengthMetres,
            pricePerMetre: product.pricePerMetre,
            lineTotal,
        },
        include: {
            order: true,
            product: true,
        },
        });

        return res.status(201).json(orderLine);
    } catch (error) {
        console.error("Create Order Line Error:", error);
        return res.status(500).json({
        message: "Failed to create order line",
        });
    }
    };