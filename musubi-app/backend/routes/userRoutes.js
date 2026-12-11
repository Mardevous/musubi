import express from "express";

import {
    authMiddleware
} from "../middlewares/authMiddleware.js";

import {
    getProfile
} from "../controllers/userController.js";

const router = express.Router();

router.get("/me", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
}, authMiddleware, getProfile);

export default router;