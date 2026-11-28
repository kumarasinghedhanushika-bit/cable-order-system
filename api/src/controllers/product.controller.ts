
import { Request, Response } from "express";
import { prisma } from "../config/prisma.js";

// Get all products with total available metres
export const getProducts = async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        drums: {
          where: {
            remainingMetres: { gt: 0 },
          },
          select: {
            remainingMetres: true,
          },
        },
      },
    });

    const result = products.map(({ drums, ...product }) => ({
      ...product,
      totalAvailableMetres: drums.reduce(
        (total, drum) => total + drum.remainingMetres,
        0
      ),
    }));

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get Products Error:", error);
    return res.status(500).json({
      message: "Failed to fetch products",
    });
  }
};

// Create a product
export const createProduct = async (req: Request, res: Response) => {
  try {
    const {
      code,
      name,
      cores,
      crossSection,
      colour,
      pricePerMetre,
      minCutLength,
    } = req.body;

    if (
      !code ||
      !name ||
      !cores ||
      crossSection == null ||
      !colour ||
      pricePerMetre == null ||
      minCutLength == null
    ) {
      return res.status(400).json({
        message: "All product fields are required",
      });
    }

    const product = await prisma.product.create({
      data: {
        code,
        name,
        cores,
        crossSection,
        colour,
        pricePerMetre,
        minCutLength,
      },
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error("Create Product Error:", error);
    return res.status(500).json({
      message: "Failed to create product",
    });
  }
};


// Update a product
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const {
      code,
      name,
      cores,
      crossSection,
      colour,
      pricePerMetre,
      minCutLength,
      status,
    } = req.body;

    const data: any = {};

    if (code !== undefined) data.code = code;
    if (name !== undefined) data.name = name;
    if (cores !== undefined) data.cores = cores;
    if (crossSection !== undefined) {
      data.crossSection = Number(crossSection);
    }
    if (colour !== undefined) data.colour = colour;
    if (pricePerMetre !== undefined) {
      data.pricePerMetre = Number(pricePerMetre);
    }
    if (minCutLength !== undefined) {
      data.minCutLength = Number(minCutLength);
    }
    if (status !== undefined) data.status = status;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "No product details provided",
      });
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return res.status(200).json(product);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Product code already exists",
      });
    }

    console.error("Update Product Error:", error);

    return res.status(500).json({
      message: "Failed to update product",
    });
  }
};

// Delete a product
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    await prisma.product.delete({
      where: { id },
    });

    return res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (error.code === "P2003" || error.code === "P2014") {
      return res.status(409).json({
        message:
          "Cannot delete this product because it is linked to other records.",
      });
    }

    console.error("Delete Product Error:", error);

    return res.status(500).json({
      message: "Failed to delete product",
    });
  }
};

// Get all drums belonging to a product
export const getProductDrums = async (req: Request, res: Response) => {
  try {
    const codeParam = req.params.code;
    const code = Array.isArray(codeParam) ? codeParam[0] : codeParam;

    if (!code) {
      return res.status(400).json({
        message: "Invalid product code",
      });
    }

    const product = await prisma.product.findUnique({
      where: { code },
      include: {
        drums: {
          orderBy: {
            receivedDate: "asc",
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const drums = product.drums.map((drum) => ({
      ...drum,
      status: drum.remainingMetres > 0 ? "AVAILABLE" : "EMPTY",
    }));

    return res.status(200).json({
      product: {
        code: product.code,
        name: product.name,
      },
      drums,
    });
  } catch (error) {
    console.error("Get Product Drums Error:", error);

    return res.status(500).json({
      message: "Failed to fetch product drums",
    });
  }
};
