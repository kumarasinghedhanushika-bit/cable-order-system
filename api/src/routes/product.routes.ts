
  import { Router } from "express";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductDrums,
} from "../controllers/product.controller.js";
    const router = Router();

    router.get("/", getProducts);
    router.post("/", createProduct);
    router.put("/:id", updateProduct);
    router.delete("/:id", deleteProduct);
    router.get("/:code/drums", getProductDrums);
    export default router;
