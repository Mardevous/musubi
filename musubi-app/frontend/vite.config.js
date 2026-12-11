import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const proxy = {
        "/api": env.MUSUBI_API_TARGET || "http://localhost:3000"
    };

    return {
        devtools: { apply: "serve" },
        plugins: [react()],
        server: { proxy },
        preview: { proxy }
    };
});
