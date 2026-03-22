"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/hooks/useCart";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import {
	ArrowLeft,
	Check,
	CreditCard,
	Minus,
	Package,
	Plus,
	ShoppingBag,
	Trash2,
	Truck,
	UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OrderType } from "../../../shared-types";

const GST_RATE = 0.05;

const orderTypes: {
	type: OrderType;
	label: string;
	icon: typeof UtensilsCrossed;
}[] = [
	{ type: "dine_in", label: "Dine In", icon: UtensilsCrossed },
	{ type: "takeaway", label: "Takeaway", icon: Package },
	{ type: "delivery", label: "Delivery", icon: Truck },
];

const steps = [
	{ label: "Cart", icon: ShoppingBag },
	{ label: "Details", icon: CreditCard },
	{ label: "Confirm", icon: Check },
];

export default function CheckoutPage() {
	const router = useRouter();
	const { items, total, removeItem, updateQty, clearCart } = useCart();
	const { showToast } = useToast();

	const [orderType, setOrderType] = useState<OrderType>("takeaway");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [address, setAddress] = useState("");
	const [tableNumber, setTableNumber] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	if (items.length === 0) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
				<div className="animate-scale-in rounded-full bg-charcoal/5 p-6">
					<ShoppingBag size={48} className="text-charcoal/20" />
				</div>
				<h2 className="font-display text-xl font-bold text-charcoal animate-fade-in-up">
					Your cart is empty
				</h2>
				<p className="text-charcoal/60 animate-fade-in-up delay-100">
					Add some delicious items from our menu!
				</p>
				<Link href="/menu">
					<Button>Browse Menu</Button>
				</Link>
			</div>
		);
	}

	const gst = Math.round(total * GST_RATE);
	const grandTotal = total + gst;

	const validate = (): boolean => {
		const errs: Record<string, string> = {};
		if (!name.trim()) errs.name = "Name is required";
		if (!phone.trim() || !/^\d{10}$/.test(phone.trim()))
			errs.phone = "Valid 10-digit phone required";
		if (orderType === "delivery" && !address.trim())
			errs.address = "Delivery address is required";
		if (
			orderType === "dine_in" &&
			(!tableNumber.trim() || Number.isNaN(Number.parseInt(tableNumber, 10)))
		)
			errs.tableNumber = "Enter a valid table number";
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handlePlaceOrder = async () => {
		if (!validate()) return;

		setIsSubmitting(true);
		try {
			const order = await api.orders.create({
				type: orderType,
				customer_name: name.trim(),
				phone: phone.trim(),
				address: orderType === "delivery" ? address.trim() : undefined,
				table_id:
					orderType === "dine_in"
						? Number.parseInt(tableNumber, 10) || undefined
						: undefined,
				items: items.map((i) => ({
					menu_item_id: i.menu_item_id,
					variant_selected: i.variant_selected ?? undefined,
					qty: i.qty,
				})),
			});
			showToast("Order placed successfully!", "success");
			const trackingUrl = `/track/${order.id}`;
			clearCart();
			router.push(trackingUrl);
		} catch (err) {
			showToast(
				err instanceof Error ? err.message : "Failed to place order",
				"error",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="mx-auto max-w-3xl px-4 py-8">
			{/* Progress indicator */}
			<div className="mb-8 flex items-center justify-center gap-0">
				{steps.map((step, idx) => {
					const Icon = step.icon;
					const isActive = idx === 0;
					return (
						<div key={step.label} className="flex items-center">
							{idx > 0 && (
								<div
									className={`h-[2px] w-8 sm:w-16 ${idx <= 0 ? "bg-cta" : "bg-charcoal/15"}`}
								/>
							)}
							<div className="flex flex-col items-center gap-1">
								<div
									className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
										isActive
											? "bg-cta text-white shadow-lg shadow-cta/25"
											: "bg-charcoal/10 text-charcoal/40"
									}`}
								>
									<Icon size={18} />
								</div>
								<span
									className={`text-[10px] font-medium ${isActive ? "text-cta" : "text-charcoal/40"}`}
								>
									{step.label}
								</span>
							</div>
						</div>
					);
				})}
			</div>

			{/* Header */}
			<div className="mb-8 flex items-center gap-3">
				<Link
					href="/menu"
					className="rounded-full p-2 hover:bg-charcoal/5 transition-colors"
				>
					<ArrowLeft size={20} />
				</Link>
				<h1 className="font-display text-2xl font-bold text-charcoal">
					Checkout
				</h1>
			</div>

			{/* Cart items */}
			<section className="mb-8 animate-fade-in-up">
				<h2 className="mb-4 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
					Your Order
				</h2>
				<div className="space-y-3">
					{items.map((item) => (
						<div
							key={`${item.menu_item_id}-${item.variant_selected}`}
							className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md"
						>
							<div className="flex-1 min-w-0">
								<p className="font-medium text-charcoal truncate">
									{item.name}
								</p>
								{item.variant_selected && (
									<p className="text-xs text-charcoal/50">
										{item.variant_selected}
									</p>
								)}
								<p className="text-sm font-semibold text-cta mt-0.5">
									{formatPrice(item.unit_price * item.qty)}
								</p>
							</div>
							<div className="flex items-center gap-2">
								<button
									onClick={() =>
										updateQty(
											item.menu_item_id,
											item.variant_selected,
											item.qty - 1,
										)
									}
									className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal/20 hover:bg-charcoal/5 transition-colors"
									aria-label="Decrease"
								>
									<Minus size={14} />
								</button>
								<span className="w-6 text-center font-medium">{item.qty}</span>
								<button
									onClick={() =>
										updateQty(
											item.menu_item_id,
											item.variant_selected,
											item.qty + 1,
										)
									}
									className="flex h-8 w-8 items-center justify-center rounded-full border border-charcoal/20 hover:bg-charcoal/5 transition-colors"
									aria-label="Increase"
								>
									<Plus size={14} />
								</button>
							</div>
							<button
								onClick={() =>
									removeItem(item.menu_item_id, item.variant_selected)
								}
								className="text-charcoal/30 hover:text-error transition-colors"
								aria-label="Remove item"
							>
								<Trash2 size={16} />
							</button>
						</div>
					))}
				</div>
			</section>

			{/* Order type */}
			<section className="mb-8 animate-fade-in-up delay-100">
				<h2 className="mb-4 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
					Order Type
				</h2>
				<div className="grid grid-cols-3 gap-3">
					{orderTypes.map(({ type, label, icon: Icon }) => (
						<button
							key={type}
							onClick={() => setOrderType(type)}
							className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
								orderType === type
									? "border-cta bg-cta/5 text-cta shadow-lg shadow-cta/10"
									: "border-charcoal/10 text-charcoal/60 hover:border-charcoal/30 hover:shadow-md"
							}`}
						>
							<Icon size={24} />
							<span className="text-sm font-medium">{label}</span>
						</button>
					))}
				</div>
			</section>

			{/* Customer info */}
			<section className="mb-8 animate-fade-in-up delay-200">
				<h2 className="mb-4 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
					Your Details
				</h2>
				<div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
					<Input
						label="Name"
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Your name"
						error={errors.name}
					/>
					<Input
						label="Phone"
						type="tel"
						value={phone}
						onChange={(e) => setPhone(e.target.value)}
						placeholder="10-digit mobile number"
						error={errors.phone}
					/>
					{orderType === "delivery" && (
						<Input
							label="Delivery Address"
							value={address}
							onChange={(e) => setAddress(e.target.value)}
							placeholder="Full delivery address"
							error={errors.address}
						/>
					)}
					{orderType === "dine_in" && (
						<Input
							label="Table Number"
							value={tableNumber}
							onChange={(e) => setTableNumber(e.target.value)}
							placeholder="Your table number"
							error={errors.tableNumber}
						/>
					)}
				</div>
			</section>

			{/* Order summary */}
			<section className="mb-8 animate-fade-in-up delay-300">
				<div className="rounded-xl bg-white p-5 shadow-sm">
					<h2 className="mb-3 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						Bill Summary
					</h2>
					<div className="space-y-2 text-sm">
						<div className="flex justify-between">
							<span className="text-charcoal/70">Subtotal</span>
							<span>{formatPrice(total)}</span>
						</div>
						<div className="flex justify-between">
							<span className="text-charcoal/70">GST (5%)</span>
							<span>{formatPrice(gst)}</span>
						</div>
						<div className="border-t border-charcoal/10 pt-2 mt-2">
							<div className="flex justify-between text-base font-bold">
								<span>Total</span>
								<span className="text-cta">{formatPrice(grandTotal)}</span>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Place order */}
			<Button
				onClick={handlePlaceOrder}
				isLoading={isSubmitting}
				className="w-full shadow-lg shadow-cta/25"
				size="lg"
			>
				Pay at Counter \u2014 {formatPrice(grandTotal)}
			</Button>
		</div>
	);
}
