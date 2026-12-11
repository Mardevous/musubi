import jwt from "jsonwebtoken";

export function generateJWT(userId, sessionVersion) {

    return jwt.sign(

        {
            sub: userId.toString(),
            sessionVersion
        },

        process.env.JWT_SECRET,

        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            algorithm: "HS256",
            issuer: "musubi-api",
            audience: "musubi-app"
        }

    );

}
