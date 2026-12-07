import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Calendar from "./Calendar";
import {
    CalendarDays,
    CalendarPlus,
    CalendarX,
    Clock,
    CheckCircle2,
    ArrowUpRight,
    Search,
    UserRound,
    Mail,
    X,
    Pencil,
    Eye,
    LoaderCircle,
    CalendarCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import Sidebar from "./Sidebar";
import type { Page } from "./Sidebar";
import StatsCard from "./StatsCard";

import api, { getErrorMessage } from "../services/api";
import type { User, Appointment } from "../types";

interface Props {
    onLogout: () => void;
}

export default function Dashboard({ onLogout }: Props) {

    const [user, setUser] = useState<User | null>(null);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [slots, setSlots] = useState<string[]>([]);

    const [page, setPage] = useState<Page>("dashboard");
    const [collapsed, setCollapsed] = useState(false);

    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [reason, setReason] = useState("");

    const [loading, setLoading] = useState(false);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [selected, setSelected] = useState<Appointment | null>(null);
    const [cancelId, setCancelId] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    function openAppointments(status = "All") {
        setSearch("");
        setFilter(status);
        setPage("appointments");
    }

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    async function getProfile() {
        try {
            const response = await api.get("/auth/profile");
            setUser(response.data.data);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    }

    async function getAppointments() {
        try {
            const response = await api.get("/appointments");
            setAppointments(response.data.data);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    }

    useEffect(() => {
        void getProfile();
        void getAppointments();
    }, []);

    useEffect(() => {
        let ignore = false;

        setSlots([]);

        if (!date) {
            setSlotsLoading(false);
            return;
        }

        setSlotsLoading(true);

        api.get("/appointments/available-slots", {
            params: { date }
        })
            .then(response => {
                if (!ignore) {
                    setSlots(response.data.availableSlots);
                }
            })
            .catch(error => {
                if (!ignore) {
                    toast.error(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (!ignore) {
                    setSlotsLoading(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, [date]);

    async function refreshSlots() {
        if (!date) return;

        try {
            const response = await api.get(
                "/appointments/available-slots",
                { params: { date } }
            );

            setSlots(response.data.availableSlots);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    }

    function resetForm() {
        setDate("");
        setTime("");
        setReason("");
        setEditingId(null);
        setSlots([]);
    }

    function newBooking() {
        resetForm();
        setPage("booking");
    }

    async function handleBooking(e: FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            const data = { date, time, reason };

            if (editingId) {
                await api.put(`/appointments/${editingId}`, data);
                toast.success("Appointment rescheduled!");
            } else {
                await api.post("/appointments", data);
                toast.success("Appointment booked successfully!");
            }

            resetForm();
            await getAppointments();
            setPage("appointments");

        } catch (error) {
            toast.error(getErrorMessage(error));
            await refreshSlots();
        } finally {
            setLoading(false);
        }
    }

    async function viewAppointment(id: string) {
        try {
            const response = await api.get(`/appointments/${id}`);
            setSelected(response.data.data);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    }

    function editAppointment(appointment: Appointment) {
        setEditingId(appointment._id);
        setDate(appointment.date);
        setTime(appointment.time);
        setReason(appointment.reason);
        setSelected(null);
        setPage("booking");
    }

    async function cancelAppointment() {
        if (!cancelId) return;

        setLoading(true);

        try {
            await api.patch(`/appointments/${cancelId}/cancel`);

            toast.success("Appointment cancelled successfully.");

            if (editingId === cancelId) {
                resetForm();
            }

            setCancelId(null);
            setSelected(null);

            await getAppointments();
            await refreshSlots();

        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    const activeAppointments = appointments.filter(
        a => a.status === "Pending" || a.status === "Confirmed"
    );

    const cancelledAppointments = appointments.filter(
        a => a.status === "Cancelled"
    );

    const completedAppointments = appointments.filter(
        a => a.status === "Completed"
    );

    const editingAppointment = appointments.find(
        a => a._id === editingId
    );

    const displayedSlots = [
        ...new Set([
            ...slots,
            ...(editingAppointment?.date === date
                ? [editingAppointment.time]
                : [])
        ])
    ].sort();

    const filteredAppointments = appointments.filter(a => {
        const matchesSearch = `${a.reason} ${a.date} ${a.time} ${a.status}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || a.status === filter ||
            (filter === "Active" && (a.status === "Pending" || a.status === "Confirmed"));

        return matchesSearch && matchesFilter;
    });

    const upcomingAppointments = activeAppointments
        .filter(a =>
            new Date(`${a.date}T${a.time}:00+05:30`).getTime() > Date.now()
        )
        .sort((a, b) =>
            `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
        )
        .slice(0, 4);

    const pageTitles: Record<Page, string> = {
        dashboard: "Overview",
        booking: "Book appointment",
        appointments: "My appointments",
        profile: "My profile"
    };

    function formatDate(value: string) {
        return new Date(`${value}T00:00:00+05:30`)
            .toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "Asia/Kolkata"
            });
    }

    function formatTime(value: string) {
        const [hours, minutes] = value.split(":").map(Number);

        return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${
            hours >= 12 ? "PM" : "AM"
        }`;
    }

    function renderAppointment(a: Appointment) {
        return (
            <div className="be-appointment-row" key={a._id}>

                <div className="be-date-icon">
                    <CalendarDays size={24} />
                </div>

                <div className="be-appointment-info">
                    <h3>{a.reason}</h3>
                    <p>{formatDate(a.date)} · {formatTime(a.time)}</p>
                </div>

                <span className={`be-status ${a.status.toLowerCase()}`}>
                    {a.status}
                </span>

                <div className="be-actions">

                    <button
                        title="View details"
                        aria-label="View details"
                        onClick={() => viewAppointment(a._id)}
                    >
                        <Eye size={18} />
                    </button>

                    {(a.status === "Pending" ||
                        a.status === "Confirmed") && (
                        <>
                            <button
                                title="Reschedule"
                                aria-label="Reschedule"
                                onClick={() => editAppointment(a)}
                            >
                                <Pencil size={17} />
                            </button>

                            <button
                                className="be-danger-icon"
                                title="Cancel appointment"
                                aria-label="Cancel appointment"
                                onClick={() => setCancelId(a._id)}
                            >
                                <X size={19} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    }

    function renderEmpty() {
        return (
            <div className="be-empty">
                <CalendarDays size={45} strokeWidth={1.2} />
                <h3>No appointments found</h3>
                <p>Your appointments will appear here.</p>
            </div>
        );
    }

    return (
        <div className="be-app">

            <Sidebar
                activePage={page}
                onNavigate={setPage}
                onLogout={onLogout}
                collapsed={collapsed}
                onToggle={() => setCollapsed(!collapsed)}
            />

            <main className="be-main">

                <header className="be-header">
                    <div>
                        <small>BookEase / Workspace</small>
                        <h2>{pageTitles[page]}</h2>
                    </div>

                    <button
                        className="be-header-profile"
                        onClick={() => setPage("profile")}
                    >
                        <div className="be-avatar">
                            {user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div>
                            <strong>{user?.name || "User"}</strong>
                            <small>Personal workspace</small>
                        </div>
                    </button>
                </header>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={page}
                        className="be-page"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >

                        {/* OVERVIEW */}

                        {page === "dashboard" && (
                            <>
                                <section className="be-hero">

                                    <div className="be-hero-content">
                                        <span className="be-eyebrow">
                                            {formatDate(today)}
                                        </span>

                                        <h1>
                                            Welcome back,{" "}
                                            {user?.name?.split(" ")[0] || "User"}.
                                        </h1>

                                        <p>
                                            {upcomingAppointments[0]
                                                ? `Next appointment: ${formatDate(upcomingAppointments[0].date)} at ${formatTime(upcomingAppointments[0].time)} IST.`
                                                : "Your calendar is clear. Choose a date and time to book your next appointment."}
                                        </p>

                                        <button
                                            className="be-primary"
                                            onClick={newBooking}
                                        >
                                            <CalendarPlus size={19} />
                                            Book appointment
                                            <ArrowUpRight size={17} />
                                        </button>
                                    </div>

                                    <div className="space-planet" aria-hidden="true" />
                                </section>

                                <div className="be-stats-grid">
                                    <StatsCard
                                        title="Total appointments"
                                        value={appointments.length}
                                        icon={CalendarDays}
                                        color="#A78BFA"
                                        description="All your bookings"
                                        onClick={() => openAppointments("All")}
                                    />

                                    <StatsCard
                                        title="Active appointments"
                                        value={activeAppointments.length}
                                        icon={Clock}
                                        color="#FBBF24"
                                        description="Pending and confirmed"
                                        onClick={() => openAppointments("Active")}
                                    />

                                    <StatsCard
                                        title="Completed"
                                        value={completedAppointments.length}
                                        icon={CheckCircle2}
                                        color="#34D399"
                                        description="Successfully completed"
                                        onClick={() => openAppointments("Completed")}
                                    />

                                    <StatsCard
                                        title="Cancelled"
                                        value={cancelledAppointments.length}
                                        icon={CalendarX}
                                        color="#FB7185"
                                        description="Cancelled bookings"
                                        onClick={() => openAppointments("Cancelled")}
                                    />
                                </div>

                                <section className="be-panel">
                                    <div className="be-panel-header">
                                        <div>
                                            <h2>Upcoming appointments</h2>
                                            <p>Your schedule at a glance.</p>
                                        </div>

                                        <button
                                            className="be-text-button"
                                            onClick={() => openAppointments()}
                                        >
                                            View all <ArrowUpRight size={16} />
                                        </button>
                                    </div>

                                    {upcomingAppointments.length
                                        ? upcomingAppointments.map(renderAppointment)
                                        : renderEmpty()}
                                </section>
                            </>
                        )}

                        {/* BOOKING */}

                        {page === "booking" && (
                            <section className="be-panel">

                                <div className="be-panel-header">
                                    <div>
                                        <h2>
                                            {editingId
                                                ? "Reschedule appointment"
                                                : "Schedule a new appointment"}
                                        </h2>

                                        <p>Select a convenient date and time.</p>
                                    </div>
                                </div>

                                <form
                                    className="be-booking-form"
                                    onSubmit={handleBooking}
                                >

                                    <Calendar
                                        selectedDate={date}
                                        minDate={today}
                                        onSelect={selectedDate => {
                                            if (selectedDate !== date) {
                                                setDate(selectedDate);
                                                setTime("");
                                            }
                                        }}
                                    />

                                    <div className="be-booking-details">
                                        <h3 id="available-slots">Available time slots (IST)</h3>
                                        <div role="status" className="be-slot-feedback">
                                            {slotsLoading
                                                ? "Checking availability..."
                                                : date
                                                    ? `${displayedSlots.length} available on ${formatDate(date)}`
                                                    : "Select a date to check availability."}
                                        </div>

                                        {!slotsLoading && displayedSlots.length > 0 && (
                                            <div className="be-slots" role="group" aria-labelledby="available-slots">
                                                {displayedSlots.map(slot => (
                                                    <button
                                                        key={slot}
                                                        type="button"
                                                        className={
                                                            time === slot ? "selected" : ""
                                                        }
                                                        aria-pressed={time === slot}
                                                        onClick={() => setTime(slot)}
                                                    >
                                                        <Clock size={15} />
                                                        {formatTime(slot)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}

                                        <label htmlFor="booking-reason">Reason for appointment</label>

                                        <textarea
                                            id="booking-reason"
                                            rows={4}
                                            placeholder="Describe the purpose of your appointment..."
                                            value={reason}
                                            onChange={e => setReason(e.target.value)}
                                            required
                                        />

                                        <div className="be-booking-summary" aria-live="polite">
                                            <CalendarCheck size={21} aria-hidden="true" />
                                            <div>
                                                <strong>{date ? formatDate(date) : "Choose a date"}</strong>
                                                <span>{time ? `${formatTime(time)} IST` : "Choose an available time"}</span>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            className="be-primary"
                                            disabled={
                                                loading ||
                                                slotsLoading ||
                                                !displayedSlots.includes(time) ||
                                                !reason.trim()
                                            }
                                        >
                                            {loading ? (
                                                <LoaderCircle className="spinner" />
                                            ) : (
                                                <CalendarCheck size={19} />
                                            )}

                                            {editingId
                                                ? "Save changes"
                                                : "Confirm appointment"}
                                        </button>

                                        {editingId && (
                                            <button
                                                type="button"
                                                className="be-secondary"
                                                onClick={() => {
                                                    resetForm();
                                                    setPage("appointments");
                                                }}
                                            >
                                                Discard changes
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </section>
                        )}

                        {/* APPOINTMENT HISTORY */}

                        {page === "appointments" && (
                            <section className="be-panel">

                                <div className="be-panel-header">
                                    <div>
                                        <h2>Appointment history</h2>
                                        <p>View and manage all your bookings.</p>
                                    </div>

                                    <button
                                        className="be-primary"
                                        onClick={newBooking}
                                    >
                                        <CalendarPlus size={18} />
                                        New appointment
                                    </button>
                                </div>

                                <div className="be-toolbar">
                                    <div className="be-search">
                                        <Search size={19} />
                                        <input
                                            placeholder="Search appointments..."
                                            aria-label="Search appointments"
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                        />
                                    </div>

                                    <select
                                        value={filter}
                                        onChange={e => setFilter(e.target.value)}
                                        aria-label="Filter appointment status"
                                    >
                                        {[
                                            "All",
                                            "Active",
                                            "Pending",
                                            "Confirmed",
                                            "Completed",
                                            "Cancelled"
                                        ].map(status => (
                                            <option key={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>

                                {filteredAppointments.length
                                    ? filteredAppointments.map(renderAppointment)
                                    : (search || filter !== "All") ? (
                                        <div className="be-empty">
                                            <Search size={32} aria-hidden="true" />
                                            <h3>No matching appointments</h3>
                                            <button className="be-secondary" onClick={() => openAppointments()}>
                                                Clear search and filters
                                            </button>
                                        </div>
                                    ) : renderEmpty()}

                            </section>
                        )}

                        {/* PROFILE */}

                        {page === "profile" && (
                            <section className="be-panel be-profile">

                                <div className="be-profile-avatar">
                                    {user?.name?.charAt(0).toUpperCase() || "U"}
                                </div>

                                <h2>{user?.name || "User"}</h2>
                                <p>BookEase member</p>

                                <div className="be-profile-field">
                                    <UserRound size={21} />
                                    <div>
                                        <small>Full name</small>
                                        <strong>{user?.name}</strong>
                                    </div>
                                </div>

                                <div className="be-profile-field">
                                    <Mail size={21} />
                                    <div>
                                        <small>Email address</small>
                                        <strong>{user?.email}</strong>
                                    </div>
                                </div>
                            </section>
                        )}

                    </motion.div>
                </AnimatePresence>
            </main>

            {/* VIEW DETAILS MODAL */}

            {selected && (
                <div className="be-overlay">
                    <div
                        className="be-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Appointment details"
                    >
                        <button
                            className="be-modal-close"
                            onClick={() => setSelected(null)}
                            aria-label="Close details"
                        >
                            <X size={22} />
                        </button>

                        <CalendarDays size={32} color="#A78BFA" />

                        <h2>Appointment details</h2>

                        <p><strong>Reason:</strong> {selected.reason}</p>
                        <p><strong>Date:</strong> {formatDate(selected.date)}</p>
                        <p><strong>Time:</strong> {formatTime(selected.time)}</p>

                        <span className={`be-status ${selected.status.toLowerCase()}`}>
                            {selected.status}
                        </span>

                        <button
                            className="be-secondary"
                            onClick={() => setSelected(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* CANCELLATION MODAL */}

            {cancelId && (
                <div className="be-overlay">
                    <div
                        className="be-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Cancel appointment"
                    >
                        <CalendarX size={40} color="#FB7185" />

                        <h2>Cancel appointment?</h2>

                        <p>
                            Your appointment will be cancelled and
                            the reserved time slot will become available again.
                        </p>

                        <div className="be-modal-actions">
                            <button
                                className="be-secondary"
                                disabled={loading}
                                onClick={() => setCancelId(null)}
                            >
                                Keep booking
                            </button>

                            <button
                                className="be-danger"
                                disabled={loading}
                                onClick={cancelAppointment}
                            >
                                {loading ? "Cancelling..." : "Yes, cancel"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}