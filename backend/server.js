const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

console.log("ENV FILE:", path.join(__dirname, ".env"));
console.log("MONGO URI:", process.env.MONGO_URI);

if (!process.env.MONGO_URI) {
    console.log("ERROR: MONGO_URI NOT FOUND!");
    process.exit(1);
}

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Manufacturing Order Management Server is Running");
});

app.use("/api/companies", require("./routes/companyRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server Running on Port ${PORT}`);
        });
    } catch (error) {
        console.log("Server startup failed:", error.message);
    }
};

startServer();