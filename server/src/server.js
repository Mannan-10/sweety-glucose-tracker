import "dotenv/config";
import app from "./app.js";
import prisma from "./config/prisma.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await prisma.$connect();
        
        console.log("PostgreSQL connected successfully.");
        app.listen(PORT, () => {
            console.log(`Sweety server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);

        await prisma.$disconnect();
        process.exit(1); // Exit the process with an error code
    }
};

startServer();