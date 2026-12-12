import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll
} from "vitest";

import request from "supertest";
import bcrypt from "bcrypt";

import app from "../src/app.js";
import prisma from "../src/config/prisma.js";

import { getToday } from "../src/utils/dateUtils.js";


// Test database safety check

const databaseUrl = process.env.DATABASE_URL;

if (
    !databaseUrl ||
    new URL(databaseUrl).pathname !== "/sweety_test_db"
) {
    throw new Error(
        "Integration tests must use sweety_test_db."
    );
}


// Unique test accounts

const runId = Date.now();

const userA = {
    name: "Integration User A",
    email: `test-a-${runId}@example.com`,
    password: "TestPassword123"
};

const userB = {
    name: "Integration User B",
    email: `test-b-${runId}@example.com`,
    password: "TestPassword123"
};

let tokenA;
let tokenB;
let userAId;
let readingId;

const testDate = getToday();


// Helper function

const addReading = (token, data) => {
    return request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send(data);
};


// Setup

beforeAll(async () => {

    await prisma.$connect();

    const registerA = await request(app)
        .post("/api/auth/register")
        .send(userA);

    expect(registerA.status).toBe(201);

    userAId = registerA.body.user.id;

    const registerB = await request(app)
        .post("/api/auth/register")
        .send(userB);

    expect(registerB.status).toBe(201);


    const loginA = await request(app)
        .post("/api/auth/login")
        .send({
            email: userA.email,
            password: userA.password
        });

    expect(loginA.status).toBe(200);

    tokenA = loginA.body.token;


    const loginB = await request(app)
        .post("/api/auth/login")
        .send({
            email: userB.email,
            password: userB.password
        });

    expect(loginB.status).toBe(200);

    tokenB = loginB.body.token;

});


// Cleanup only the accounts created by this test run

afterAll(async () => {

    try {
        await prisma.user.deleteMany({
            where: {
                email: {
                    in: [
                        userA.email,
                        userB.email
                    ]
                }
            }
        });

    } finally {
        await prisma.$disconnect();
    }

});


// Authentication integration tests

describe("Authentication integration", () => {

    it("stores a hashed password in PostgreSQL", async () => {

        const user = await prisma.user.findUnique({
            where: {
                email: userA.email
            }
        });

        expect(user).not.toBeNull();

        expect(user.password).not.toBe(userA.password);

        const matches = await bcrypt.compare(
            userA.password,
            user.password
        );

        expect(matches).toBe(true);

    });


    it("rejects duplicate registration", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send(userA);

        expect(response.status).toBe(409);

    });


    it("rejects incorrect login credentials", async () => {

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userA.email,
                password: "WrongPassword123"
            });

        expect(response.status).toBe(401);

    });


    it("returns the authenticated user profile", async () => {

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        expect(response.body.user.email)
            .toBe(userA.email);

        expect(response.body.user)
            .not.toHaveProperty("password");

    });

});


// Reading integration tests

