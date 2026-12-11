import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import Messages from "./pages/Messages";
import Activities from "./pages/Activities";
import SharedSpace from "./pages/SharedSpace";
import Profile from "./pages/Profile";
import ActivateAccount from "./pages/ActivateAccount";
import AuthForm from "./pages/AuthForm";
import { authRequest } from "./pages/authApi";

function RequireSession({ user, status, retry }) {
    const location = useLocation();
    if (status === "loading" || status === "error") {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    {status === "loading" ? <p role="status">Vérification de la session…</p> : <>
                        <p role="alert">La session est momentanément inaccessible.</p>
                        <button className="auth-button" onClick={retry}>Réessayer</button>
                    </>}
                </section>
            </main>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
    }
    return <Outlet />;
}

export default function App() {
    const [session, setSession] = useState({ status: "loading", user: null });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const request = new AbortController();
        authRequest("/users/me", { signal: request.signal })
            .then(({ user }) => {
                if (!request.signal.aborted) setSession(current => current.status === "loading" ? { status: "ready", user } : current);
            })
            .catch(error => {
                if (request.signal.aborted) return;
                setSession(current => current.status === "loading"
                    ? { status: error.status === 401 ? "ready" : "error", user: null }
                    : current);
            });
        return () => request.abort();
    }, [attempt]);

    const setUser = user => setSession({ status: "ready", user });
    function retry() {
        setSession({ status: "loading", user: null });
        setAttempt(count => count + 1);
    }

    return (
        <Routes>
            <Route path="/login" element={<AuthForm key="login" mode="login" user={session.user} onLogin={setUser} />} />
            <Route path="/register" element={<AuthForm key="register" mode="register" user={session.user} />} />
            <Route path="/activate-account" element={<ActivateAccount />} />
            <Route path="/forgot-password" element={<AuthForm key="forgot" mode="forgot" />} />
            <Route path="/reset-password" element={<AuthForm key="reset" mode="reset" onLogout={() => setUser(null)} />} />

            <Route element={<RequireSession {...session} retry={retry} />}>
                <Route element={<AppLayout />}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/calendar" element={<Calendar />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/activities" element={<Activities />} />
                    <Route path="/space" element={<SharedSpace />} />
                    <Route path="/profile" element={<Profile user={session.user} onLogout={() => setUser(null)} />} />
                </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
