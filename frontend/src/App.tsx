import { MotionConfig } from "framer-motion";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import "./App.css";

export default function App() {
    const [loggedIn, setLoggedIn] = useState(
        Boolean(sessionStorage.getItem("token"))
    );

    const [showSignup, setShowSignup] = useState(false);

    function handleLogout() {
        sessionStorage.removeItem("token");
        setLoggedIn(false);
        setShowSignup(false);
    }

    return (
        <MotionConfig reducedMotion="user">
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3500,
                    style: {
                        background: "#171d38",
                        color: "#F1F5F9",
                        border: "1px solid #414e79",
                        borderRadius: "12px"
                    }
                }}
            />

            {loggedIn ? (
                <Dashboard onLogout={handleLogout} />
            ) : showSignup ? (
                <Signup onSwitch={() => setShowSignup(false)} />
            ) : (
                <Login
                    onLogin={() => setLoggedIn(true)}
                    onSwitch={() => setShowSignup(true)}
                />
            )}
        </MotionConfig>
    );
}