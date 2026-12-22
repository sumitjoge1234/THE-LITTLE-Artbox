require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.json({ success: true, message: "THE LITTLE Artbox Backend Running" }));
app.get("/health", (req, res) => res.json({ success: true, database: "MySQL", message: "API healthy" }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Central error handler
app.use((err, req, res, next) => {
    let status = err.status || 500;
    let message = err.message || "Server error";

    if (err.code === "ER_DUP_ENTRY") { status = 400; message = "Duplicate value already exists"; }
    if (err.code === "LIMIT_FILE_SIZE") { status = 400; message = "Image must be under 5 MB"; }

    if (status === 500) console.error(err);
    res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log("================================");
            console.log("THE LITTLE ARTBOX BACKEND STARTED");
            console.log(`Server: http://localhost:${PORT}`);
            console.log("================================");
        });
    })
    .catch(err => {
        console.error("MySQL connection failed:", err.message);
        process.exit(1);
    });
