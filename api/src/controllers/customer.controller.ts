            import { Request, Response } from "express";
            import { prisma } from "../config/prisma.js";

            // Get all customers
            export const getCustomers = async (_req: Request, res: Response) => {
            try {
            const customers = await prisma.customer.findMany({
                orderBy: { createdAt: "desc" },
            });

            return res.status(200).json(customers);
            } catch (error) {
            console.error("Get Customers Error:", error);
            return res.status(500).json({
                message: "Failed to fetch customers",
            });
            }
            };

            // Create a customer
            
        export const createCustomer = async (req: Request, res: Response) => {
        try {
            const { name, type, phone, email } = req.body;

            if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Customer name is required",
            });
            }

            const validTypes = ["DEALER", "CONTRACTOR", "RETAIL"];

            if (!validTypes.includes(type)) {
            return res.status(400).json({
                message: "Invalid customer type",
            });
            }

            if (phone != null && typeof phone !== "string") {
            return res.status(400).json({
                message: "Phone number must be text",
            });
            }

            if (email != null && typeof email !== "string") {
            return res.status(400).json({
                message: "Email must be text",
            });
            }

            const cleanEmail =
            typeof email === "string" ? email.trim() : "";

            if (
            cleanEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
            ) {
            return res.status(400).json({
                message: "Invalid email address",
            });
            }

            const customer = await prisma.customer.create({
            data: {
                name: name.trim(),
                type,
                phone: typeof phone === "string" && phone.trim()
                ? phone.trim()
                : null,
                email: cleanEmail || null,
            },
            });

            return res.status(201).json(customer);
        } catch (error) {
            console.error("Create Customer Error:", error);

            return res.status(500).json({
            message: "Failed to create customer",
            });
        }
        };


            // Update Customer
            
    export const updateCustomer = async (
    req: Request,
    res: Response
    ) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid customer ID",
        });
        }

        const { name, type, phone, email } = req.body;

        const data: {
        name?: string;
        type?: "DEALER" | "CONTRACTOR" | "RETAIL";
        phone?: string | null;
        email?: string | null;
        } = {};

        if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
            message: "Valid customer name is required",
            });
        }
        data.name = name.trim();
        }

        if (type !== undefined) {
        const validTypes = ["DEALER", "CONTRACTOR", "RETAIL"];

        if (!validTypes.includes(type)) {
            return res.status(400).json({
            message: "Invalid customer type",
            });
        }

        data.type = type;
        }

        if (phone !== undefined) {
        if (phone !== null && typeof phone !== "string") {
            return res.status(400).json({
            message: "Phone number must be text",
            });
        }

        data.phone = typeof phone === "string" && phone.trim()
            ? phone.trim()
            : null;
        }

        if (email !== undefined) {
        if (email !== null && typeof email !== "string") {
            return res.status(400).json({
            message: "Email must be text",
            });
        }

        const cleanEmail =
            typeof email === "string" ? email.trim() : "";

        if (
            cleanEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
            message: "Invalid email address",
            });
        }

        data.email = cleanEmail || null;
        }

        if (Object.keys(data).length === 0) {
        return res.status(400).json({
            message: "No customer details provided",
        });
        }

        const customer = await prisma.customer.update({
        where: { id },
        data,
        });

        return res.status(200).json(customer);
    } catch (error: any) {
        console.error("Update Customer Error:", error);

        if (error.code === "P2025") {
        return res.status(404).json({
            message: "Customer not found",
        });
        }

        return res.status(500).json({
        message: "Failed to update customer",
        });
    }
    };



            // Delete Customer
            export const deleteCustomer = async (
            req: Request,
            res: Response
            ) => {
            try {
                const id = Number(req.params.id);

                if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: "Invalid customer ID",
                });
                }

                const existingCustomer = await prisma.customer.findUnique({
                where: { id },
                include: {
                    orders: true,
                },
                });

                if (!existingCustomer) {
                return res.status(404).json({
                    message: "Customer not found",
                });
                }

                if (existingCustomer.orders.length > 0) {
                return res.status(409).json({
                    message: "Cannot delete a customer who has existing orders",
                });
                }

                await prisma.customer.delete({
                where: { id },
                });

                return res.status(200).json({
                message: "Customer deleted successfully",
                });
            } catch (error: any) {
                console.error("Delete Customer Error:", error);

                return res.status(500).json({
                message: "Failed to delete customer",
                });
            }
            };
