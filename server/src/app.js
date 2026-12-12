import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./config/prisma.js";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

//Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

//Root route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Sweety API."
    });
});

app.get("/api/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.status(200).json({
            success: true,
            message: "Sweety API is running.",
            database: "Connected"
        });
    } catch {error} {
        console.error(error);
        
        res.status(503).json({
            success: false,
            message: "Database connection failed."
        });
    }
});
//API routes
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

// Error middleware
app.use(notFound);
app.use(errorHandler);

export default app;