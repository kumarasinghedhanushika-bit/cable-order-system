import { Router } from "express";
import { getStockSummary } from "../controllers/stock.controller.js";

const router = Router();

router.get("/", getStockSummary);

export default router;
