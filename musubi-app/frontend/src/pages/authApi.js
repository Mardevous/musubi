const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function authRequest(path, { body, method = "GET", signal } = {}) {
    const response = await fetch(`${apiBase}/api${path}`, {
        method,
        signal,
        credentials: "include",
        headers: body && { "Content-Type": "application/json" },
        body: body && JSON.stringify(body)
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        const error = new Error(
            data?.errors?.[0]?.message || data?.message || "Service indisponible. Réessayez."
        );
        error.status = response.status;
        throw error;
    }
    return data;
}
