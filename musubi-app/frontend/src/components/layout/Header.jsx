import { Link } from "react-router-dom";
import Navbar from "./Navbar";

function Header() {
    return (
        <header className="app-header">

            <div className="header-content container">

                <Link to="/dashboard" className="brand">
                    musubi.
                </Link>

                <Navbar />

            </div>

        </header>
    );
}

export default Header;