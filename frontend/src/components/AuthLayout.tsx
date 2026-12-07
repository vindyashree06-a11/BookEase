import { Orbit } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
    children: ReactNode;
}

export default function AuthLayout({ children }: Props) {
    return (
        <main className="auth-layout">
            <div className="auth-showcase">
                <div className="brand">
                    <Orbit size={30} aria-hidden="true" />
                    <span>BookEase<span className="accent">.</span></span>
                </div>
                <div className="space-planet" aria-hidden="true" />
                <div className="showcase-content">
                    <h1>Make time for what matters.</h1>
                    <p>Book, reschedule and manage your appointments in one place.</p>
                </div>
            </div>

            <div className="auth-form-section">
                <motion.div
                    className="auth-form-container"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                >
                    {children}
                </motion.div>
            </div>
        </main>
    );
}
