import { useState } from "react";
import type { FormEvent } from "react";
import {
    Mail, Lock, Eye, EyeOff,
    ArrowRight, LoaderCircle
} from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api";
import AuthLayout from "./AuthLayout";

interface Props {
    onLogin: () => void;
    onSwitch: () => void;
}

export default function Login({ onLogin, onSwitch }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleLogin(e: FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            sessionStorage.setItem("token", response.data.token);

            toast.success("Welcome back!");
            onLogin();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout>
            <span className="eyebrow">YOUR WORKSPACE</span>

            <h2>Welcome back.</h2>
            <p className="auth-description">
                Sign in to manage your appointments.
            </p>

            <form className="premium-form" onSubmit={handleLogin}>
                <label htmlFor="login-email">Email address</label>

                <div className="input-wrapper">
                    <Mail size={19} />
                    <input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <label htmlFor="login-password">Password</label>

                <div className="input-wrapper">
                    <Lock size={19} />

                    <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    <button
                        type="button"
                        className="icon-button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                </div>

                <button
                    className="premium-button"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? (
                        <LoaderCircle className="spinner" size={20} />
                    ) : (
                        <>Sign in <ArrowRight size={19} /></>
                    )}
                </button>
            </form>

            <p className="auth-switch">
                New to BookEase?{" "}
                <button onClick={onSwitch}>Create account</button>
            </p>
        </AuthLayout>
    );
}