import { Outlet } from "react-router-dom";
import Header from "./Header";
import Navbar from "./Navbar";
import "./AppLayout.css";
import "../../styles/features.css";

export default function AppLayout() {
    return (
        <div className="app-layout">
            <Header />
            <main className="app-content container">
                <Outlet />
            </main>
            <Navbar />
        </div>
    );
}
