import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useOrderStore } from "@/stores/orderStore";
import { Clock, GripVertical, ShoppingBag, Truck, UtensilsCrossed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
const COLUMN_COLORS = {
    placed: "border-t-amber-500",
    accepted: "border-t-blue-500",
    preparing: "border-t-purple-500",
    ready: "border-t-green-500",
};
const KANBAN_COLUMNS = [
    { status: "placed", label: "Placed" },
    { status: "accepted", label: "Accepted" },
    { status: "preparing", label: "Preparing" },
    { status: "ready", label: "Ready" },
];
const TYPE_ICONS = {
    dine_in: UtensilsCrossed,
    takeaway: ShoppingBag,
    delivery: Truck,
};
const TYPE_COLORS = {
    dine_in: "bg-blue-100 text-blue-700",
    takeaway: "bg-amber-100 text-amber-700",
    delivery: "bg-purple-100 text-purple-700",
};
const STATUS_ACTIONS = {
    placed: [
        { label: "Accept", next: "accepted" },
        { label: "Reject", next: "rejected" },
    ],
    accepted: [{ label: "Start Preparing", next: "preparing" }],
    preparing: [{ label: "Mark Ready", next: "ready" }],
};
function minutesSince(iso) {
    return Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
}
function OrderCard({ order, onSelect, tick, }) {
    const Icon = TYPE_ICONS[order.type];
    const typeColor = TYPE_COLORS[order.type];
    const age = minutesSince(order.created_at) + tick * 0;
    const isUrgent = age > 10;
    return (_jsxs("div", { className: "bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md hover:border-gray-300 transition-shadow group", onClick: onSelect, children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("div", { className: `flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${typeColor}`, children: [_jsx(Icon, { size: 11 }), _jsx("span", { children: order.type.replace("_", " ") })] }), _jsxs("span", { className: "text-xs text-gray-400 font-mono", children: ["#", order.id] })] }), _jsxs("div", { className: "flex items-start gap-2 mb-2", children: [_jsx(GripVertical, { size: 14, className: "text-gray-300 mt-0.5 opacity-0 group-hover:opacity-100 flex-shrink-0" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-sm font-semibold text-gray-800 truncate", children: order.customer_name }), _jsxs("p", { className: "text-xs text-gray-500", children: [order.items.length, " item", order.items.length !== 1 ? "s" : "", " \u00B7 \u20B9", (order.total / 100).toFixed(0)] })] })] }), _jsxs("div", { className: `flex items-center gap-1 text-xs ${isUrgent ? "text-red-500 font-medium" : "text-gray-400"}`, children: [_jsx(Clock, { size: 12 }), _jsxs("span", { children: [age, "m ago"] })] })] }));
}
function OrderDetailPanel({ order, onClose, onRefresh, }) {
    const actions = STATUS_ACTIONS[order.status];
    const addToast = useToastStore((s) => s.addToast);
    const Icon = TYPE_ICONS[order.type];
    const typeColor = TYPE_COLORS[order.type];
    const handleAction = async (nextStatus) => {
        try {
            if (nextStatus === "rejected" || nextStatus === "cancelled") {
                await api.orders.cancel(order.id);
            }
            else {
                await api.orders.updateStatus(order.id, nextStatus);
            }
            addToast(`Order #${order.id} → ${nextStatus}`, "success");
            onRefresh();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Status update failed", "error");
        }
    };
    return (_jsxs("div", { className: "fixed right-0 top-0 bottom-0 w-96 bg-white border-l shadow-xl z-40 overflow-auto", children: [_jsxs("div", { className: "sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-start", children: [_jsxs("div", { children: [_jsxs("h3", { className: "text-lg font-semibold text-gray-900", children: ["Order #", order.id] }), _jsxs("div", { className: "flex items-center gap-2 mt-1", children: [_jsxs("span", { className: `flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${typeColor}`, children: [_jsx(Icon, { size: 11 }), order.type.replace("_", " ")] }), _jsx("span", { className: "text-xs text-gray-400 capitalize", children: order.status })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "text-gray-400 hover:text-gray-600 text-xl leading-none", children: "\u00D7" })] }), _jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "space-y-2 text-sm mb-6", children: [_jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Customer:" }), " ", _jsx("span", { className: "font-medium", children: order.customer_name })] }), _jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Phone:" }), " ", order.phone] }), order.address && (_jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Address:" }), " ", order.address] })), order.table_id && (_jsxs("p", { children: [_jsx("span", { className: "text-gray-500", children: "Table:" }), " #", order.table_id] }))] }), _jsx("h4", { className: "font-semibold text-sm text-gray-700 mb-3", children: "Items" }), _jsxs("div", { className: "space-y-2 mb-6", children: [order.items.map((item) => (_jsxs("div", { className: "flex justify-between text-sm bg-gray-50 rounded-lg px-3 py-2", children: [_jsxs("span", { children: [_jsxs("span", { className: "font-medium", children: [item.qty, "x"] }), " Item #", item.menu_item_id, item.variant_selected && (_jsxs("span", { className: "text-gray-400 ml-1 text-xs", children: ["(", item.variant_selected, ")"] }))] }), _jsxs("span", { className: "font-medium", children: ["\u20B9", (item.subtotal / 100).toFixed(0)] })] }, item.id))), _jsxs("div", { className: "flex justify-between font-semibold pt-3 border-t text-sm", children: [_jsx("span", { children: "Total" }), _jsxs("span", { children: ["\u20B9", (order.total / 100).toFixed(0)] })] })] }), actions && actions.length > 0 && (_jsx("div", { className: "space-y-2", children: actions.map((action) => (_jsx("button", { type: "button", onClick: () => handleAction(action.next), className: `w-full py-2.5 text-white rounded-lg text-sm font-medium ${action.next === "rejected"
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-accent hover:bg-accent-hover"}`, children: action.label }, action.next))) }))] })] }));
}
export function OrdersPage() {
    const { orders, fetch: fetchOrders } = useOrderStore();
    const [filter, setFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [tick, setTick] = useState(0);
    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);
    useEffect(() => {
        const interval = setInterval(() => setTick((t) => t + 1), 60_000);
        return () => clearInterval(interval);
    }, []);
    const filteredOrders = useMemo(() => (filter === "all" ? orders : orders.filter((o) => o.type === filter)), [orders, filter]);
    const columns = useMemo(() => KANBAN_COLUMNS.map((col) => ({
        ...col,
        orders: filteredOrders.filter((o) => o.status === col.status),
    })), [filteredOrders]);
    const filterTabs = [
        { value: "all", label: "All" },
        { value: "dine_in", label: "Dine-in" },
        { value: "takeaway", label: "Takeaway" },
        { value: "delivery", label: "Delivery" },
    ];
    return (_jsxs("div", { className: "h-full flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Orders" }), _jsx("div", { className: "flex gap-1 bg-gray-100 rounded-lg p-0.5", children: filterTabs.map((tab) => (_jsx("button", { type: "button", onClick: () => setFilter(tab.value), className: `px-3 py-1.5 text-sm rounded-md transition-colors ${filter === tab.value
                                ? "bg-white text-gray-900 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"}`, children: tab.label }, tab.value))) })] }), _jsx("div", { className: "flex-1 flex gap-4 overflow-auto", children: columns.map((col) => (_jsxs("div", { className: "flex-1 min-w-[240px]", children: [_jsxs("div", { className: `bg-white rounded-t-lg border border-b-0 border-t-[3px] ${COLUMN_COLORS[col.status]} px-3 py-2.5 flex items-center justify-between`, children: [_jsx("h3", { className: "text-sm font-semibold text-gray-700", children: col.label }), _jsx("span", { className: "text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 font-medium", children: col.orders.length })] }), _jsx("div", { className: "bg-gray-50/50 border border-t-0 rounded-b-lg p-2 space-y-2 min-h-[200px]", children: col.orders.length === 0 ? (_jsx("div", { className: "flex items-center justify-center h-[180px] border-2 border-dashed border-gray-200 rounded-lg", children: _jsx("span", { className: "text-xs text-gray-400", children: "No orders" }) })) : (col.orders.map((order) => (_jsx(OrderCard, { order: order, onSelect: () => setSelectedOrder(order), tick: tick }, order.id)))) })] }, col.status))) }), selectedOrder && (_jsx(OrderDetailPanel, { order: selectedOrder, onClose: () => setSelectedOrder(null), onRefresh: () => {
                    fetchOrders();
                    setSelectedOrder(null);
                } }))] }));
}
