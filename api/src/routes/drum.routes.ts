
import { Router } from "express";
import {
  getDrums,
  createDrum,
  updateDrum,
  deleteDrum,
} from "../controllers/drum.controller.js";

const router = Router();

router.get("/", getDrums);
router.post("/", createDrum);
router.put("/:id", updateDrum);
router.delete("/:id", deleteDrum);

export default router;