describe("Glucose readings integration", () => {

    it("creates a valid glucose reading", async () => {

        const response = await addReading(tokenA, {
            date: testDate,
            slot: "MORNING",
            value: 95
        });

        expect(response.status).toBe(201);

        expect(response.body.reading.value).toBe(95);

        expect(response.body.reading.userId)
            .toBe(userAId);

        readingId = response.body.reading.id;

    });


    it("retrieves the created reading", async () => {

        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        expect(response.body.reading.value).toBe(95);

    });


    it("rejects duplicate time slots", async () => {

        const response = await addReading(tokenA, {
            date: testDate,
            slot: "MORNING",
            value: 100
        });

        expect(response.status).toBe(409);

    });


    it("rejects a missing glucose value", async () => {

        const response = await addReading(tokenA, {
            date: testDate,
            slot: "AFTER_BREAKFAST"
        });

        expect(response.status).toBe(400);

    });


    it.each([39, 601, 100.5])(
        "rejects invalid glucose value %s",
        async (value) => {

            const response = await addReading(tokenA, {
                date: testDate,
                slot: "AFTER_BREAKFAST",
                value
            });

            expect(response.status).toBe(400);

        }
    );


    it("rejects future dates", async () => {

        const response = await addReading(tokenA, {
            date: "2999-01-01",
            slot: "AFTER_BREAKFAST",
            value: 120
        });

        expect(response.status).toBe(400);

    });


    it("updates an existing reading", async () => {

        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({
                date: testDate,
                slot: "MORNING",
                value: 100
            });

        expect(response.status).toBe(200);

        expect(response.body.reading.value).toBe(100);

    });


    it("allows a maximum of four daily readings", async () => {

        const readings = [
            {
                slot: "AFTER_BREAKFAST",
                value: 135
            },
            {
                slot: "AFTER_LUNCH",
                value: 145
            },
            {
                slot: "AFTER_DINNER",
                value: 120
            }
        ];

        for (const reading of readings) {

            const response = await addReading(tokenA, {
                date: testDate,
                ...reading
            });

            expect(response.status).toBe(201);

        }

        const fifthReading = await addReading(tokenA, {
            date: testDate,
            slot: "MORNING",
            value: 110
        });

        expect(fifthReading.status).toBe(409);

        expect(fifthReading.body.message)
            .toBe("You can add only 4 readings per day.");

    });


    it("enforces glucose range at database level", async () => {

        await expect(
            prisma.reading.update({
                where: {
                    id: readingId
                },
                data: {
                    value: 601
                }
            })
        ).rejects.toThrow();

    });


    it("enforces unique date and slot at database level", async () => {

        await expect(
            prisma.reading.create({
                data: {
                    userId: userAId,
                    date: new Date(
                        `${testDate}T00:00:00.000Z`
                    ),
                    slot: "MORNING",
                    value: 110
                }
            })
        ).rejects.toMatchObject({
            code: "P2002"
        });

    });

});


// User isolation tests

describe("User data isolation", () => {

    it("does not expose another user's readings", async () => {

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${tokenB}`);

        expect(response.status).toBe(200);

        expect(response.body.readings).toHaveLength(0);

    });


    it("prevents reading another user's record", async () => {

        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenB}`);

        expect(response.status).toBe(404);

    });


    it("prevents updating another user's record", async () => {

        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenB}`)
            .send({
                date: testDate,
                slot: "MORNING",
                value: 200
            });

        expect(response.status).toBe(404);

    });


    it("prevents deleting another user's record", async () => {

        const response = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenB}`);

        expect(response.status).toBe(404);

    });

});


// Report integration tests

describe("Reports integration", () => {

    it("calculates daily report statistics correctly", async () => {

        const response = await request(app)
            .get(`/api/reports/daily?date=${testDate}`)
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        expect(response.body.report.statistics).toEqual({
            highest: 145,
            lowest: 100,
            average: 125,
            count: 4
        });

        expect(response.body.report.readings)
            .toHaveLength(4);

    });


    it("calculates month-to-date statistics correctly", async () => {

        const response = await request(app)
            .get(`/api/reports/month-to-date?date=${testDate}`)
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        expect(response.body.report.statistics).toEqual({
            highest: 145,
            lowest: 100,
            average: 125,
            count: 4
        });

    });


    it("calculates previous-month statistics correctly", async () => {

        const selected = new Date(
            `${testDate}T00:00:00.000Z`
        );

        const previousMonthDate = new Date(
            Date.UTC(
                selected.getUTCFullYear(),
                selected.getUTCMonth() - 1,
                15
            )
        ).toISOString().slice(0, 10);

        const created = await addReading(tokenA, {
            date: previousMonthDate,
            slot: "MORNING",
            value: 110
        });

        expect(created.status).toBe(201);

        const response = await request(app)
            .get(`/api/reports/monthly?date=${testDate}`)
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        expect(response.body.report.statistics).toEqual({
            highest: 110,
            lowest: 110,
            average: 110,
            count: 1
        });

    });


    it("returns an empty report for a user without readings", async () => {

        const response = await request(app)
            .get(`/api/reports/daily?date=${testDate}`)
            .set("Authorization", `Bearer ${tokenB}`);

        expect(response.status).toBe(200);

        expect(response.body.report.isEmpty).toBe(true);

        expect(response.body.report.statistics).toEqual({
            highest: null,
            lowest: null,
            average: null,
            count: 0
        });

    });

});


// Deletion integration tests

describe("Reading deletion", () => {

    it("allows the owner to delete a reading", async () => {

        const response = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);

        const reading = await prisma.reading.findUnique({
            where: {
                id: readingId
            }
        });

        expect(reading).toBeNull();

    });

});