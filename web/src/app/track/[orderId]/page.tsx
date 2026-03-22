"use client";

import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { useOrderTracking } from "@/hooks/useOrderTracking";
import { api } from "@/lib/api";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import {
	ArrowLeft,
	CheckCircle,
	ChefHat,
	Clock,
	Package,
	XCircle,
} from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import type { OrderStatus } from "../../../../shared-types";

const statusSteps: {
	status: OrderStatus;
	label: string;
	icon: typeof Clock;
}[] = [
	{ status: "placed", label: "Placed", icon: Clock },
	{ status: "accepted", label: "Accepted", icon: CheckCircle },
	{ status: "preparing", label: "Preparing", icon: ChefHat },
	{ status: "ready", label: "Ready", icon: Package },
];

const statusMessages: Partial<Record<OrderStatus, string>> = {
	placed: "Your order has been received!",
	accepted: "The kitchen is getting ready...",
	preparing: "Your food is being prepared",
	ready: "Your order is ready for pickup!",
	picked_up: "Your order has been picked up",
	delivered: "Enjoy your meal!",
	served: "Enjoy your meal!",
	cancelled: "Your order was cancelled. Please contact us.",
	rejected: "Sorry, your order could not be fulfilled.",
};

function getStepIndex(status: OrderStatus): number {
	const idx = statusSteps.findIndex((s) => s.status === status);
	return idx === -1 ? statusSteps.length : idx;
}

export default function TrackingPage({
	params,
}: {
	params: Promise<{ orderId: string }>;
}) {
	const { orderId } = use(params);
	const orderIdNum = Number(orderId);
	const { order, isLoading, error } = useOrderTracking(orderIdNum);
	const [itemNames, setItemNames] = useState<Record<number, string>>({});

	useEffect(() => {
		api.menu
			.getFull()
			.then((cats) => {
				const names: Record<number, string> = {};
				for (const cat of cats) {
					for (const item of cat.items) {
						names[item.id] = item.name;
					}
				}
				setItemNames(names);
			})
			.catch(() => {}); // non-critical
	}, []);

	if (isLoading) {
		return (
			<div className="flex min-h-[60vh] items-center justify-center">
				<Spinner size="lg" />
			</div>
		);
	}

	if (error || !order) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
				<XCircle size={48} className="text-charcoal/20" />
				<p className="text-charcoal/60">{error || "Order not found"}</p>
				<Link href="/menu" className="text-cta font-medium hover:underline">
					Back to Menu
				</Link>
			</div>
		);
	}

	const isCancelled =
		order.status === "cancelled" || order.status === "rejected";
	const isComplete = ["picked_up", "delivered", "served"].includes(
		order.status,
	);
	const currentStepIdx = getStepIndex(order.status);

	return (
		<div className="mx-auto max-w-2xl px-4 py-8">
			{/* Header */}
			<div className="mb-8 flex items-center gap-3 animate-fade-in-up">
				<Link
					href="/menu"
					className="rounded-full p-2 hover:bg-charcoal/5 transition-colors"
				>
					<ArrowLeft size={20} />
				</Link>
				<div>
					<h1 className="font-display text-2xl font-bold text-charcoal">
						Order #{order.id}
					</h1>
					<p className="text-sm text-charcoal/50">
						{formatDate(order.created_at)} at {formatTime(order.created_at)}
					</p>
				</div>
			</div>

			{/* Status message */}
			<div
				className={`mb-8 rounded-2xl p-6 text-center animate-scale-in ${
					isCancelled
						? "bg-error/10 text-error"
						: isComplete
							? "bg-success/10 text-success"
							: "bg-cta/10 text-cta"
				}`}
			>
				<p className="text-lg font-semibold">
					{statusMessages[order.status] ?? order.status}
				</p>
			</div>

			{/* Progress bar */}
			{!isCancelled && (
				<div className="mb-8 animate-fade-in-up delay-100">
					<div className="flex items-center justify-between">
						{statusSteps.map((step, idx) => {
							const isActive = idx <= currentStepIdx;
							const isCurrent = idx === currentStepIdx;
							const Icon = step.icon;

							return (
								<div
									key={step.status}
									className="flex flex-1 flex-col items-center"
								>
									<div className="relative flex w-full items-center">
										{idx > 0 && (
											<div
												className={`h-1 flex-1 rounded-full transition-all duration-500 ${
													isActive ? "bg-cta" : "bg-charcoal/10"
												}`}
											/>
										)}
										<div
											className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-500 ${
												isCurrent
													? "bg-cta text-white shadow-lg shadow-cta/30 scale-110 animate-pulse-glow"
													: isActive
														? "bg-cta text-white"
														: "bg-charcoal/10 text-charcoal/40"
											}`}
										>
											<Icon size={18} />
										</div>
										{idx < statusSteps.length - 1 && (
											<div
												className={`h-1 flex-1 rounded-full transition-all duration-500 ${
													idx < currentStepIdx ? "bg-cta" : "bg-charcoal/10"
												}`}
											/>
										)}
									</div>
									<span
										className={`mt-2 text-xs font-medium transition-colors ${
											isActive ? "text-cta" : "text-charcoal/40"
										}`}
									>
										{step.label}
									</span>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Order details */}
			<div className="rounded-2xl bg-white p-5 shadow-sm animate-fade-in-up delay-200">
				<div className="mb-4 flex items-center justify-between">
					<h2 className="text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						Order Details
					</h2>
					<Badge
						variant={
							order.type === "dine_in"
								? "default"
								: order.type === "delivery"
									? "cta"
									: "warning"
						}
					>
						{order.type.replace("_", " ")}
					</Badge>
				</div>

				<div className="space-y-3">
					{order.items.map((item) => (
						<div
							key={item.id}
							className="flex items-center justify-between text-sm"
						>
							<div>
								<span className="font-medium">{item.qty}\u00D7</span>{" "}
								<span className="text-charcoal/80">
									{itemNames[item.menu_item_id] ?? `Item #${item.menu_item_id}`}
								</span>
								{item.variant_selected && (
									<span className="text-charcoal/50">
										{" "}
										({item.variant_selected})
									</span>
								)}
							</div>
							<span className="font-medium">{formatPrice(item.subtotal)}</span>
						</div>
					))}
				</div>

				<div className="mt-4 border-t border-charcoal/10 pt-3">
					<div className="flex justify-between font-bold text-lg">
						<span>Total</span>
						<span className="text-cta">{formatPrice(order.total)}</span>
					</div>
				</div>
			</div>
		</div>
	);
}
