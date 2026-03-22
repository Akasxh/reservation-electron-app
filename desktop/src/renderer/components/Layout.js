import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useOrderStore } from "@/stores/orderStore";
import { useSocketStore } from "@/stores/socketStore";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
export function Layout() {
    const connected = useSocketStore((s) => s.connected);
    const placedCount = useOrderStore((s) => s.orders.filter((o) => o.status === "placed").length);
    return (_jsxs("div", { className: "flex h-screen overflow-hidden", children: [_jsx(Sidebar, { orderBadge: placedCount }), _jsxs("div", { className: "flex flex-col flex-1 overflow-hidden", children: [_jsx(Header, { connected: connected }), _jsx("main", { className: "flex-1 overflow-auto bg-gray-50 p-6", children: _jsx(Outlet, {}) })] })] }));
}
