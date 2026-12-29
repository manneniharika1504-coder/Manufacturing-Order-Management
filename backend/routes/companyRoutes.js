const express = require("express");
const router = express.Router();
const Company = require("../models/Company");

const companies = [
    ["C01", "ABC Steel Industries", "Steel"],
    ["C02", "Global Motors", "Automobile Parts"],
    ["C03", "Prime Textiles", "Fabrics"],
    ["C04", "National Electronics", "Electronics"],
    ["C05", "Sunrise Plastics", "Plastic Goods"],
    ["C06", "PowerTech Industries", "Batteries"],
    ["C07", "Green Paper Mills", "Paper"],
    ["C08", "BuildPro Cement", "Cement"],
    ["C09", "Precision Tools", "Industrial Tools"],
    ["C10", "Aqua Industries", "Water Equipment"],
    ["C11", "MediCare Manufacturing", "Medical Equipment"],
    ["C12", "FreshPack Industries", "Packaging"],
    ["C13", "AgroTech Industries", "Agricultural Equipment"],
    ["C14", "Bright Chemicals", "Industrial Chemicals"]
];

// Display all companies
router.get("/", async (req, res) => {
    try {
        const companies = await Company.find();
        res.json(companies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Register 14 companies
router.post("/seed", async (req, res) => {
    try {
        for (const c of companies) {
            await Company.findOneAndUpdate(
                { companyId: c[0] },
                {
                    companyId: c[0],
                    companyName: c[1],
                    category: c[2]
                },
                { upsert: true, new: true }
            );
        }

        res.json({
            message: "14 Manufacturing Companies Registered Successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;