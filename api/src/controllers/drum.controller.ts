    import { Request, Response } from "express";
    import { prisma } from "../config/prisma.js";

    // Get all drums
    export const getDrums = async (_req: Request, res: Response) => {
    try {
        const drums = await prisma.drum.findMany({
        orderBy: { createdAt: "desc" },
        });

        return res.status(200).json(drums);
    } catch (error) {
        console.error("Get Drums Error:", error);
        return res.status(500).json({
        message: "Failed to fetch drums",
        });
    }
    };

    // Create a drum
export const createDrum = async (req: Request, res: Response) => {
  try {
    const {
      lotNumber,
      productId,
      originalMetres,
      remainingMetres,
      receivedDate,
    } = req.body;

    if (
      !lotNumber ||
      !productId ||
      originalMetres == null ||
      remainingMetres == null ||
      !receivedDate
    ) {
      return res.status(400).json({
        message: "All drum fields are required",
      });
    }

    const drum = await prisma.drum.create({
      data: {
        lotNumber,
        productId: Number(productId),
        originalMetres: Number(originalMetres),
        remainingMetres: Number(remainingMetres),
        receivedDate: new Date(receivedDate),
      },
    });

    return res.status(201).json(drum);
  } catch (error) {
    console.error("Create Drum Error:", error);
    return res.status(500).json({
      message: "Failed to create drum",
    });
  }
};


 // Update Drum
export const updateDrum = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid drum ID",
      });
    }

    const existingDrum = await prisma.drum.findUnique({
      where: { id },
      include: {
        allocations: true,
        scrapRecords: true,
      },
    });

    if (!existingDrum) {
      return res.status(404).json({
        message: "Drum not found",
      });
    }

    const {
      lotNumber,
      productId,
      originalMetres,
      receivedDate,
    } = req.body;

    const data: {
      lotNumber?: string;
      productId?: number;
      originalMetres?: number;
      remainingMetres?: number;
      receivedDate?: Date;
    } = {};

    if (lotNumber !== undefined) {
      if (typeof lotNumber !== "string" || !lotNumber.trim()) {
        return res.status(400).json({
          message: "Valid lot number is required",
        });
      }

      data.lotNumber = lotNumber.trim();
    }

    if (productId !== undefined) {
      const newProductId = Number(productId);

      if (!Number.isInteger(newProductId) || newProductId <= 0) {
        return res.status(400).json({
          message: "Invalid product ID",
        });
      }

      if (
        newProductId !== existingDrum.productId &&
        (existingDrum.allocations.length > 0 ||
          existingDrum.scrapRecords.length > 0)
      ) {
        return res.status(409).json({
          message: "Cannot change the product of a drum that has allocations or scrap records",
        });
      }

      data.productId = newProductId;
    }

    if (originalMetres !== undefined) {
      const newOriginalMetres = Number(originalMetres);

      if (
        !Number.isInteger(newOriginalMetres) ||
        newOriginalMetres <= 0
      ) {
        return res.status(400).json({
          message: "Original metres must be a positive whole number",
        });
      }

      const usedMetres =
        existingDrum.originalMetres -
        existingDrum.remainingMetres;

      if (newOriginalMetres < usedMetres) {
        return res.status(400).json({
          message: "Original metres cannot be less than already used metres",
        });
      }

      data.originalMetres = newOriginalMetres;
      data.remainingMetres = newOriginalMetres - usedMetres;
    }

    if (receivedDate !== undefined) {
      const date = new Date(receivedDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          message: "Invalid received date",
        });
      }

      data.receivedDate = date;
    }

    const updatedDrum = await prisma.drum.update({
      where: { id },
      data,
    });

    return res.status(200).json(updatedDrum);
  } catch (error: any) {
    console.error("Update Drum Error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Lot number already exists",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Drum not found",
      });
    }

    return res.status(500).json({
      message: "Failed to update drum",
    });
  }
};


// Delete Drum
export const deleteDrum = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid drum ID",
      });
    }

    const existingDrum = await prisma.drum.findUnique({
      where: { id },
      include: {
        allocations: true,
        scrapRecords: true,
      },
    });

    if (!existingDrum) {
      return res.status(404).json({
        message: "Drum not found",
      });
    }

    if (
      existingDrum.allocations.length > 0 ||
      existingDrum.scrapRecords.length > 0
    ) {
      return res.status(409).json({
        message: "Cannot delete a drum with allocation or scrap records",
      });
    }

    await prisma.drum.delete({
      where: { id },
    });

    return res.status(200).json({
      message: "Drum deleted successfully",
    });
  } catch (error: any) {
    console.error("Delete Drum Error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Drum not found",
      });
    }

    return res.status(500).json({
      message: "Failed to delete drum",
    });
  }
};
