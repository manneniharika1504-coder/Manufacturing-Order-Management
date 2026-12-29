const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Company = require("../models/Company");

// Place an order
router.post("/", async (req, res) => {
    try {
        const {
            customerName,
            companyId,
            productName,
            quantity,
            totalAmount
        } = req.body;

        const company = await Company.findOne({ companyId });

        if (!company) {
            return res.status(404).json({
                message: "Company Not Found"
            });
        }

        const order = await Order.create({
            orderId: "ORD" + Date.now(),
            customerName,
            company: company._id,
            productName,
            quantity,
            totalAmount
        });

        res.status(201).json({
            message: "Order Placed Successfully",
            order
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// View all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find().populate("company");
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View particular order
router.get("/:orderId", async (req, res) => {
    try {
        const order = await Order.findOne({
            orderId: req.params.orderId
        }).populate("company");

        if (!order) {
            return res.status(404).json({
                message: "Order Not Found"
            });
        }

        res.json(order);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Cancel order
router.patch("/:orderId/cancel", async (req, res) => {
    try {
        const order = await Order.findOne({
            orderId: req.params.orderId
        });

        if (!order) {
            return res.status(404).json({
                message: "Order Not Found"
            });
        }

        if (!["Pending", "Confirmed"].includes(order.status)) {
            return res.status(400).json({
                message: "This order cannot be cancelled."
            });
        }

        order.status = "Cancelled";
        await order.save();

        res.json({
            message: "Order Cancelled Successfully",
            order
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update order status
router.patch("/:orderId/status", async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatus = [
            "Pending",
            "Confirmed",
            "Processing",
            "Shipped",
            "Delivered"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: "Invalid Order Status"
            });
        }

        const order = await Order.findOne({
            orderId: req.params.orderId
        });

        if (!order || order.status === "Cancelled") {
            return res.status(404).json({
                message: "Order Not Found or Cancelled"
            });
        }

        order.status = status;
        await order.save();

        res.json({
            message: "Order Status Updated Successfully",
            order
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View orders of a particular company
router.get("/company/:companyId", async (req, res) => {
    try {
        const company = await Company.findOne({
            companyId: req.params.companyId
        });

        if (!company) {
            return res.status(404).json({
                message: "Company Not Found"
            });
        }

        const orders = await Order.find({
            company: company._id
        }).populate("company");

        res.json(orders);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
