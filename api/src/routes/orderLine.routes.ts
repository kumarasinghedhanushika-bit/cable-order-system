import { Router } from "express";
import {
  getOrderLines,
  createOrderLine,
} from "../controllers/orderLine.controller.js";

const router = Router();

router.get("/", getOrderLines);
router.post("/", createOrderLine);

export default router;