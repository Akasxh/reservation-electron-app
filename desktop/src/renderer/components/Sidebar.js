import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { CalendarDays, ChevronLeft, ChevronRight, LayoutDashboard, Map as MapIcon, ShoppingBag, Users, UtensilsCrossed, } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, group: "main" },
    { to: "/floor-map", label: "Floor Map", icon: MapIcon, group: "main" },
    { to: "/reservations", label: "Reservations", icon: CalendarDays, group: "operations" },
    { to: "/waitlist", label: "Waitlist", icon: Users, group: "operations" },
    { to: "/orders", label: "Orders", icon: ShoppingBag, group: "operations" },
    { to: "/menu", label: "Menu", icon: UtensilsCrossed, group: "operations" },
];
export function Sidebar({ orderBadge }) {
    const [collapsed, setCollapsed] = useState(false);
    const mainItems = navItems.filter((i) => i.group === "main");
    const opsItems = navItems.filter((i) => i.group === "operations");
    const renderItem = (item) => {
        const badge = item.to === "/orders" ? orderBadge : undefined;
        return (_jsx(NavLink, { to: item.to, end: item.to === "/", className: ({ isActive }) => `group relative flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg ${isActive
                ? "bg-white/10 text-white"
                : "text-gray-400 hover:bg-white/5 hover:text-gray-200"}`, children: ({ isActive }) => (_jsxs(_Fragment, { children: [isActive && (_jsx("span", { className: "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-accent rounded-r-full" })), _jsx(item.icon, { size: 20 }), !collapsed && (_jsx("span", { className: "flex-1 text-sm font-medium", children: item.label })), !collapsed && badge !== undefined && badge > 0 && (_jsx("span", { className: "bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center", children: badge })), collapsed && badge !== undefined && badge > 0 && (_jsx("span", { className: "absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center", children: badge > 9 ? "9+" : badge })), collapsed && (_jsx("span", { className: "absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 shadow-lg", children: item.label }))] })) }, item.to));
    };
    return (_jsxs("aside", { className: `flex flex-col bg-gradient-to-b from-[#1a1a2e] to-[#12121f] text-white transition-all duration-200 ${collapsed ? "w-16" : "w-60"}`, children: [_jsxs("div", { className: "flex items-center justify-between px-4 h-14 border-b border-white/10", children: [!collapsed && (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-7 h-7 rounded-lg bg-accent flex items-center justify-center", children: _jsx(UtensilsCrossed, { size: 14, className: "text-white" }) }), _jsxs("span", { className: "text-base font-bold tracking-tight text-white", children: ["Resto", _jsx("span", { className: "text-accent", children: "POS" })] })] })), collapsed && (_jsx("div", { className: "w-7 h-7 rounded-lg bg-accent flex items-center justify-center mx-auto", children: _jsx(UtensilsCrossed, { size: 14, className: "text-white" }) })), _jsx("button", { type: "button", onClick: () => setCollapsed(!collapsed), className: `p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white ${collapsed ? "hidden" : ""}`, children: collapsed ? _jsx(ChevronRight, { size: 16 }) : _jsx(ChevronLeft, { size: 16 }) })] }), _jsxs("nav", { className: "flex-1 py-3", children: [!collapsed && (_jsx("p", { className: "px-5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500", children: "Overview" })), _jsx("div", { className: "space-y-0.5", children: mainItems.map(renderItem) }), _jsx("div", { className: "mx-4 my-3 border-t border-white/10" }), !collapsed && (_jsx("p", { className: "px-5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500", children: "Operations" })), _jsx("div", { className: "space-y-0.5", children: opsItems.map(renderItem) })] }), collapsed && (_jsx("div", { className: "pb-3 flex justify-center", children: _jsx("button", { type: "button", onClick: () => setCollapsed(false), className: "p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white", children: _jsx(ChevronRight, { size: 16 }) }) }))] }));
}
