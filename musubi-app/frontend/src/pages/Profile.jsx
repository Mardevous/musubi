import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authRequest } from "./authApi";

export default function Profile({ user, onLogout }) {
    const navigate = useNavigate();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function logout() {
        setPending(true);
        setError("");
        try {
            await authRequest("/auth/logout", { method: "POST" });
            onLogout();
            navigate("/login", { replace: true });
        } catch (requestError) {
            setError(requestError.message);
            setPending(false);
        }
    }

    return (
        <section className="auth-profile">
            <h1>Mon profil</h1>
            <p>{user.firstName} {user.lastName}</p>
            <p>{user.email}</p>
            {error && <p role="alert">{error}</p>}
            <button type="button" className="auth-button" disabled={pending} onClick={logout}>
                {pending ? "Déconnexion…" : "Se déconnecter"}
            </button>
        </section>
    );
}
