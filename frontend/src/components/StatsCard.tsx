import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
    title: string;
    value: number;
    icon: LucideIcon;
    color: string;
    description: string;
    onClick: () => void;
}

export default function StatsCard({
    title,
    value,
    icon: Icon,
    color,
    description,
    onClick
}: Props) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            className="be-stat-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
        >
            <ArrowUpRight className="be-stat-link" size={17} aria-hidden="true" />
            <span
                className="be-stat-icon"
                style={{
                    color,
                    background: `${color}18`
                }}
            >
                <Icon size={23} />
            </span>

            <span className="be-stat-title">{title}</span>

            <strong className="be-stat-value">{String(value).padStart(2, "0")}</strong>

            <small>{description}</small>
        </motion.button>
    );
}