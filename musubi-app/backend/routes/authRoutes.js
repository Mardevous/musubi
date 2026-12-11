import express from "express";
import { rateLimit } from "express-rate-limit";
import {
    register, activateAccount, login, logout, forgotPassword, resetPassword
} from "../controllers/authController.js";

const router = express.Router();

function authLimiter() {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 10,
        standardHeaders: true,
        legacyHeaders: false,
        message: { message: "Trop de tentatives. Réessayez plus tard." }
    });
}

router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method === "POST") {
        const origin = req.get("Origin");
        const clientOrigin = process.env.CLIENT_URL || "http://localhost:5173";
        if (origin && origin !== new URL(clientOrigin).origin) {
            return res.status(403).json({ message: "Origine de la requête non autorisée." });
        }
    }
    next();
});

router.post("/register", authLimiter(), register);
router.post("/activate-account", authLimiter(), activateAccount);
router.post("/login", authLimiter(), login);
router.post("/logout", logout);
router.post("/forgot-password", authLimiter(), forgotPassword);
router.post("/reset-password", authLimiter(), resetPassword);

export default router;
