import express from "express";

import authenticate from "../middleware/authMiddleware.js";

import {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} from "../controllers/readingController.js";

const router = express.Router();

// Protect all reading endpoints
router.use(authenticate);

router.post("/", createReading);

router.get("/", getReadings);

router.get("/:id", getReadingById);

router.put("/:id", updateReading);

router.delete("/:id", deleteReading);

export default router;