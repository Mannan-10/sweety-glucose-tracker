import {
    describe,
    it,
    expect
} from "vitest";

import request from "supertest";

import app from "../src/app.js";

import {
    getReportRange,
    formatDate
} from "../src/utils/reportUtils.js";


describe("Report date range calculations", () => {

    it("should calculate the daily report range", () => {

        const range = getReportRange(
            "daily",
            "2026-12-10"
        );

        expect(formatDate(range.startDate))
            .toBe("2026-12-10");

        expect(formatDate(range.endDate))
            .toBe("2026-12-10");
    });


    it("should calculate the month-to-date range", () => {

        const range = getReportRange(
            "month-to-date",
            "2026-12-10"
        );

        expect(formatDate(range.startDate))
            .toBe("2026-12-01");

        expect(formatDate(range.endDate))
            .toBe("2026-12-10");
    });


    it("should calculate the previous month range", () => {

        const range = getReportRange(
            "monthly",
            "2026-12-10"
        );

        expect(formatDate(range.startDate))
            .toBe("2026-11-01");

        expect(formatDate(range.endDate))
            .toBe("2026-11-30");
    });


    it("should handle previous year transitions", () => {

        const range = getReportRange(
            "monthly",
            "2026-01-15"
        );

        expect(formatDate(range.startDate))
            .toBe("2025-12-01");

        expect(formatDate(range.endDate))
            .toBe("2025-12-31");
    });


    it("should handle February in a leap year", () => {

        const range = getReportRange(
            "monthly",
            "2024-03-15"
        );

        expect(formatDate(range.endDate))
            .toBe("2024-02-29");
    });


    it("should handle February in a non-leap year", () => {

        const range = getReportRange(
            "monthly",
            "2026-03-15"
        );

        expect(formatDate(range.endDate))
            .toBe("2026-02-28");
    });


    it("should reject an invalid report type", () => {

        expect(() => {
            getReportRange(
                "invalid",
                "2026-12-10"
            );
        }).toThrow("Invalid report type.");
    });

});


describe("Protected report endpoints", () => {

    it.each([
        "daily",
        "month-to-date",
        "monthly"
    ])(
        "should reject unauthenticated %s reports",
        async (type) => {

            const response = await request(app)
                .get(`/api/reports/${type}`);

            expect(response.status).toBe(401);
        }
    );

});