import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("Sweety API", () => {

    it("should return a welcome message", async () => {
        const response = await request(app).get("/");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "Welcome to Sweety API."
        );
    });

    it("should return 404 for an invalid route", async () => {
        const response = await request(app)
            .get("/api/unknown");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
    });

});