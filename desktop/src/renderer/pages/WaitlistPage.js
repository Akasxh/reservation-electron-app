import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useTableStore } from "@/stores/tableStore";
import { useWaitlistStore } from "@/stores/waitlistStore";
import { Clock, Plus, User, UserCheck, UserX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
function minutesSince(isoDate) {
    return Math.floor((Date.now() - new Date(isoDate).getTime()) / 60_000);
}
function AddToWaitlistDialog({ open, onClose }) {
    const fetchWaitlist = useWaitlistStore((s) => s.fetch);
    const addToast = useToastStore((s) => s.addToast);
    const [form, setForm] = useState({
        customer_name: "",
        phone: "",
        party_size: 2,
    });
    if (!open)
        return null;
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.waitlist.add(form);
            await fetchWaitlist();
            setForm({ customer_name: "", phone: "", party_size: 2 });
            addToast("Added to waitlist", "success");
            onClose();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to add to waitlist", "error");
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50", children: _jsxs("form", { onSubmit: handleSubmit, className: "bg-white rounded-xl p-6 w-80 shadow-xl space-y-3", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Add to Waitlist" }), _jsx("input", { value: form.customer_name, onChange: (e) => setForm({ ...form, customer_name: e.target.value }), placeholder: "Customer name", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsx("input", { value: form.phone, onChange: (e) => setForm({ ...form, phone: e.target.value }), placeholder: "Phone", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Party Size" }), _jsx("input", { type: "number", min: 1, value: form.party_size, onChange: (e) => setForm({ ...form, party_size: Number(e.target.value) }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsxs("div", { className: "flex gap-2 justify-end pt-2", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium", children: "Add" })] })] }) }));
}
function SeatDialog({ entry, onClose }) {
    const tables = useTableStore((s) => s.tables);
    const fetchWaitlist = useWaitlistStore((s) => s.fetch);
    const fetchTables = useTableStore((s) => s.fetch);
    const addToast = useToastStore((s) => s.addToast);
    const availableTables = useMemo(() => tables.filter((t) => t.status === "available" && t.capacity >= entry.party_size), [tables, entry.party_size]);
    const handleSeat = async (tableId) => {
        try {
            await api.waitlist.seat(entry.id, tableId);
            await Promise.all([fetchWaitlist(), fetchTables()]);
            addToast(`${entry.customer_name} seated`, "success");
            onClose();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to seat", "error");
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-xl p-6 w-96 shadow-xl", children: [_jsxs("h3", { className: "text-lg font-semibold mb-1 text-gray-900", children: ["Seat ", entry.customer_name] }), _jsxs("p", { className: "text-sm text-gray-500 mb-4", children: ["Party of ", entry.party_size, " - Select a table"] }), availableTables.length === 0 ? (_jsx("div", { className: "text-center py-6 bg-gray-50 rounded-lg", children: _jsx("p", { className: "text-sm text-gray-500", children: "No available tables that fit this party." }) })) : (_jsx("div", { className: "grid grid-cols-2 gap-2 max-h-60 overflow-auto", children: availableTables.map((t) => (_jsxs("button", { type: "button", onClick: () => handleSeat(t.id), className: "text-left px-3 py-3 text-sm rounded-lg hover:bg-accent/5 border border-gray-200 hover:border-accent/30", children: [_jsx("p", { className: "font-medium text-gray-800", children: t.name }), _jsxs("p", { className: "text-xs text-gray-500", children: [t.capacity, " seats \u00B7 ", t.zone] })] }, t.id))) })), _jsx("button", { type: "button", onClick: onClose, className: "mt-4 w-full py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200", children: "Cancel" })] }) }));
}
function WaitlistCard({ entry, position, onSeat, onRemove, tick, }) {
    const waitMin = minutesSince(entry.joined_at) + tick * 0;
    const waitColor = waitMin > 20 ? "text-red-500" : waitMin > 10 ? "text-amber-500" : "text-green-500";
    return (_jsxs("div", { className: "bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-sm hover:border-gray-300", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent-hover text-white flex items-center justify-center text-sm font-bold flex-shrink-0 shadow-sm", children: position }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "font-semibold text-gray-900", children: entry.customer_name }), _jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-500", children: [_jsxs("span", { className: "flex items-center gap-0.5", children: [Array.from({ length: Math.min(entry.party_size, 5) }).map((_, i) => (_jsx(User, { size: 12, className: "text-gray-400" }, i))), entry.party_size > 5 && (_jsxs("span", { className: "text-xs text-gray-400 ml-0.5", children: ["+", entry.party_size - 5] }))] }), _jsx("span", { className: "text-gray-300", children: "\u00B7" }), _jsx("span", { children: entry.phone })] })] }), _jsxs("div", { className: "flex flex-col items-end gap-0.5 flex-shrink-0", children: [_jsxs("div", { className: `flex items-center gap-1 text-sm font-medium ${waitColor}`, children: [_jsx(Clock, { size: 14 }), _jsxs("span", { children: [waitMin, "m"] })] }), entry.estimated_wait_min !== null && (_jsxs("span", { className: "text-[10px] text-gray-400", children: ["est. ", entry.estimated_wait_min, "m"] }))] }), _jsxs("div", { className: "flex gap-1.5 flex-shrink-0", children: [_jsx("button", { type: "button", onClick: onSeat, className: "p-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 border border-green-200", title: "Seat", children: _jsx(UserCheck, { size: 16 }) }), _jsx("button", { type: "button", onClick: onRemove, className: "p-2.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 border border-red-200", title: "Remove", children: _jsx(UserX, { size: 16 }) })] })] }));
}
export function WaitlistPage() {
    const { entries, fetch: fetchWaitlist } = useWaitlistStore();
    const { fetch: fetchTables } = useTableStore();
    const addToast = useToastStore((s) => s.addToast);
    const [addOpen, setAddOpen] = useState(false);
    const [seatEntry, setSeatEntry] = useState(null);
    const [tick, setTick] = useState(0);
    useEffect(() => {
        fetchWaitlist();
        fetchTables();
    }, [fetchWaitlist, fetchTables]);
    useEffect(() => {
        const interval = setInterval(() => setTick((t) => t + 1), 60_000);
        return () => clearInterval(interval);
    }, []);
    const waitingEntries = useMemo(() => entries
        .filter((e) => e.status === "waiting")
        .sort((a, b) => new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime()), [entries]);
    const handleRemove = async (id) => {
        try {
            await api.waitlist.remove(id);
            await fetchWaitlist();
            addToast("Removed from waitlist", "success");
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to remove", "error");
        }
    };
    return (_jsxs("div", { className: "h-full flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Waitlist" }), _jsxs("p", { className: "text-sm text-gray-500 mt-0.5", children: [waitingEntries.length, " parties waiting"] })] }), _jsxs("button", { type: "button", onClick: () => setAddOpen(true), className: "flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium", children: [_jsx(Plus, { size: 16 }), " Add Walk-in"] })] }), _jsx("div", { className: "flex-1 overflow-auto", children: waitingEntries.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-16 text-gray-400", children: [_jsx("div", { className: "w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3", children: _jsx(UserCheck, { size: 24, className: "text-gray-300" }) }), _jsx("p", { className: "text-lg font-medium", children: "No one waiting" }), _jsx("p", { className: "text-sm mt-1", children: "Add walk-in parties to the waitlist" })] })) : (_jsx("div", { className: "space-y-2", children: waitingEntries.map((entry, i) => (_jsx(WaitlistCard, { entry: entry, position: i + 1, onSeat: () => setSeatEntry(entry), onRemove: () => handleRemove(entry.id), tick: tick }, entry.id))) })) }), _jsx(AddToWaitlistDialog, { open: addOpen, onClose: () => setAddOpen(false) }), seatEntry && _jsx(SeatDialog, { entry: seatEntry, onClose: () => setSeatEntry(null) })] }));
}
