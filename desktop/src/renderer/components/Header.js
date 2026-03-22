import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
const PAGE_NAMES = {
    "/": "Dashboard",
    "/floor-map": "Floor Map",
    "/reservations": "Reservations",
    "/waitlist": "Waitlist",
    "/orders": "Orders",
    "/menu": "Menu",
};
export function Header({ connected }) {
    const location = useLocation();
    const pageName = PAGE_NAMES[location.pathname] ?? "Page";
    const [time, setTime] = useState(() => new Date());
    useEffect(() => {
        const interval = setInterval(() => setTime(new Date()), 60_000);
        return () => clearInterval(interval);
    }, []);
    const formattedTime = time.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
    const formattedDate = time.toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
    });
    return (_jsxs("header", { className: "flex items-center justify-between h-14 px-6 border-b border-gray-200 bg-white shadow-sm", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm", children: [_jsx("span", { className: "text-gray-400", children: "RestoPOS" }), _jsx("span", { className: "text-gray-300", children: "/" }), _jsx("span", { className: "font-medium text-gray-800", children: pageName })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "text-right text-xs leading-tight", children: [_jsx("p", { className: "font-medium text-gray-700", children: formattedTime }), _jsx("p", { className: "text-gray-400", children: formattedDate })] }), _jsx("div", { className: "w-px h-6 bg-gray-200" }), _jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-500", children: [_jsx("span", { className: `w-2 h-2 rounded-full ${connected
                                    ? "bg-green-500 animate-pulse-dot"
                                    : "bg-red-500"}` }), _jsx("span", { className: connected ? "text-green-600" : "text-red-500", children: connected ? "Live" : "Offline" })] })] })] }));
}
