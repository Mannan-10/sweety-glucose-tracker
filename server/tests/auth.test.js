import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

describe("Authentication API", () => {

    it("should reject an invalid email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "invalid-email",
                password: "Password123"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });


    it("should reject a short password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "123"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });


    it("should reject an empty login password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: ""
            });

        expect(response.status).toBe(400);
    });


    it("should deny access without a token", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });


    it("should reject an invalid token", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
    });

});