import {
    Orbit,
    LayoutDashboard,
    CalendarPlus,
    CalendarDays,
    UserRound,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen
} from "lucide-react";

export type Page =
    | "dashboard"
    | "booking"
    | "appointments"
    | "profile";

interface Props {
    activePage: Page;
    onNavigate: (page: Page) => void;
    onLogout: () => void;
    collapsed: boolean;
    onToggle: () => void;
}

const menuItems = [
    {
        id: "dashboard",
        label: "Overview",
        icon: LayoutDashboard
    },
    {
        id: "booking",
        label: "Book appointment",
        icon: CalendarPlus
    },
    {
        id: "appointments",
        label: "My appointments",
        icon: CalendarDays
    },
    {
        id: "profile",
        label: "My profile",
        icon: UserRound
    }
] as const;

export default function Sidebar({
    activePage,
    onNavigate,
    onLogout,
    collapsed,
    onToggle
}: Props) {
    return (
        <aside className={`be-sidebar ${collapsed ? "collapsed" : ""}`}>

            <div className="be-sidebar-brand">
                <Orbit size={30} />

                {!collapsed && <span>BookEase.</span>}
            </div>

            <button
                className="be-collapse"
                onClick={onToggle}
                aria-label="Toggle sidebar"
            >
                {collapsed
                    ? <PanelLeftOpen size={19} />
                    : <PanelLeftClose size={19} />}
            </button>

            {!collapsed && (
                <p className="be-menu-label">WORKSPACE</p>
            )}

            <nav className="be-navigation">
                {menuItems.map(item => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            title={item.label}
                            aria-label={item.label}
                            aria-current={activePage === item.id ? "page" : undefined}
                            className={`be-nav-item ${
                                activePage === item.id ? "active" : ""
                            }`}
                            onClick={() => onNavigate(item.id)}
                        >
                            <Icon size={21} />
                            {!collapsed && <span>{item.label}</span>}
                        </button>
                    );
                })}
            </nav>

            <div className="be-sidebar-bottom">
                <button
                    className="be-nav-item be-logout"
                    onClick={onLogout}
                    aria-label="Sign out"
                >
                    <LogOut size={21} />
                    {!collapsed && <span>Sign out</span>}
                </button>
            </div>
        </aside>
    );
}