import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

export async function authMiddleware(req, res, next) {

    // 1. Récupération du cookie

    const token = req.cookies.musubi_token;

    if (!token) {

        return res.status(401).json({
            message: "Authentification requise"
        });

    }

    // 2. Vérification du JWT

    let decoded;

    try {

        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: "musubi-api",
                audience: "musubi-app"
            }
        );

    } catch {

        return res.status(401).json({
            message: "Session invalide ou expirée"
        });

    }

    // 3. Vérification de l'identifiant

    if (!mongoose.isObjectIdOrHexString(decoded.sub)) {

        return res.status(401).json({
            message: "Session invalide"
        });

    }

    try {

        // 4. Recherche de l'utilisateur

        const user = await User.findById(decoded.sub)
            .select("_id firstName lastName email avatar isVerified +sessionVersion");

        if (!user || !user.isVerified ||
            (user.sessionVersion ?? 0) !== (decoded.sessionVersion ?? 0)) {

            return res.status(401).json({
                message: "Compte invalide ou inaccessible"
            });

        }

        // 5. Transmission de l'utilisateur

        req.user = user;

        // 6. Poursuite de la requête

        next();

    } catch (error) {

        console.error("Erreur d'authentification :", error.name);

        return res.status(500).json({
            message: "Erreur interne du serveur"
        });

    }

}
