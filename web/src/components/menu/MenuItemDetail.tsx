"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatPrice } from "@/lib/format";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import type { MenuItem } from "../../../shared-types";

interface MenuItemDetailProps {
	item: MenuItem | null;
	onClose: () => void;
	onAddToCart: (item: MenuItem, variant: string | null, qty: number) => void;
}

export function MenuItemDetail({
	item,
	onClose,
	onAddToCart,
}: MenuItemDetailProps) {
	const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
	const [qty, setQty] = useState(1);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset state when item changes
	useEffect(() => {
		setSelectedVariant(null);
		setQty(1);
	}, [item?.id]);

	if (!item) return null;

	const variantDelta =
		item.variants.find((v) => v.name === selectedVariant)?.price_delta ?? 0;
	const unitPrice = item.price + variantDelta;

	const handleAdd = () => {
		onAddToCart(item, selectedVariant, qty);
		onClose();
		setSelectedVariant(null);
		setQty(1);
	};

	return (
		<Modal isOpen={!!item} onClose={onClose} title={item.name}>
			{item.description && (
				<p className="text-charcoal/60 mb-4">{item.description}</p>
			)}

			{/* Variants */}
			{item.variants.length > 0 && (
				<div className="mb-4">
					<h4 className="text-sm font-medium text-charcoal/70 mb-2">
						Choose variant
					</h4>
					<div className="flex flex-wrap gap-2">
						{item.variants.map((v) => (
							<button
								key={v.name}
								onClick={() => setSelectedVariant(v.name)}
								className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
									selectedVariant === v.name
										? "bg-cta text-white"
										: "bg-cream text-charcoal hover:bg-cream-dark"
								}`}
							>
								{v.name}
								{v.price_delta !== 0 && (
									<span className="ml-1 opacity-70">
										{v.price_delta > 0 ? "+" : ""}
										{formatPrice(v.price_delta)}
									</span>
								)}
							</button>
						))}
					</div>
				</div>
			)}

			{/* Quantity */}
			<div className="mb-6">
				<h4 className="text-sm font-medium text-charcoal/70 mb-2">Quantity</h4>
				<div className="flex items-center gap-4">
					<button
						onClick={() => setQty((q) => Math.max(1, q - 1))}
						className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/20 hover:bg-charcoal/5"
						aria-label="Decrease quantity"
					>
						<Minus size={16} />
					</button>
					<span className="text-lg font-semibold w-8 text-center">{qty}</span>
					<button
						onClick={() => setQty((q) => q + 1)}
						className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/20 hover:bg-charcoal/5"
						aria-label="Increase quantity"
					>
						<Plus size={16} />
					</button>
				</div>
			</div>

			{/* Add to cart */}
			<Button onClick={handleAdd} className="w-full" size="lg">
				<ShoppingBag size={18} />
				Add to Cart — {formatPrice(unitPrice * qty)}
			</Button>
		</Modal>
	);
}
