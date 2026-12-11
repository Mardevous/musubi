import crypto from "node:crypto";

export function hashToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

export function generateToken(lifetimeMs = 24 * 60 * 60 * 1000) {

    const token = crypto
        .randomBytes(32)
        .toString("hex");

    const tokenHash = hashToken(token);

    const expiresAt = new Date(
        Date.now() + lifetimeMs
    );

    return {
        token,
        tokenHash,
        expiresAt
    };
}
