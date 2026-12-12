import { z } from "zod";

import {
    getToday,
    isValidDate
} from "../utils/dateUtils.js";

export const timeSlots = [
    "MORNING",
    "AFTER_BREAKFAST",
    "AFTER_LUNCH",
    "AFTER_DINNER"
];

export const slotLabels = {
    MORNING: "Morning (fasting)",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner"
};

export const readingSchema = z.object({

    date: z.string()
        .refine(
            isValidDate,
            "Please enter a valid date."
        )
        .refine(
            value => value <= getToday(),
            "Date cannot be in the future."
        ),

    slot: z.enum(timeSlots, {
        message: "Please select a valid time slot."
    }),

    value: z.any().superRefine((value, ctx) => {

        if (
            value === undefined ||
            value === null ||
            value === ""
        ) {
            ctx.addIssue({
                code: "custom",
                message: "Please enter a glucose value."
            });

            return;
        }

        if (
            typeof value !== "number" ||
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            ctx.addIssue({
                code: "custom",
                message: "Value must be a whole number between 40 and 600 mg/dl."
            });
        }
    })

}).strict();