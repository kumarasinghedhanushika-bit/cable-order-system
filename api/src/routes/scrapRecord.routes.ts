import { Router } from "express";
import {
  getScrapRecords,
  createScrapRecord,
} from "../controllers/scrapRecord.controller.js";

const router = Router();

router.get("/", getScrapRecords);
router.post("/", createScrapRecord);

export default router;