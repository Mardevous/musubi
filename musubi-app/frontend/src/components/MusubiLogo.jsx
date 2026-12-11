import { Link } from "react-router-dom";
import logo from "../assets/logo-mascotte-noir.png";

export default function MusubiLogo({ to, className }) {
    return (
        <Link to={to} className={className}>
            <img src={logo} alt="Musubi – Accueil" width={1603} height={1351} />
        </Link>
    );
}
