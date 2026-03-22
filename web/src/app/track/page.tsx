"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Search } from "lucide-react";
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
			<Search size={48} className="mx-auto mb-4 text-charcoal/20" />
			<h1 className="mb-2 font-display text-2xl font-bold text-charcoal">
				Track Your Order
			</h1>
			<p className="mb-8 text-charcoal/60">
				Enter your order number to see its status
			</p>
			<form onSubmit={handleSubmit} className="space-y-4">
				<Input
					placeholder="Order number (e.g. 42)"
					value={orderId}
					onChange={(e) => setOrderId(e.target.value)}
					type="number"
				/>
				<Button type="submit" className="w-full" disabled={!orderId.trim()}>
					Track Order
				</Button>
			</form>
		</div>
	);
}
