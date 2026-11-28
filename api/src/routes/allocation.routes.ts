import { Router } from "express";
import {
  getAllocations,
  createAllocation,
} from "../controllers/allocation.controller.js";

const router = Router();

router.get("/", getAllocations);
router.post("/", createAllocation);

export default router;