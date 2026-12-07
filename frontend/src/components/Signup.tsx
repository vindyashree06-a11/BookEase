import { useState } from "react";
import type { FormEvent } from "react";
import {
    UserRound, Mail, Lock, Eye,
    EyeOff, ArrowRight, LoaderCircle
} from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api";
import AuthLayout from "./AuthLayout";

interface Props {
    onSwitch: () => void;
}

export default function Signup({ onSwitch }: Props) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSignup(e: FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            await api.post("/auth/signup", {
                name,
                email,
                password
            });

            toast.success("Account created successfully!");
            onSwitch();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout>
            <span className="eyebrow">GET STARTED</span>

            <h2>Create an account.</h2>

            <p className="auth-description">
                Take control of your schedule with BookEase.
            </p>

            <form className="premium-form" onSubmit={handleSignup}>
                <label htmlFor="signup-name">Full name</label>

                <div className="input-wrapper">
                    <UserRound size={19} />
                    <input
                        id="signup-name"
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        autoComplete="name"
                        required
                    />
                </div>

                <label htmlFor="signup-email">Email address</label>

                <div className="input-wrapper">
                    <Mail size={19} />
                    <input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <label htmlFor="signup-password">Password</label>

                <div className="input-wrapper">
                    <Lock size={19} />
                    <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={6}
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
                        <>Create account <ArrowRight size={19} /></>
                    )}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account?{" "}
                <button onClick={onSwitch}>Sign in</button>
            </p>
        </AuthLayout>
    );
}