import prisma from "../config/prisma.js";

import {
    getReportRange,
    formatDate
} from "../utils/reportUtils.js";

export const generateReport = async (
    userId,
    type,
    selectedDate
) => {

    const { startDate, endDate } = getReportRange(
        type,
        selectedDate
    );

    const where = {
        userId,
        date: {
            gte: startDate,
            lte: endDate
        }
    };

    const aggregateQuery = prisma.reading.aggregate({
        where,

        _max: {
            value: true
        },

        _min: {
            value: true
        },

        _avg: {
            value: true
        },

        _count: {
            _all: true
        }
    });

    let statistics;
    let readings;

    if (type === "daily") {

        [statistics, readings] = await prisma.$transaction(
            [
                aggregateQuery,

                prisma.reading.findMany({
                    where,
                    orderBy: {
                        slot: "asc"
                    },
                    select: {
                        id: true,
                        date: true,
                        slot: true,
                        value: true
                    }
                })
            ],
            {
                isolationLevel: "RepeatableRead"
            }
        );

    } else {
        statistics = await aggregateQuery;
    }

    const count = statistics._count._all;

    const report = {
        type,
        selectedDate,

        dateRange: {
            startDate: formatDate(startDate),
            endDate: formatDate(endDate)
        },

        statistics: {
            highest: statistics._max.value,
            lowest: statistics._min.value,

            average: count > 0
                ? Number(
                    statistics._avg.value.toFixed(1)
                )
                : null,

            count
        },

        isEmpty: count === 0,

        message: count === 0
            ? "No readings found for the selected period."
            : "Report generated successfully."
    };

    if (type === "daily") {
        report.readings = readings;
    }

    return report;
};