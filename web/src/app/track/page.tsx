"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Package, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrackLookupPage() {
	const router = useRouter();
	const [orderId, setOrderId] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const id = orderId.trim();
		if (id) {
			router.push(`/track/${id}`);
		}
	};

	return (
		<div className="mx-auto max-w-md px-4 py-16 text-center">
			<div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-cta/10 animate-scale-in">
				<Package size={36} className="text-cta" />
			</div>
			<h1 className="mb-2 font-display text-2xl font-bold text-charcoal animate-fade-in-up">
				Track Your Order
			</h1>
			<p className="mb-8 text-charcoal/60 animate-fade-in-up delay-100">
				Enter your order number to see its status
			</p>
			<form onSubmit={handleSubmit} className="space-y-4 animate-fade-in-up delay-200">
				<div className="relative">
					<Search
						size={18}
						className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40"
					/>
					<input
						type="number"
						placeholder="Order number (e.g. 42)"
						value={orderId}
						onChange={(e) => setOrderId(e.target.value)}
						className="w-full rounded-xl border border-charcoal/15 bg-white py-3 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-charcoal/40 focus:border-cta focus:ring-2 focus:ring-cta/20 focus:shadow-lg focus:shadow-cta/5"
					/>
				</div>
				<Button type="submit" className="w-full shadow-lg shadow-cta/25" disabled={!orderId.trim()}>
					Track Order
				</Button>
			</form>
		</div>
	);
}
