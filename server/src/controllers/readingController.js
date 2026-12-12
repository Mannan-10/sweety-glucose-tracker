import prisma from "../config/prisma.js";

import {
    readingSchema,
    slotLabels
} from "../validators/readingValidator.js";

import {
    toDatabaseDate,
    isValidDate
} from "../utils/dateUtils.js";


// Helper: Validate reading ID
const parseId = (value) => {
    const id = Number(value);

    return /^\d+$/.test(value) &&
        Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647
        ? id
        : null;
};


// Helper: Duplicate reading message
const duplicateMessage = (slot) => {
    return `You already have an ${slotLabels[slot]} reading for this date.`
        .replace("an Morning", "a Morning");
};


// CREATE: Add a new reading
export const createReading = async (req, res, next) => {
    let slot;

    try {
        const result = readingSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.error.issues[0].message
            });
        }

        const { date, value } = result.data;
        slot = result.data.slot;

        const readingDate = toDatabaseDate(date);

        // Check existing readings for this date
        const existingReadings = await prisma.reading.findMany({
            where: {
                userId: req.userId,
                date: readingDate
            },
            select: {
                slot: true
            }
        });

        // Maximum 4 readings per day
        if (existingReadings.length >= 4) {
            return res.status(409).json({
                success: false,
                message: "You can add only 4 readings per day."
            });
        }

        // Check duplicate time slot
        const duplicate = existingReadings.some(
            reading => reading.slot === slot
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: duplicateMessage(slot)
            });
        }

        const reading = await prisma.reading.create({
            data: {
                userId: req.userId,
                date: readingDate,
                slot,
                value
            }
        });

        return res.status(201).json({
            success: true,
            message: "Reading added successfully.",
            reading
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: duplicateMessage(slot)
            });
        }

        next(error);
    }
};


// READ: Get all readings
export const getReadings = async (req, res, next) => {
    try {
        const { date } = req.query;

        const where = {
            userId: req.userId
        };

        // Optional date filtering
        if (date !== undefined) {
            if (!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid date."
                });
            }

            where.date = toDatabaseDate(date);
        }

        const readings = await prisma.reading.findMany({
            where,
            orderBy: [
                { date: "desc" },
                { slot: "asc" }
            ]
        });

        return res.status(200).json({
            success: true,
            count: readings.length,
            readings
        });

    } catch (error) {
        next(error);
    }
};


// READ: Get a single reading
export const getReadingById = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const reading = await prisma.reading.findFirst({
            where: {
                id,
                userId: req.userId
            }
        });

        if (!reading) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            success: true,
            reading
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE: Edit a reading
export const updateReading = async (req, res, next) => {
    let slot;

    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const result = readingSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.error.issues[0].message
            });
        }

        const existingReading = await prisma.reading.findFirst({
            where: {
                id,
                userId: req.userId
            }
        });

        if (!existingReading) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        const { date, value } = result.data;
        slot = result.data.slot;

        const readingDate = toDatabaseDate(date);

        // Exclude the reading currently being edited
        const otherReadings = await prisma.reading.findMany({
            where: {
                userId: req.userId,
                date: readingDate,
                id: {
                    not: id
                }
            },
            select: {
                slot: true
            }
        });

        if (otherReadings.length >= 4) {
            return res.status(409).json({
                success: false,
                message: "You can add only 4 readings per day."
            });
        }

        const duplicate = otherReadings.some(
            reading => reading.slot === slot
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: duplicateMessage(slot)
            });
        }

        const reading = await prisma.reading.update({
            where: {
                id,
                userId: req.userId
            },
            data: {
                date: readingDate,
                slot,
                value
            }
        });

        return res.status(200).json({
            success: true,
            message: "Reading updated successfully.",
            reading
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: duplicateMessage(slot)
            });
        }

        if (error.code === "P2025") {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        next(error);
    }
};


// DELETE: Remove a reading
export const deleteReading = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID."
            });
        }

        const result = await prisma.reading.deleteMany({
            where: {
                id,
                userId: req.userId
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reading deleted successfully."
        });

    } catch (error) {
        next(error);
    }
};