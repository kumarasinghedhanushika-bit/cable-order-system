
import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { createOrderWithAllocation } from "../services/order.service.js";

const createOrderSchema = z.object({
  orderNumber: z.string().trim().min(1, "Order number is required"),
  customerId: z.number().int().positive(),
  lines: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        lengthMetres: z.number().int().positive(),
      })
    )
    .min(1, "At least one order line is required"),
});

const updateStatusSchema = z.object({
  status: z.enum(["CUT", "SHIPPED", "CANCELLED"]),
});

function sendError(
  res: Response,
  status: number,
  code: string,
  message: string
) {
  return res.status(status).json({
    success: false,
    error: { code, message },
  });
}

export const getOrders = async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        lines: {
          include: {
            product: true,
            allocation: { include: { drum: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, data: orders });
  } catch {
    return sendError(res, 500, "SERVER_ERROR", "Could not load orders");
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return sendError(res, 400, "INVALID_ORDER_ID", "Invalid order ID");
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        lines: {
          include: {
            product: true,
            allocation: { include: { drum: true } },
          },
        },
      },
    });

    if (!order) {
      return sendError(res, 404, "ORDER_NOT_FOUND", "Order not found");
    }

    return res.json({ success: true, data: order });
  } catch {
    return sendError(res, 500, "SERVER_ERROR", "Could not load order");
  }
};

export const createOrder = async (req: Request, res: Response) => {
  const validation = createOrderSchema.safeParse(req.body);

  if (!validation.success) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      validation.error.issues.map((issue) => issue.message).join(", ")
    );
  }

  try {
    const order = await createOrderWithAllocation(validation.data);

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    if (error instanceof Error) {
      const knownErrors: Record<string, { status: number; message: string }> = {
        CUSTOMER_NOT_FOUND: { status: 404, message: "Customer not found" },
        PRODUCT_NOT_FOUND: { status: 404, message: "Product not found" },
        PRODUCT_DISCONTINUED: { status: 409, message: "Product is discontinued" },
        INVALID_CUT_LENGTH: { status: 400, message: "Length is below the product minimum cut length or invalid" },
        INSUFFICIENT_STOCK: { status: 409, message: "Not enough stock available" },
        STOCK_CONFLICT: { status: 409, message: "Stock changed. Please try again" },
      };

      const known = knownErrors[error.message];

      if (known) {
        return sendError(res, known.status, error.message, known.message);
      }

      if (error.message.includes("Unique constraint")) {
        return sendError(
          res,
          409,
          "DUPLICATE_ORDER_NUMBER",
          "Order number already exists"
        );
      }
    }

    return sendError(res, 500, "SERVER_ERROR", "Could not create order");
  }
};

export const updateOrderStatus = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);
  const validation = updateStatusSchema.safeParse(req.body);

  if (!Number.isInteger(id) || id <= 0) {
    return sendError(res, 400, "INVALID_ORDER_ID", "Invalid order ID");
  }

  if (!validation.success) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      validation.error.issues.map((issue) => issue.message).join(", ")
    );
  }

  try {
    const order = await prisma.order.findUnique({ where: { id } });

    if (!order) {
      return sendError(res, 404, "ORDER_NOT_FOUND", "Order not found");
    }

    const nextStatus = validation.data.status;

    const allowedTransitions: Record<string, string[]> = {
      PLACED: ["CUT", "CANCELLED"],
      CUT: ["SHIPPED"],
      SHIPPED: [],
      CANCELLED: [],
    };

    if (!allowedTransitions[order.status].includes(nextStatus)) {
      return sendError(
        res,
        409,
        "INVALID_STATUS_TRANSITION",
        `Cannot change order status from ${order.status} to ${nextStatus}`
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status: nextStatus },
    });

    return res.json({
      success: true,
      message: "Order status updated",
      data: updatedOrder,
    });
  } catch {
    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Could not update order status"
    );
  }
};
