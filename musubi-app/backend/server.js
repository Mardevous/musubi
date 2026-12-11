import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import User from "./models/User.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST;

// Middlewares

app.use(helmet());

app.use(cors({
    origin: new URL(process.env.CLIENT_URL || "http://localhost:5173").origin,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Routes

app.get("/", (req, res) => {
    res.json({
        message: "Bienvenue sur l'API Musubi",
        status: "success"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Démarrage du serveur

async function startServer() {

    try {

        await connectDB();

        await User.init();

        app.listen(PORT, HOST, () => {
            console.log(`Serveur Musubi lancé sur le port ${PORT}`);
        });

    } catch (error) {

        console.error("Erreur au démarrage :", error.message);

        process.exit(1);
    }
}

startServer();