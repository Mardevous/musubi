import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { generateJWT } from "./utils/generateJWT.js";

test("inscription, activation et réinitialisation via l’API", async t => {
    process.env.CLIENT_URL = "http://localhost:5173";
    process.env.JWT_SECRET = "musubi-test-secret";
    const app = express();
    app.use(express.json(), cookieParser());
    app.use("/api/auth", authRoutes);
    app.use("/api/users", userRoutes);
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await once(server, "listening");
    const api = `http://127.0.0.1:${server.address().port}/api`;

    const mail = [];
    let failDelivery = true;
    t.mock.method(nodemailer, "createTransport", () => ({
        async sendMail(message) {
            if (failDelivery) throw new Error("SMTP indisponible");
            mail.push(message);
        }
    }));

    let account;
    const matches = filter => account && Object.entries(filter).every(([key, value]) => {
        if (value?.$gt) return account[key] > value.$gt;
        return String(account[key]) === String(value);
    });
    t.mock.method(User.collection, "findOneAndUpdate", async (filter, update) => {
        const exists = Boolean(matches(filter));
        if (!exists) {
            if (account) throw Object.assign(new Error("Duplicate email"), { code: 11000 });
            account = { _id: new mongoose.Types.ObjectId(), ...filter, ...update.$setOnInsert };
        }
        Object.assign(account, update.$set);
        return { lastErrorObject: { updatedExisting: exists }, value: { ...account } };
    });
    t.mock.method(User.collection, "findOne", async (filter, { projection } = {}) => {
        if (!matches(filter)) return null;
        if (!projection || Object.values(projection).includes(0)) return { ...account };
        return Object.fromEntries(Object.entries(account).filter(([key]) => projection[key]));
    });
    t.mock.method(User.collection, "updateOne", async (filter, update) => {
        if (!matches(filter)) return { matchedCount: 0, modifiedCount: 0 };
        Object.assign(account, update.$set);
        for (const key of Object.keys(update.$unset ?? {})) delete account[key];
        for (const [key, increment] of Object.entries(update.$inc ?? {})) {
            account[key] = (account[key] ?? 0) + increment;
        }
        return { matchedCount: 1, modifiedCount: 1 };
    });

    async function request(path, { body, cookie, origin, method = body ? "POST" : "GET" } = {}) {
        const headers = {};
        if (body) headers["Content-Type"] = "application/json";
        if (cookie) headers.Cookie = cookie;
        if (origin) headers.Origin = origin;
        return fetch(api + path, { method, headers, body: body && JSON.stringify(body) });
    }

    const email = "camille@example.com";
    const registration = { firstName: "Camille", lastName: "Martin", email };
    const password = "Un premier mot de passe";
    const credentials = { email, password };
    const tokenFromMail = index => mail[index].text.match(/token=([a-f0-9]{64})/)[1];
    const cookieFrom = response => response.headers.get("set-cookie").split(";")[0];

    assert.equal((await request("/users/me")).status, 401);
    assert.equal((await request("/auth/register", { body: registration })).status, 500);
    failDelivery = false;
    assert.equal((await request("/auth/register", { body: registration })).status, 200);
    assert.equal((await request("/auth/login", { body: credentials })).status, 401);

    const activation = { token: tokenFromMail(0), password, confirmPassword: password };
    const activations = await Promise.all([
        request("/auth/activate-account", { body: activation }),
        request("/auth/activate-account", { body: activation })
    ]);
    assert.deepEqual(activations.map(result => result.status).sort(), [200, 400]);
    assert.equal((await request("/auth/register", { body: registration })).status, 409);
    assert.equal((await request("/auth/login", { body: credentials, origin: "https://example.org" })).status, 403);

    const login = await request("/auth/login", { body: credentials });
    assert.equal(login.status, 200);
    assert.match(login.headers.get("set-cookie"), /HttpOnly/i);
    assert.match(login.headers.get("set-cookie"), /SameSite=Lax/i);
    const cookie = cookieFrom(login);
    const profile = await request("/users/me", { cookie });
    assert.equal(profile.status, 200);
    assert.equal((await profile.json()).user.email, email);
    const legacy = `musubi_token=${generateJWT(account._id)}`;
    assert.equal((await request("/users/me", { cookie: legacy })).status, 200);

    const known = await request("/auth/forgot-password", { body: { email } });
    const unknown = await request("/auth/forgot-password", { body: { email: "other@example.com" } });
    assert.equal(known.status, 202);
    assert.equal(unknown.status, 202);
    assert.deepEqual(await known.json(), await unknown.json());
    const nextPassword = "Un nouveau mot de passe";
    const reset = { token: tokenFromMail(1), password: nextPassword, confirmPassword: nextPassword };
    assert.equal((await request("/auth/reset-password", { body: reset })).status, 200);
    assert.equal((await request("/auth/reset-password", { body: reset })).status, 400);
    assert.equal((await request("/users/me", { cookie })).status, 401);
    assert.equal((await request("/users/me", { cookie: legacy })).status, 401);
    assert.equal((await request("/auth/login", { body: credentials })).status, 401);

    const newLogin = await request("/auth/login", { body: { email, password: nextPassword } });
    assert.equal(newLogin.status, 200);
    const newCookie = cookieFrom(newLogin);
    assert.equal((await request("/users/me", { cookie: newCookie })).status, 200);
    const logout = await request("/auth/logout", { cookie: newCookie, method: "POST" });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get("set-cookie"), /^musubi_token=;/);
});
