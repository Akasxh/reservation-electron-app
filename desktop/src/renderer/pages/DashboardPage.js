import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { api } from "@/lib/api";
import { CalendarDays, Clock, DollarSign, Percent, ShoppingBag, TrendingDown, TrendingUp, Users, } from "lucide-react";
import { useEffect, useState } from "react";
function StatCard({ label, value, suffix, icon: Icon, color, borderColor, trend }) {
    return (_jsxs("div", { className: `bg-white rounded-xl border border-gray-200 p-5 border-l-4 ${borderColor}`, children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsx("div", { className: `p-2 rounded-lg ${color}`, children: _jsx(Icon, { size: 18, className: "text-white" }) }), trend && (_jsxs("div", { className: `flex items-center gap-0.5 text-xs font-medium ${trend.positive ? "text-green-600" : "text-red-500"}`, children: [trend.positive ? _jsx(TrendingUp, { size: 12 }) : _jsx(TrendingDown, { size: 12 }), _jsxs("span", { children: [Math.abs(trend.value), "%"] })] }))] }), _jsxs("p", { className: "text-2xl font-bold text-gray-900", children: [value, suffix && _jsx("span", { className: "text-sm font-normal text-gray-400 ml-1", children: suffix })] }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: label })] }));
}
function MiniBarChart() {
    const bars = [65, 80, 45, 90, 70, 85, 95];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return (_jsxs("div", { className: "bg-white rounded-xl border border-gray-200 p-5", children: [_jsx("h3", { className: "text-sm font-semibold text-gray-700 mb-1", children: "Orders This Week" }), _jsx("p", { className: "text-xs text-gray-400 mb-4", children: "Daily order volume" }), _jsx("div", { className: "flex items-end gap-2 h-20", children: bars.map((h, i) => (_jsxs("div", { className: "flex-1 flex flex-col items-center gap-1", children: [_jsx("div", { className: "w-full bg-accent/80 rounded-t hover:bg-accent transition-colors", style: { height: `${h}%` } }), _jsx("span", { className: "text-[10px] text-gray-400", children: days[i] })] }, days[i]))) })] }));
}
function PeakHoursHeatmap() {
    const hours = ["10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p"];
    const intensity = [0.1, 0.2, 0.8, 0.9, 0.5, 0.2, 0.15, 0.4, 0.85, 0.95, 0.7, 0.3];
    return (_jsxs("div", { className: "bg-white rounded-xl border border-gray-200 p-5", children: [_jsx("h3", { className: "text-sm font-semibold text-gray-700 mb-1", children: "Peak Hours" }), _jsx("p", { className: "text-xs text-gray-400 mb-4", children: "Reservation density by hour" }), _jsx("div", { className: "flex gap-1.5", children: hours.map((h, i) => (_jsxs("div", { className: "flex-1 flex flex-col items-center gap-1", children: [_jsx("div", { className: "w-full h-10 rounded", style: {
                                backgroundColor: `rgba(233, 69, 96, ${intensity[i]})`,
                            } }), _jsx("span", { className: "text-[10px] text-gray-400", children: h })] }, h))) }), _jsxs("div", { className: "flex items-center justify-end gap-2 mt-3", children: [_jsx("span", { className: "text-[10px] text-gray-400", children: "Low" }), _jsx("div", { className: "flex gap-0.5", children: [0.15, 0.35, 0.55, 0.75, 0.95].map((op) => (_jsx("div", { className: "w-4 h-2.5 rounded-sm", style: { backgroundColor: `rgba(233, 69, 96, ${op})` } }, op))) }), _jsx("span", { className: "text-[10px] text-gray-400", children: "High" })] })] }));
}
export function DashboardPage() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await api.dashboard.stats();
                setStats(data);
                setError(null);
            }
            catch (err) {
                setError(err instanceof Error ? err.message : "Failed to load stats");
            }
            finally {
                setLoading(false);
            }
        };
        fetchStats();
        const interval = setInterval(fetchStats, 30_000);
        return () => clearInterval(interval);
    }, []);
    if (loading) {
        return (_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 mb-6", children: "Dashboard" }), _jsx("div", { className: "grid grid-cols-3 gap-4", children: Array.from({ length: 6 }).map((_, i) => (_jsx("div", { className: "bg-white rounded-xl border border-gray-200 p-6 h-28 animate-pulse" }, `skeleton-${i}`))) })] }));
    }
    if (error) {
        return (_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 mb-6", children: "Dashboard" }), _jsxs("div", { className: "text-center py-12 text-gray-400", children: [_jsx("p", { className: "text-lg", children: "Could not load dashboard" }), _jsx("p", { className: "text-sm mt-1", children: error }), _jsx("p", { className: "text-xs mt-2", children: "The dashboard endpoint may not be available yet. Stats will auto-refresh every 30s." })] })] }));
    }
    if (!stats)
        return null;
    return (_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 mb-6", children: "Dashboard" }), _jsxs("div", { className: "grid grid-cols-3 gap-4 mb-6", children: [_jsx(StatCard, { label: "Today's Reservations", value: stats.reservations_today, icon: CalendarDays, color: "bg-blue-500", borderColor: "border-l-blue-500", trend: { value: 12, positive: true } }), _jsx(StatCard, { label: "Waitlist", value: stats.waitlist_length, suffix: "parties", icon: Users, color: "bg-amber-500", borderColor: "border-l-amber-500" }), _jsx(StatCard, { label: "Active Orders", value: stats.active_orders, icon: ShoppingBag, color: "bg-indigo-500", borderColor: "border-l-indigo-500", trend: { value: 8, positive: true } }), _jsx(StatCard, { label: "Today's Revenue", value: `₹${(stats.revenue_today / 100).toLocaleString()}`, icon: DollarSign, color: "bg-green-500", borderColor: "border-l-green-500", trend: { value: 5, positive: true } }), _jsx(StatCard, { label: "Waitlist Conversion", value: `${Math.round(stats.conversion_rate * 100)}%`, icon: Percent, color: "bg-purple-500", borderColor: "border-l-purple-500", trend: { value: 3, positive: false } }), _jsx(StatCard, { label: "Avg Wait Time", value: stats.avg_wait_min, suffix: "min", icon: Clock, color: "bg-rose-500", borderColor: "border-l-rose-500" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx(MiniBarChart, {}), _jsx(PeakHoursHeatmap, {})] })] }));
}
