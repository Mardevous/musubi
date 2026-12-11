import { NavLink } from "react-router-dom";
import { House, MessageCircle, Gamepad2, NotebookPen, UserRound } from "lucide-react";
import "./Navbar.css";

const navItems = [
    { path: "/dashboard", label: "Accueil", Icon: House },
    { path: "/messages", label: "Messages", Icon: MessageCircle },
    { path: "/activities", label: "Activités", Icon: Gamepad2 },
    { path: "/space", label: "Espace", Icon: NotebookPen },
    { path: "/profile", label: "Profil", Icon: UserRound }
];

export default function Navbar() {
    return (
        <nav className="navbar" aria-label="Navigation principale">
            {navItems.map(({ path, label, Icon }) => (
                <NavLink key={path} to={path} className="nav-link">
                    <Icon size={20} aria-hidden="true" />
                    {label}
                </NavLink>
            ))}
        </nav>
    );
}
