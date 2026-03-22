import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useReservationStore } from "@/stores/reservationStore";
import { useTableStore } from "@/stores/tableStore";
import { ChevronLeft, ChevronRight, Plus, User, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
const STATUS_COLORS = {
    confirmed: "#3b82f6",
    seated: "#22c55e",
    completed: "#6b7280",
    no_show: "#ef4444",
    cancelled: "#9ca3af",
};
const HOURS = Array.from({ length: 14 }, (_, i) => i + 10);
const SLOTS_PER_HOUR = 2;
function formatDate(d) {
    return d.toISOString().slice(0, 10);
}
function CreateReservationDialog({ open, onClose, prefill, }) {
    const fetchReservations = useReservationStore((s) => s.fetch);
    const selectedDate = useReservationStore((s) => s.selectedDate);
    const tables = useTableStore((s) => s.tables);
    const addToast = useToastStore((s) => s.addToast);
    const [form, setForm] = useState({
        customer_name: "",
        phone: "",
        party_size: 2,
        table_id: prefill?.tableId ?? 0,
        time: prefill?.time ?? "19:00",
        duration_min: 90,
        notes: "",
    });
    if (!open)
        return null;
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = {
                customer_name: form.customer_name,
                phone: form.phone,
                party_size: form.party_size,
                datetime: `${selectedDate}T${form.time}:00`,
                duration_min: form.duration_min,
                notes: form.notes || undefined,
            };
            if (form.table_id > 0)
                data.table_id = form.table_id;
            await api.reservations.create(data);
            await fetchReservations();
            addToast("Reservation created", "success");
            onClose();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to create reservation", "error");
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50", children: _jsxs("form", { onSubmit: handleSubmit, className: "bg-white rounded-xl shadow-xl w-96 overflow-hidden", children: [_jsxs("div", { className: "bg-gradient-to-r from-accent to-accent-hover px-6 py-4", children: [_jsx("h3", { className: "text-lg font-semibold text-white", children: "New Reservation" }), _jsx("p", { className: "text-sm text-white/70", children: "Fill in the details below" })] }), _jsxs("div", { className: "p-6 space-y-4", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("p", { className: "text-xs font-semibold text-gray-400 uppercase tracking-wide", children: "Guest Information" }), _jsx("input", { value: form.customer_name, onChange: (e) => setForm({ ...form, customer_name: e.target.value }), placeholder: "Customer name", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsx("input", { value: form.phone, onChange: (e) => setForm({ ...form, phone: e.target.value }), placeholder: "Phone", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Party Size" }), _jsx("input", { type: "number", min: 1, value: form.party_size, onChange: (e) => setForm({ ...form, party_size: Number(e.target.value) }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Time" }), _jsx("input", { type: "time", value: form.time, onChange: (e) => setForm({ ...form, time: e.target.value }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("p", { className: "text-xs font-semibold text-gray-400 uppercase tracking-wide", children: "Booking Details" }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Table (optional)" }), _jsxs("select", { value: form.table_id, onChange: (e) => setForm({ ...form, table_id: Number(e.target.value) }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent", children: [_jsx("option", { value: 0, children: "Auto-assign" }), tables.map((t) => (_jsxs("option", { value: t.id, children: [t.name, " (", t.capacity, " seats, ", t.zone, ")"] }, t.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Duration (min)" }), _jsx("input", { type: "number", min: 30, step: 30, value: form.duration_min, onChange: (e) => setForm({ ...form, duration_min: Number(e.target.value) }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsx("textarea", { value: form.notes, onChange: (e) => setForm({ ...form, notes: e.target.value }), placeholder: "Notes (allergies, preferences...)", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", rows: 2 })] }), _jsxs("div", { className: "flex gap-2 pt-2", children: [_jsx("button", { type: "button", onClick: onClose, className: "flex-1 py-2.5 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200", children: "Cancel" }), _jsx("button", { type: "submit", className: "flex-1 py-2.5 bg-accent text-white rounded-lg hover:bg-accent-hover text-sm font-medium", children: "Create Reservation" })] })] })] }) }));
}
function ReservationDetailPanel({ reservation, onClose, }) {
    const fetchReservations = useReservationStore((s) => s.fetch);
    const tables = useTableStore((s) => s.tables);
    const addToast = useToastStore((s) => s.addToast);
    const table = tables.find((t) => t.id === reservation.table_id);
    const handleAction = async (action) => {
        try {
            if (action === "seat")
                await api.reservations.seat(reservation.id);
            else if (action === "cancel")
                await api.reservations.cancel(reservation.id);
            else if (action === "complete")
                await api.reservations.complete(reservation.id);
            else if (action === "no_show")
                await api.reservations.update(reservation.id, {
                    status: "no_show",
                });
            await fetchReservations();
            addToast(`Reservation ${action}`, "success");
            onClose();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : `Failed to ${action}`, "error");
        }
    };
    return (_jsxs("div", { className: "w-80 border-l border-gray-200 bg-white overflow-auto", children: [_jsxs("div", { className: "px-4 py-4 border-b border-gray-100", children: [_jsxs("div", { className: "flex justify-between items-start mb-2", children: [_jsx("h3", { className: "font-semibold text-lg text-gray-900", children: reservation.customer_name }), _jsx("button", { type: "button", onClick: onClose, children: _jsx(X, { size: 18, className: "text-gray-400 hover:text-gray-600" }) })] }), _jsx("div", { className: "inline-block px-2.5 py-1 rounded-md text-xs font-medium text-white", style: { backgroundColor: STATUS_COLORS[reservation.status] }, children: reservation.status.replace("_", " ") })] }), _jsxs("div", { className: "p-4 space-y-3 text-sm", children: [_jsxs("div", { className: "flex items-center gap-3 p-3 bg-gray-50 rounded-lg", children: [_jsx("div", { className: "w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center", children: _jsx(User, { size: 16, className: "text-accent" }) }), _jsxs("div", { children: [_jsxs("p", { className: "font-medium text-gray-900", children: [reservation.party_size, " guests"] }), _jsx("p", { className: "text-xs text-gray-500", children: reservation.phone })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Time:" }), " ", _jsx("span", { className: "font-medium", children: new Date(reservation.datetime).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        }) })] }), _jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Duration:" }), " ", reservation.duration_min, " min"] }), _jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Table:" }), " ", _jsx("span", { className: "font-medium", children: table?.name ?? "Unassigned" })] }), reservation.notes && (_jsx("div", { className: "p-2 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-700", children: reservation.notes }))] })] }), reservation.status === "confirmed" && (_jsxs("div", { className: "p-4 border-t border-gray-100 space-y-2", children: [_jsx("button", { type: "button", onClick: () => handleAction("seat"), className: "w-full py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700", children: "Seat Guest" }), _jsx("button", { type: "button", onClick: () => handleAction("no_show"), className: "w-full py-2 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100", children: "No-Show" }), _jsx("button", { type: "button", onClick: () => handleAction("cancel"), className: "w-full py-2 bg-gray-50 text-gray-500 rounded-lg text-sm hover:bg-gray-100", children: "Cancel" })] })), reservation.status === "seated" && (_jsx("div", { className: "p-4 border-t border-gray-100", children: _jsx("button", { type: "button", onClick: () => handleAction("complete"), className: "w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700", children: "Complete" }) }))] }));
}
export function ReservationsPage() {
    const { reservations, selectedDate, setSelectedDate, fetch: fetchReservations, } = useReservationStore();
    const { tables, fetch: fetchTables } = useTableStore();
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [prefill, setPrefill] = useState({});
    useEffect(() => {
        fetchReservations();
        fetchTables();
    }, [fetchReservations, fetchTables]);
    const dateObj = useMemo(() => new Date(`${selectedDate}T00:00:00`), [selectedDate]);
    const isToday = selectedDate === formatDate(new Date());
    const navigateDay = (delta) => {
        const d = new Date(dateObj);
        d.setDate(d.getDate() + delta);
        setSelectedDate(formatDate(d));
    };
    const reservationGrid = useMemo(() => {
        const grid = {};
        for (const r of reservations) {
            if (!r.table_id)
                continue;
            const dt = new Date(r.datetime);
            const slotIndex = (dt.getHours() - 10) * SLOTS_PER_HOUR + Math.floor(dt.getMinutes() / 30);
            if (!grid[r.table_id])
                grid[r.table_id] = {};
            grid[r.table_id][slotIndex] = r;
        }
        return grid;
    }, [reservations]);
    const totalSlots = HOURS.length * SLOTS_PER_HOUR;
    return (_jsxs("div", { className: "h-full flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Reservations" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex items-center gap-0 bg-white border border-gray-200 rounded-lg overflow-hidden", children: [_jsx("button", { type: "button", onClick: () => navigateDay(-1), className: "p-2 hover:bg-gray-50 border-r border-gray-200", children: _jsx(ChevronLeft, { size: 16, className: "text-gray-500" }) }), _jsxs("div", { className: "flex items-center gap-2 px-3", children: [_jsx("input", { type: "date", value: selectedDate, onChange: (e) => setSelectedDate(e.target.value), className: "text-sm border-none focus:outline-none py-1.5 font-medium text-gray-700" }), isToday && (_jsx("span", { className: "text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium", children: "Today" }))] }), _jsx("button", { type: "button", onClick: () => navigateDay(1), className: "p-2 hover:bg-gray-50 border-l border-gray-200", children: _jsx(ChevronRight, { size: 16, className: "text-gray-500" }) })] }), _jsxs("button", { type: "button", onClick: () => {
                                    setPrefill({});
                                    setCreateOpen(true);
                                }, className: "flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium", children: [_jsx(Plus, { size: 16 }), " New Reservation"] })] })] }), _jsx("div", { className: "flex items-center gap-4 mb-3 bg-white rounded-lg border border-gray-200 px-4 py-2", children: Object.entries(STATUS_COLORS).map(([status, color]) => (_jsxs("div", { className: "flex items-center gap-1.5 text-xs text-gray-600", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded", style: { backgroundColor: color } }), _jsx("span", { className: "capitalize", children: status.replace("_", " ") })] }, status))) }), _jsxs("div", { className: "flex flex-1 overflow-hidden bg-white rounded-xl border border-gray-200", children: [_jsx("div", { className: "flex-1 overflow-auto", children: _jsxs("div", { className: "min-w-[900px]", children: [_jsxs("div", { className: "flex border-b sticky top-0 bg-white z-10", children: [_jsx("div", { className: "w-28 flex-shrink-0 p-2 text-xs font-semibold text-gray-500 border-r bg-gray-50/80", children: "Table" }), _jsx("div", { className: "flex flex-1", children: HOURS.map((h) => (_jsxs("div", { className: "flex-1 text-center text-xs text-gray-500 p-2 border-r bg-gray-50/50 font-medium", style: { minWidth: 80 }, children: [h, ":00"] }, h))) })] }), tables.map((table) => (_jsxs("div", { className: "flex border-b hover:bg-blue-50/30 group", children: [_jsxs("div", { className: "w-28 flex-shrink-0 p-2 text-sm font-medium border-r flex items-center bg-gray-50/30 group-hover:bg-blue-50/30", children: [table.name, _jsxs("span", { className: "ml-1 text-xs text-gray-400", children: ["(", table.capacity, ")"] })] }), _jsx("div", { className: "flex flex-1 relative", children: Array.from({ length: totalSlots }).map((_, slotIdx) => {
                                                const reservation = reservationGrid[table.id]?.[slotIdx];
                                                return (_jsx("div", { className: `flex-1 border-r min-h-[44px] cursor-pointer hover:bg-blue-50 ${slotIdx % 2 === 0
                                                        ? "border-r-gray-200"
                                                        : "border-r-gray-100"}`, style: { minWidth: 40 }, onClick: () => {
                                                        if (reservation) {
                                                            setSelectedReservation(reservation);
                                                        }
                                                        else {
                                                            const hour = HOURS[0] + Math.floor(slotIdx / SLOTS_PER_HOUR);
                                                            const min = (slotIdx % SLOTS_PER_HOUR) * 30;
                                                            setPrefill({
                                                                tableId: table.id,
                                                                time: `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
                                                            });
                                                            setCreateOpen(true);
                                                        }
                                                    }, children: reservation && (_jsxs("div", { className: "h-full rounded-md px-1.5 py-1 text-xs text-white truncate flex items-center gap-1 mx-0.5 my-0.5", style: {
                                                            backgroundColor: STATUS_COLORS[reservation.status],
                                                        }, children: [_jsx("span", { className: "truncate font-medium", children: reservation.customer_name }), _jsxs("span", { className: "opacity-75", children: ["(", reservation.party_size, ")"] })] })) }, slotIdx));
                                            }) })] }, table.id)))] }) }), selectedReservation && (_jsx(ReservationDetailPanel, { reservation: selectedReservation, onClose: () => setSelectedReservation(null) }))] }), _jsx(CreateReservationDialog, { open: createOpen, onClose: () => setCreateOpen(false), prefill: prefill })] }));
}
