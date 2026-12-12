import { toDatabaseDate } from "./dateUtils.js";

export const getReportRange = (type, selectedDate) => {
    const date = toDatabaseDate(selectedDate);

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();

    switch (type) {

        case "daily":
            return {
                startDate: date,
                endDate: date
            };

        case "month-to-date":
            return {
                startDate: new Date(
                    Date.UTC(year, month, 1)
                ),
                endDate: date
            };

        case "monthly":
            return {
                startDate: new Date(
                    Date.UTC(year, month - 1, 1)
                ),
                endDate: new Date(
                    Date.UTC(year, month, 0)
                )
            };

        default:
            throw new Error("Invalid report type.");
    }
};

export const formatDate = (date) => {
    return date.toISOString().slice(0, 10);
};