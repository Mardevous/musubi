import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import MusubiLogo from "../components/MusubiLogo";
import { authRequest } from "./authApi";
import "./AuthForm.css";

const forms = {
    login: { title: "Se connecter", action: "Connexion", endpoint: "login" },
    register: { title: "Créer un compte", action: "M’inscrire", endpoint: "register" },
    activate: { title: "Activer mon compte", action: "Activer le compte", endpoint: "activate-account" },
    forgot: { title: "Mot de passe oublié", action: "Envoyer un lien", endpoint: "forgot-password" },
    reset: { title: "Choisir un nouveau mot de passe", action: "Enregistrer", endpoint: "reset-password" }
};

export default function AuthForm({ mode, user, onLogin, onLogout }) {
    const [search] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const { title, action, endpoint } = forms[mode];
    const token = search.get("token");
    const needsToken = mode === "activate" || mode === "reset";
    const invalidLink = needsToken && !/^[a-f0-9]{64}$/.test(token ?? "");
    const recoveryLink = mode === "activate" ? "/register" : "/forgot-password";

    if (user && (mode === "login" || mode === "register")) {
        return <Navigate to={location.state?.from || "/dashboard"} replace />;
    }

    async function submit(event) {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.currentTarget));
        if (needsToken) body.token = token;
        setPending(true);
        setError("");
        try {
            const result = await authRequest(`/auth/${endpoint}`, { method: "POST", body });
            if (mode === "login") {
                onLogin(result.user);
            } else if (needsToken) {
                if (mode === "reset") onLogout();
                navigate("/login", { replace: true, state: { notice: result.message } });
            } else {
                setNotice(result.message);
            }
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPending(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="auth-title">
                <MusubiLogo to="/" className="auth-brand" />
                <h1 id="auth-title">{title}</h1>
                {mode === "login" && location.state?.notice && <p role="status">{location.state.notice}</p>}
                {invalidLink && <p role="alert">Ce lien est incomplet ou invalide.</p>}
                {notice && <p role="status">{notice}</p>}
                {!invalidLink && !notice && (
                    <form onSubmit={submit}>
                        {mode === "register" && <>
                            <label>Prénom<input name="firstName" autoComplete="given-name" minLength={2} maxLength={80} required /></label>
                            <label>Nom<input name="lastName" autoComplete="family-name" minLength={2} maxLength={80} required /></label>
                        </>}
                        {!needsToken && <label>Adresse e-mail<input name="email" type="email" autoComplete={mode === "login" ? "username" : "email"} maxLength={254} required /></label>}
                        {(mode === "login" || needsToken) && (
                            <label>Mot de passe<input name="password" type="password" autoComplete={needsToken ? "new-password" : "current-password"} minLength={needsToken ? 15 : undefined} required /></label>
                        )}
                        {needsToken && <>
                            <p className="auth-hint">Choisissez au moins 15 caractères.</p>
                            <label>Confirmer le mot de passe<input name="confirmPassword" type="password" autoComplete="new-password" required /></label>
                        </>}
                        {error && <p className="auth-error" role="alert">{error}</p>}
                        <button className="auth-button" disabled={pending}>{pending ? "En cours…" : action}</button>
                    </form>
                )}
                <div className="auth-links">
                    {mode === "login" ? <>
                        <Link to="/register">Créer un compte</Link>
                        <Link to="/forgot-password">Mot de passe oublié</Link>
                    </> : <Link to="/login">Revenir à la connexion</Link>}
                    {mode === "register" && !notice && <p className="auth-hint">Lien d’activation expiré ou non reçu ? Saisissez de nouveau les informations du compte.</p>}
                    {needsToken && <Link to={recoveryLink}>Demander un nouveau lien</Link>}
                </div>
            </section>
        </main>
    );
}
