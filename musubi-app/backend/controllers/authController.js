import bcrypt from "bcrypt";
import User from "../models/User.js";
import {
    registerSchema,
    activateAccountSchema,
    emailSchema,
    loginSchema
} from "../validators/authValidator.js";
import { generateToken, hashToken } from "../utils/generateToken.js";
import { sendActivationEmail, sendPasswordResetEmail } from "../services/emailService.js";
import { generateJWT } from "../utils/generateJWT.js";

function sessionCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    };
}

function invalidData(res, validation) {
    return res.status(400).json({
        message: "Données invalides",
        errors: validation.error.issues
    });
}

function accountConflict(res) {
    return res.status(409).json({ message: "Impossible de créer ce compte" });
}

function invalidLink(res) {
    return res.status(400).json({ message: "Lien invalide ou expiré" });
}

function invalidCredentials(res) {
    return res.status(401).json({ message: "Identifiants invalides" });
}

function serverError(res, message, error) {
    console.error(message, error.name);
    return res.status(500).json({ message: "Erreur interne du serveur" });
}

export async function register(req, res) {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) return invalidData(res, validation);

    try {
        const { firstName, lastName, email } = validation.data;
        const { token, tokenHash, expiresAt } = generateToken();
        const activation = {
            activationTokenHash: tokenHash,
            activationTokenExpires: expiresAt
        };
        const user = await User.findOneAndUpdate(
            { email, isVerified: false },
            {
                $set: activation,
                $setOnInsert: { firstName, lastName, isVerified: false }
            },
            { upsert: true, returnDocument: "after", runValidators: true, includeResultMetadata: true }
        );

        await sendActivationEmail(email, token);
        if (user.lastErrorObject.updatedExisting) {
            return res.json({ message: "Un nouveau lien d'activation a été envoyé." });
        }
        const account = user.value;

        return res.status(201).json({
            message: "Un lien d’activation a été envoyé à votre adresse e-mail.",
            user: {
                id: account._id,
                firstName: account.firstName,
                lastName: account.lastName,
                email: account.email,
                isVerified: account.isVerified
            }
        });
    } catch (error) {
        if (error.code === 11000) return accountConflict(res);
        return serverError(res, "Erreur lors de l'inscription :", error);
    }
}

export async function activateAccount(req, res) {
    const validation = activateAccountSchema.safeParse(req.body);
    if (!validation.success) return invalidData(res, validation);

    try {
        const { token, password } = validation.data;
        const filter = {
            activationTokenHash: hashToken(token),
            activationTokenExpires: { $gt: new Date() },
            isVerified: false
        };
        if (!await User.exists(filter)) return invalidLink(res);

        const passwordHash = await bcrypt.hash(password, 12);
        filter.activationTokenExpires.$gt = new Date();
        const result = await User.updateOne(filter, {
            $set: { passwordHash, isVerified: true },
            $unset: { activationTokenHash: "", activationTokenExpires: "" }
        }, { runValidators: true });

        if (!result.modifiedCount) return invalidLink(res);
        return res.json({ message: "Votre compte a été activé. Vous pouvez vous connecter." });
    } catch (error) {
        return serverError(res, "Erreur d'activation :", error);
    }
}

export async function login(req, res) {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) return invalidData(res, validation);

    try {
        const { email, password } = validation.data;
        const user = await User.findOne({ email }).select("+passwordHash +sessionVersion");
        if (!user?.isVerified || !user.passwordHash ||
            !await bcrypt.compare(password, user.passwordHash)) {
            return invalidCredentials(res);
        }

        const token = generateJWT(user._id, user.sessionVersion ?? 0);
        res.cookie("musubi_token", token, {
            ...sessionCookieOptions(),
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.json({
            message: "Connexion réussie",
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                avatar: user.avatar
            }
        });
    } catch (error) {
        return serverError(res, "Erreur de connexion :", error);
    }
}

export function logout(req, res) {
    res.clearCookie("musubi_token", sessionCookieOptions());
    return res.json({ message: "Déconnexion réussie" });
}

export async function forgotPassword(req, res) {
    const validation = emailSchema.safeParse(req.body);
    if (!validation.success) return invalidData(res, validation);

    try {
        const { email } = validation.data;
        const { token, tokenHash, expiresAt } = generateToken(30 * 60 * 1000);
        const updated = await User.updateOne({ email, isVerified: true }, {
            $set: { resetTokenHash: tokenHash, resetTokenExpires: expiresAt }
        });

        if (updated.matchedCount) {
            // Keep SMTP latency and failures out of the account lookup response.
            void sendPasswordResetEmail(email, token).catch(error => {
                console.error("Erreur d'envoi du lien de réinitialisation :", error.name);
            });
        }
        return res.status(202).json({
            message: "Si un compte actif est associé à cette adresse, vous recevrez un lien de réinitialisation."
        });
    } catch (error) {
        return serverError(res, "Erreur de demande de réinitialisation :", error);
    }
}

export async function resetPassword(req, res) {
    const validation = activateAccountSchema.safeParse(req.body);
    if (!validation.success) return invalidData(res, validation);

    try {
        const { token, password } = validation.data;
        const filter = {
            resetTokenHash: hashToken(token),
            resetTokenExpires: { $gt: new Date() },
            isVerified: true
        };
        if (!await User.exists(filter)) return invalidLink(res);

        const passwordHash = await bcrypt.hash(password, 12);
        filter.resetTokenExpires.$gt = new Date();
        const result = await User.updateOne(filter, {
            $set: { passwordHash },
            $unset: { resetTokenHash: "", resetTokenExpires: "" },
            $inc: { sessionVersion: 1 }
        }, { runValidators: true });

        if (!result.modifiedCount) return invalidLink(res);
        res.clearCookie("musubi_token", sessionCookieOptions());
        return res.json({ message: "Votre mot de passe a été modifié. Reconnectez-vous." });
    } catch (error) {
        return serverError(res, "Erreur de réinitialisation :", error);
    }
}
