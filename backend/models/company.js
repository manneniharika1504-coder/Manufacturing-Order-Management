const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
    companyId: {
        type: String,
        required: true,
        unique: true
    },
    companyName: {
        type: String,
        required: true
    },
    category: String,
    location: String,
    contact: String,
    email: String
});

module.exports = mongoose.model("Company", companySchema);