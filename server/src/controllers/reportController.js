import {
    getToday,
    isValidDate
} from "../utils/dateUtils.js";

import {
    generateReport
} from "../services/reportService.js";

const handleReport = (type) => {
    return async (req, res, next) => {
        try {
            const selectedDate =
                req.query.date ?? getToday();

            // Validate date format
            if (!isValidDate(selectedDate)) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid date."
                });
            }

            // Prevent future dates
            if (selectedDate > getToday()) {
                return res.status(400).json({
                    success: false,
                    message: "Date cannot be in the future."
                });
            }

            // Generate report for authenticated user
            const report = await generateReport(
                req.userId,
                type,
                selectedDate
            );

            return res.status(200).json({
                success: true,
                report
            });

        } catch (error) {
            next(error);
        }
    };
};

// Daily report
export const getDailyReport =
    handleReport("daily");

// Month-to-date report
export const getMonthToDateReport =
    handleReport("month-to-date");

// Previous month report
export const getMonthlyReport =
    handleReport("monthly");