import { NavLink } from "react-router-dom";
import { navItems } from "./navigation";
import "./Navbar.css";

export default function Navbar() {
    return (
        <nav className="navbar" aria-label="Navigation principale">
            <div className="navbar-content">
                {navItems.map(({ path, label, Icon }) => (
                    <NavLink key={path} to={path} className="nav-link">
                        <Icon size={19} aria-hidden="true" />
                        {label}
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
