"use client";

import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/lib/format";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

export function CartSummaryBar() {
	const { itemCount, total } = useCart();

	if (itemCount === 0) return null;

	return (
		<div className="fixed bottom-0 left-0 right-0 z-40 animate-slide-up">
			<div className="mx-auto max-w-6xl px-4 pb-4">
				<Link
					href="/checkout"
					className="flex items-center justify-between rounded-2xl bg-cta px-6 py-4 text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
				>
					<div className="flex items-center gap-3">
						<ShoppingBag size={20} />
						<span className="font-semibold">
							{itemCount} {itemCount === 1 ? "item" : "items"}
						</span>
					</div>
					<div className="flex items-center gap-2">
						<span className="text-lg font-bold">{formatPrice(total)}</span>
						<span className="text-sm opacity-80">View Cart →</span>
					</div>
				</Link>
			</div>
		</div>
	);
}
