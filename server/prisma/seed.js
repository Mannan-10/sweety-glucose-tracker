import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

import { getToday } from "../src/utils/dateUtils.js";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@sweety.app";
const DEMO_PASSWORD = "SweetyDemo123";

const TIME_SLOTS = [
    "MORNING",
    "AFTER_BREAKFAST",
    "AFTER_LUNCH",
    "AFTER_DINNER"
];


// Generate sample glucose values

const generateValues = (day) => {
    return [
        85 + (day * 7) % 30,
        120 + (day * 11) % 45,
        130 + (day * 13) % 50,
        105 + (day * 9) % 40
    ];
};


// Generate readings for a particular date

const generateReadings = (date, userId, values) => {

    return TIME_SLOTS.map((slot, index) => ({
        userId,
        date,
        slot,
        value: values[index]
    }));

};


// Main seed function

async function main() {

    console.log("Starting Sweety database seeding...");

    // Safety check: only seed the development database

    const databaseUrl = process.env.DATABASE_URL;

    if (
        !databaseUrl ||
        new URL(databaseUrl).pathname !== "/sweety_db"
    ) {
        throw new Error(
            "Seeding is allowed only for sweety_db."
        );
    }


    // Hash demo account password

    const hashedPassword = await bcrypt.hash(
        DEMO_PASSWORD,
        12
    );


    // Create demo user if it does not already exist

    const demoUser = await prisma.user.upsert({

        where: {
            email: DEMO_EMAIL
        },

        update: {
            name: "Sweety Demo User",
            password: hashedPassword
        },

        create: {
            name: "Sweety Demo User",
            email: DEMO_EMAIL,
            password: hashedPassword
        }

    });

    console.log("Demo user is ready.");


    // Get today's date using application timezone

    const today = new Date(
        `${getToday()}T00:00:00.000Z`
    );

    const year = today.getUTCFullYear();
    const month = today.getUTCMonth();
    const currentDay = today.getUTCDate();

    const readings = [];


    // 1. Generate previous-month readings

    const previousMonthDays = new Date(
        Date.UTC(year, month, 0)
    ).getUTCDate();

    for (let day = 1; day <= previousMonthDays; day++) {

        const date = new Date(
            Date.UTC(year, month - 1, day)
        );

        readings.push(
            ...generateReadings(
                date,
                demoUser.id,
                generateValues(day)
            )
        );

    }


    // 2. Generate current-month historical readings

    for (let day = 1; day < currentDay; day++) {

        const date = new Date(
            Date.UTC(year, month, day)
        );

        readings.push(
            ...generateReadings(
                date,
                demoUser.id,
                generateValues(day)
            )
        );

    }


    // 3. Generate today's readings

    readings.push(
        ...generateReadings(
            today,
            demoUser.id,
            [95, 135, 145, 120]
        )
    );


    // Insert readings without creating duplicates

    const result = await prisma.reading.createMany({

        data: readings,

        skipDuplicates: true

    });


    // Count all demo account readings

    const totalReadings = await prisma.reading.count({
        where: {
            userId: demoUser.id
        }
    });


    console.log("\nDatabase seeding completed successfully!");

    console.log(`New readings inserted: ${result.count}`);
    console.log(`Total demo readings: ${totalReadings}`);

    console.log("\nDemo account credentials:");

    console.log(`Email: ${DEMO_EMAIL}`);
    console.log(`Password: ${DEMO_PASSWORD}`);

}


main()

    .catch((error) => {

        console.error("Database seeding failed:", error);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });