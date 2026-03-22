import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useOrderStore } from "@/stores/orderStore";
import type { Order, OrderStatus, OrderType } from "@shared/types";
import { Clock, ShoppingBag, Truck, UtensilsCrossed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const KANBAN_COLUMNS: { status: OrderStatus; label: string }[] = [
	{ status: "placed", label: "Placed" },
	{ status: "accepted", label: "Accepted" },
	{ status: "preparing", label: "Preparing" },
	{ status: "ready", label: "Ready" },
];

const TYPE_ICONS: Record<OrderType, React.ComponentType<{ size?: number }>> = {
	dine_in: UtensilsCrossed,
	takeaway: ShoppingBag,
	delivery: Truck,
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
	const age = minutesSince(order.created_at) + tick * 0;

	return (
		<div
			className="bg-white rounded-lg border p-3 cursor-pointer hover:shadow-md transition-shadow"
			onClick={onSelect}
		>
			<div className="flex items-center justify-between mb-2">
				<div className="flex items-center gap-1.5">
					<Icon size={14} />
					<span className="text-xs font-medium uppercase text-gray-500">
						{order.type.replace("_", " ")}
					</span>
				</div>
				<span className="text-xs text-gray-400">#{order.id}</span>
			</div>
			<p className="text-sm font-medium mb-1">{order.customer_name}</p>
			<p className="text-xs text-gray-500 mb-2">
				{order.items.length} item{order.items.length !== 1 ? "s" : ""} &middot; ₹
				{(order.total / 100).toFixed(0)}
			</p>
			<div className="flex items-center gap-1 text-xs text-gray-400">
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
		<div className="fixed right-0 top-0 bottom-0 w-96 bg-white border-l shadow-xl z-40 overflow-auto p-6">
			<div className="flex justify-between items-start mb-4">
				<div>
					<h3 className="text-lg font-semibold">Order #{order.id}</h3>
					<p className="text-sm text-gray-500 capitalize">
						{order.type.replace("_", " ")} &middot; {order.status}
					</p>
				</div>
				<button
					type="button"
					onClick={onClose}
					className="text-gray-400 hover:text-gray-600 text-xl"
				>
					&times;
				</button>
			</div>

			<div className="space-y-2 text-sm mb-4">
				<p>
					<span className="text-gray-500">Customer:</span> {order.customer_name}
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

			<h4 className="font-medium mb-2">Items</h4>
			<div className="space-y-1.5 mb-4">
				{order.items.map((item) => (
					<div key={item.id} className="flex justify-between text-sm">
						<span>
							{item.qty}x Item #{item.menu_item_id}
							{item.variant_selected && (
								<span className="text-gray-400 ml-1">({item.variant_selected})</span>
							)}
						</span>
						<span>₹{(item.subtotal / 100).toFixed(0)}</span>
					</div>
				))}
				<div className="flex justify-between font-medium pt-2 border-t">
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
							className="w-full py-2 bg-[#e94560] text-white rounded-lg text-sm hover:bg-[#d63d56]"
						>
							{action.label}
						</button>
					))}
				</div>
			)}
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
						<div className="flex items-center gap-2 mb-3">
							<h3 className="text-sm font-semibold text-gray-700">{col.label}</h3>
							<span className="text-xs bg-gray-200 text-gray-600 rounded-full px-2 py-0.5">
								{col.orders.length}
							</span>
						</div>
						<div className="space-y-2">
							{col.orders.map((order) => (
								<OrderCard
									key={order.id}
									order={order}
									onSelect={() => setSelectedOrder(order)}
									tick={tick}
								/>
							))}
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
