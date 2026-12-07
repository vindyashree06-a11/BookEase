import { useEffect, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays
} from "lucide-react";

interface Props {
    selectedDate: string;
    onSelect: (date: string) => void;
    minDate: string;
}

export default function Calendar({
    selectedDate,
    onSelect,
    minDate
}: Props) {

    const initialDate = new Date(
        `${selectedDate || minDate}T12:00:00`
    );

    const [month, setMonth] = useState(
        initialDate.getMonth()
    );

    const [year, setYear] = useState(
        initialDate.getFullYear()
    );

    useEffect(() => {
        if (selectedDate) {
            const d = new Date(`${selectedDate}T12:00:00`);
            setMonth(d.getMonth());
            setYear(d.getFullYear());
        }
    }, [selectedDate]);

    const firstDay =
        (new Date(year, month, 1).getDay() + 6) % 7;

    const totalDays =
        new Date(year, month + 1, 0).getDate();

    const monthName = new Date(year, month, 1)
        .toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    const weekDays = [
        "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat", "Sun"
    ];

    const currentMonth =
        `${year}-${String(month + 1).padStart(2, "0")}`;

    function changeMonth(direction: number) {
        const nextDate = new Date(
            year,
            month + direction,
            1
        );

        setMonth(nextDate.getMonth());
        setYear(nextDate.getFullYear());
    }

    function formatDate(day: number) {
        return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    return (
        <div className="be-calendar">

            <div className="be-calendar-heading">
                <CalendarDays size={20} />
                <span>Select appointment date</span>
            </div>

            <div className="be-calendar-header">

                <button
                    type="button"
                    aria-label="Previous month"
                    disabled={currentMonth <= minDate.slice(0, 7)}
                    onClick={() => changeMonth(-1)}
                >
                    <ChevronLeft size={21} />
                </button>

                <h3>{monthName}</h3>

                <button
                    type="button"
                    className="be-calendar-today"
                    disabled={selectedDate === minDate}
                    onClick={() => {
                        const today = new Date(`${minDate}T12:00:00`);
                        setMonth(today.getMonth());
                        setYear(today.getFullYear());
                        onSelect(minDate);
                    }}
                >
                    Today
                </button>

                <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => changeMonth(1)}
                >
                    <ChevronRight size={21} />
                </button>

            </div>

            <div className="be-calendar-grid">

                {weekDays.map(day => (
                    <div
                        className="be-weekday"
                        key={day}
                    >
                        {day}
                    </div>
                ))}

                {Array.from(
                    { length: firstDay },
                    (_, index) => (
                        <div key={`empty-${index}`} />
                    )
                )}

                {Array.from(
                    { length: totalDays },
                    (_, index) => {

                        const day = index + 1;
                        const date = formatDate(day);

                        const isPast = date < minDate;
                        const isToday = date === minDate;
                        const isSelected = date === selectedDate;

                        return (
                            <button
                                type="button"
                                key={date}
                                disabled={isPast}
                                aria-label={`${new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                })}${isToday ? ", today" : ""}`}
                                aria-pressed={isSelected}
                                onClick={() => onSelect(date)}
                                className={[
                                    "be-calendar-day",
                                    isToday ? "today" : "",
                                    isSelected ? "selected" : ""
                                ].join(" ")}
                            >
                                {day}
                            </button>
                        );
                    }
                )}

            </div>

            <div className="be-calendar-legend">
                <span>
                    <i className="legend-today" />
                    Today
                </span>

                <span>
                    <i className="legend-selected" />
                    Selected
                </span>

                <span>
                    <i className="legend-disabled" />
                    Past date
                </span>
            </div>

        </div>
    );
}