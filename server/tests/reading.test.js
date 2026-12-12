import {
    describe,
    it,
    expect
} from "vitest";

import request from "supertest";

import app from "../src/app.js";

import {
    readingSchema
} from "../src/validators/readingValidator.js";

import {
    getToday
} from "../src/utils/dateUtils.js";


describe("Glucose reading validation", () => {

    const validReading = {
        date: getToday(),
        slot: "MORNING",
        value: 100
    };


    it("should accept a valid reading", () => {
        const result = readingSchema.safeParse(validReading);

        expect(result.success).toBe(true);
    });


    it("should reject a missing glucose value", () => {
        const result = readingSchema.safeParse({
            date: getToday(),
            slot: "MORNING"
        });

        expect(result.success).toBe(false);
    });


    it.each([39, 601, 100.5])(
        "should reject invalid glucose value %s",
        (value) => {
            const result = readingSchema.safeParse({
                ...validReading,
                value
            });

            expect(result.success).toBe(false);
        }
    );


    it.each([40, 600])(
        "should accept boundary value %s",
        (value) => {
            const result = readingSchema.safeParse({
                ...validReading,
                value
            });

            expect(result.success).toBe(true);
        }
    );


    it("should reject future dates", () => {
        const result = readingSchema.safeParse({
            ...validReading,
            date: "2999-01-01"
        });

        expect(result.success).toBe(false);
    });


    it("should reject invalid calendar dates", () => {
        const result = readingSchema.safeParse({
            ...validReading,
            date: "2026-02-30"
        });

        expect(result.success).toBe(false);
    });


    it("should reject invalid time slots", () => {
        const result = readingSchema.safeParse({
            ...validReading,
            slot: "MIDNIGHT"
        });

        expect(result.success).toBe(false);
    });


    it("should reject userId supplied by the client", () => {
        const result = readingSchema.safeParse({
            ...validReading,
            userId: 99
        });

        expect(result.success).toBe(false);
    });

});


describe("Protected reading endpoints", () => {

    it("should reject unauthenticated GET requests", async () => {
        const response = await request(app)
            .get("/api/readings");

        expect(response.status).toBe(401);
    });


    it("should reject unauthenticated POST requests", async () => {
        const response = await request(app)
            .post("/api/readings")
            .send({
                date: getToday(),
                slot: "MORNING",
                value: 100
            });

        expect(response.status).toBe(401);
    });


    it("should reject unauthenticated PUT requests", async () => {
        const response = await request(app)
            .put("/api/readings/1")
            .send({
                date: getToday(),
                slot: "MORNING",
                value: 120
            });

        expect(response.status).toBe(401);
    });


    it("should reject unauthenticated DELETE requests", async () => {
        const response = await request(app)
            .delete("/api/readings/1");

        expect(response.status).toBe(401);
    });

});