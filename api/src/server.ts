
    import "dotenv/config";
    import express from "express";
    import cors from "cors";
    import { prisma } from "./config/prisma.js";
    import productRoutes from "./routes/product.routes.js";
    import drumRoutes from "./routes/drum.routes.js";
    import customerRoutes from "./routes/customer.routes.js";
    import orderRoutes from "./routes/order.routes.js";
    import orderLineRoutes from "./routes/orderLine.routes.js";
    import allocationRoutes from "./routes/allocation.routes.js";
    import scrapRecordRoutes from "./routes/scrapRecord.routes.js";
import stockRoutes from "./routes/stock.routes.js";


    const app = express();

    app.use(cors());
    app.use(express.json());
    app.use("/api/products", productRoutes);
    app.use("/api/drums", drumRoutes);
    app.use("/api/customers", customerRoutes);
    app.use("/api/orders", orderRoutes);
    app.use("/api/order-lines", orderLineRoutes);
    app.use("/api/allocations", allocationRoutes);
    app.use("/api/scrap-records", scrapRecordRoutes);
    app.use("/api/stock", stockRoutes);

    console.log("Product routes registered");
    console.log("Drum routes registered");
    console.log("Customer routes registered");
    console.log("Order routes registered");
    console.log("Order line routes registered");
    console.log("Allocation routes registered");
    console.log("Scrap record routes registered");
    console.log("Stock routes registered");

    app.get("/", (_req, res) => {
    res.json({
        message: "Cable Order System API is running!",
    });
    });

    app.get("/api/health", async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.json({
        status: "OK",
        database: "Connected",
        });
    } catch {
        res.status(500).json({
        status: "ERROR",
        database: "Disconnected",
        });
    }
    });

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    });
