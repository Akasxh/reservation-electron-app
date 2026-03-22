import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useOrderStore } from "@/stores/orderStore";
import type { Order, OrderStatus, OrderType } from "@shared/types";
import { Clock, GripVertical, ShoppingBag, Truck, UtensilsCrossed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const COLUMN_COLORS: Record<string, string> = {
	placed: "border-t-amber-500",
	accepted: "border-t-blue-500",
	preparing: "border-t-purple-500",
	ready: "border-t-green-500",
};

const KANBAN_COLUMNS: { status: OrderStatus; label: string }[] = [
	{ status: "placed", label: "Placed" },
	{ status: "accepted", label: "Accepted" },
	{ status: "preparing", label: "Preparing" },
	{ status: "ready", label: "Ready" },
];

const TYPE_ICONS: Record<OrderType, React.ComponentType<{ size?: number; className?: string }>> = {
	dine_in: UtensilsCrossed,
	takeaway: ShoppingBag,
	delivery: Truck,
};

const TYPE_COLORS: Record<OrderType, string> = {
	dine_in: "bg-blue-100 text-blue-700",
	takeaway: "bg-amber-100 text-amber-700",
	delivery: "bg-purple-100 text-purple-700",
};

const STATUS_ACTIONS: Partial<Record<OrderStatus, { label: string; next: OrderStatus }[]>> = {
	placed: [
		{ label: "Accept", next: "accepted" },
		{ label: "Reject", next: "rejected" },
	],
	accepted: [{ label: "Start Preparing", next: "preparing" }],
	preparing: [{ label: "Mark Ready", next: "ready" }],
};

type FilterType = "all" | OrderType;

function minutesSince(iso: string): number {
	return Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
}

function OrderCard({
	order,
	onSelect,
	tick,
}: { order: Order; onSelect: () => void; tick: number }) {
	const Icon = TYPE_ICONS[order.type];
	const typeColor = TYPE_COLORS[order.type];
	const age = minutesSince(order.created_at) + tick * 0;
	const isUrgent = age > 10;

	return (
		<div
			className="bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md hover:border-gray-300 transition-shadow group"
			onClick={onSelect}
		>
			<div className="flex items-center justify-between mb-2">
				<div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${typeColor}`}>
					<Icon size={11} />
					<span>{order.type.replace("_", " ")}</span>
				</div>
				<span className="text-xs text-gray-400 font-mono">#{order.id}</span>
			</div>
			<div className="flex items-start gap-2 mb-2">
				<GripVertical size={14} className="text-gray-300 mt-0.5 opacity-0 group-hover:opacity-100 flex-shrink-0" />
				<div className="flex-1 min-w-0">
					<p className="text-sm font-semibold text-gray-800 truncate">{order.customer_name}</p>
					<p className="text-xs text-gray-500">
						{order.items.length} item{order.items.length !== 1 ? "s" : ""} &middot; ₹
						{(order.total / 100).toFixed(0)}
					</p>
				</div>
			</div>
			<div className={`flex items-center gap-1 text-xs ${isUrgent ? "text-red-500 font-medium" : "text-gray-400"}`}>
				<Clock size={12} />
				<span>{age}m ago</span>
			</div>
		</div>
	);
}

function OrderDetailPanel({
	order,
	onClose,
	onRefresh,
}: {
	order: Order;
	onClose: () => void;
	onRefresh: () => void;
}) {
	const actions = STATUS_ACTIONS[order.status];
	const addToast = useToastStore((s) => s.addToast);
	const Icon = TYPE_ICONS[order.type];
	const typeColor = TYPE_COLORS[order.type];

	const handleAction = async (nextStatus: OrderStatus) => {
		try {
			if (nextStatus === "rejected" || nextStatus === "cancelled") {
				await api.orders.cancel(order.id);
			} else {
				await api.orders.updateStatus(order.id, nextStatus);
			}
			addToast(`Order #${order.id} → ${nextStatus}`, "success");
			onRefresh();
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Status update failed", "error");
		}
	};

	return (
		<div className="fixed right-0 top-0 bottom-0 w-96 bg-white border-l shadow-xl z-40 overflow-auto">
			{/* Header */}
			<div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-start">
				<div>
					<h3 className="text-lg font-semibold text-gray-900">Order #{order.id}</h3>
					<div className="flex items-center gap-2 mt-1">
						<span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${typeColor}`}>
							<Icon size={11} />
							{order.type.replace("_", " ")}
						</span>
						<span className="text-xs text-gray-400 capitalize">{order.status}</span>
					</div>
				</div>
				<button
					type="button"
					onClick={onClose}
					className="text-gray-400 hover:text-gray-600 text-xl leading-none"
				>
					&times;
				</button>
			</div>

			<div className="p-6">
				<div className="space-y-2 text-sm mb-6">
					<p>
						<span className="text-gray-500">Customer:</span>{" "}
						<span className="font-medium">{order.customer_name}</span>
					</p>
					<p>
						<span className="text-gray-500">Phone:</span> {order.phone}
					</p>
					{order.address && (
						<p>
							<span className="text-gray-500">Address:</span> {order.address}
						</p>
					)}
					{order.table_id && (
						<p>
							<span className="text-gray-500">Table:</span> #{order.table_id}
						</p>
					)}
				</div>

				<h4 className="font-semibold text-sm text-gray-700 mb-3">Items</h4>
				<div className="space-y-2 mb-6">
					{order.items.map((item) => (
						<div key={item.id} className="flex justify-between text-sm bg-gray-50 rounded-lg px-3 py-2">
							<span>
								<span className="font-medium">{item.qty}x</span> Item #{item.menu_item_id}
								{item.variant_selected && (
									<span className="text-gray-400 ml-1 text-xs">({item.variant_selected})</span>
								)}
							</span>
							<span className="font-medium">₹{(item.subtotal / 100).toFixed(0)}</span>
						</div>
					))}
					<div className="flex justify-between font-semibold pt-3 border-t text-sm">
						<span>Total</span>
						<span>₹{(order.total / 100).toFixed(0)}</span>
					</div>
				</div>

				{actions && actions.length > 0 && (
					<div className="space-y-2">
						{actions.map((action) => (
							<button
								key={action.next}
								type="button"
								onClick={() => handleAction(action.next)}
								className={`w-full py-2.5 text-white rounded-lg text-sm font-medium ${
									action.next === "rejected"
										? "bg-red-500 hover:bg-red-600"
										: "bg-accent hover:bg-accent-hover"
								}`}
							>
								{action.label}
							</button>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export function OrdersPage() {
	const { orders, fetch: fetchOrders } = useOrderStore();
	const [filter, setFilter] = useState<FilterType>("all");
	const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
	const [tick, setTick] = useState(0);

	useEffect(() => {
		fetchOrders();
	}, [fetchOrders]);

	useEffect(() => {
		const interval = setInterval(() => setTick((t) => t + 1), 60_000);
		return () => clearInterval(interval);
	}, []);

	const filteredOrders = useMemo(
		() => (filter === "all" ? orders : orders.filter((o) => o.type === filter)),
		[orders, filter],
	);

	const columns = useMemo(
		() =>
			KANBAN_COLUMNS.map((col) => ({
				...col,
				orders: filteredOrders.filter((o) => o.status === col.status),
			})),
		[filteredOrders],
	);

	const filterTabs: { value: FilterType; label: string }[] = [
		{ value: "all", label: "All" },
		{ value: "dine_in", label: "Dine-in" },
		{ value: "takeaway", label: "Takeaway" },
		{ value: "delivery", label: "Delivery" },
	];

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-900">Orders</h2>
				<div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
					{filterTabs.map((tab) => (
						<button
							key={tab.value}
							type="button"
							onClick={() => setFilter(tab.value)}
							className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
								filter === tab.value
									? "bg-white text-gray-900 shadow-sm"
									: "text-gray-500 hover:text-gray-700"
							}`}
						>
							{tab.label}
						</button>
					))}
				</div>
			</div>

			<div className="flex-1 flex gap-4 overflow-auto">
				{columns.map((col) => (
					<div key={col.status} className="flex-1 min-w-[240px]">
						{/* Column header with colored top border */}
						<div className={`bg-white rounded-t-lg border border-b-0 border-t-[3px] ${COLUMN_COLORS[col.status]} px-3 py-2.5 flex items-center justify-between`}>
							<h3 className="text-sm font-semibold text-gray-700">{col.label}</h3>
							<span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 font-medium">
								{col.orders.length}
							</span>
						</div>
						{/* Column body */}
						<div className="bg-gray-50/50 border border-t-0 rounded-b-lg p-2 space-y-2 min-h-[200px]">
							{col.orders.length === 0 ? (
								<div className="flex items-center justify-center h-[180px] border-2 border-dashed border-gray-200 rounded-lg">
									<span className="text-xs text-gray-400">No orders</span>
								</div>
							) : (
								col.orders.map((order) => (
									<OrderCard
										key={order.id}
										order={order}
										onSelect={() => setSelectedOrder(order)}
										tick={tick}
									/>
								))
							)}
						</div>
					</div>
				))}
			</div>

			{selectedOrder && (
				<OrderDetailPanel
					order={selectedOrder}
					onClose={() => setSelectedOrder(null)}
					onRefresh={() => {
						fetchOrders();
						setSelectedOrder(null);
					}}
				/>
			)}
		</div>
	);
}
