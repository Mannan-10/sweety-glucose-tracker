import { defineConfig } from "vitest/config";
import dotenv from "dotenv";

dotenv.config({
    path: ".env.test",
    override: true
});

export default defineConfig({
    test: {
        environment: "node",

        globals: true,

        include: [
            "tests/**/*.test.js"
        ],

        fileParallelism: false,

        testTimeout: 15000,

        hookTimeout: 30000
    }
});