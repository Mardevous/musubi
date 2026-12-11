import MusubiLogo from "../MusubiLogo";
import Navbar from "./Navbar";

function Header() {
    return (
        <header className="app-header">

            <div className="header-content container">

                <MusubiLogo to="/dashboard" className="brand" />

                <Navbar />

            </div>

        </header>
    );
}

export default Header;
