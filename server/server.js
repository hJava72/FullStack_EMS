import express from "express";
import cors from "cors";
import "dotenv/config";
import multer from "multer";
import connectDB from "./config/db.js";

const app = express()
const PORT = process.env.PORT || 4000;


//Middleware
app.use(cors())
app.use(express.json())
app.use(multer().none())

//Routes
app.get("/",(req,res)=> res.send("Server is running"))


const startServer = async () => {
    try {
        console.log("Connecting to MongoDB...");
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();