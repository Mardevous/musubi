import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import MusubiLogo from "../MusubiLogo";
import MockupMedia from "../MockupMedia";
import FeatureDialog from "../FeatureDialog";
import { navItems, profilePage } from "./navigation";

export default function Header() {
    const { pathname } = useLocation();
    const [showNotifications, setShowNotifications] = useState(false);
    const page = [profilePage, ...navItems].find(({ path }) => pathname === path) ?? navItems[0];

    return (
        <header className="app-header">
            <div className="header-content container">
                <div className="header-brand">
                    <MusubiLogo to="/dashboard" className="brand" />
                    <div>
                        <h1 className="header-title">{page.title}</h1>
                        <div className="header-subtitle">{page.subtitle}</div>
                    </div>
                </div>
                <div className="header-actions">
                    <button type="button" className="round-control" aria-label="Notifications" onClick={() => setShowNotifications(true)}>
                        <Bell size={19} aria-hidden="true" />
                    </button>
                    <Link to="/profile" className="round-control profile-avatar" aria-label="Mon profil">
                        <MockupMedia name="avatar" />
                    </Link>
                </div>
            </div>
            {showNotifications && (
                <FeatureDialog title="Notifications" onClose={() => setShowNotifications(false)}>
                    <p>Aucune nouvelle notification.</p>
                </FeatureDialog>
            )}
        </header>
    );
}
