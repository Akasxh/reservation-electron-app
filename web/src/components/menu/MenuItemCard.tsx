"use client";

import { formatPrice } from "@/lib/format";
import { Plus } from "lucide-react";
import type { MenuItem } from "../../../shared-types";

interface MenuItemCardProps {
	item: MenuItem;
	onQuickAdd: (item: MenuItem) => void;
	onOpenDetail: (item: MenuItem) => void;
}

const gradients = [
	"from-amber-100 to-orange-200",
	"from-rose-100 to-pink-200",
	"from-emerald-100 to-teal-200",
	"from-violet-100 to-purple-200",
	"from-sky-100 to-blue-200",
	"from-yellow-100 to-amber-200",
];

export function MenuItemCard({
	item,
	onQuickAdd,
	onOpenDetail,
}: MenuItemCardProps) {
	const gradient = gradients[item.id % gradients.length];

	return (
		<div
			className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-md"
			onClick={() => onOpenDetail(item)}
			onKeyDown={(e) => {
				if (e.key === "Enter") onOpenDetail(item);
			}}
			role="button"
			tabIndex={0}
		>
			{/* Image placeholder */}
			{item.image_url ? (
				<div className="h-40 overflow-hidden">
					<img
						src={item.image_url}
						alt={item.name}
						className="h-full w-full object-cover transition-transform group-hover:scale-105"
					/>
				</div>
			) : (
				<div
					className={`h-40 bg-gradient-to-br ${gradient} transition-transform group-hover:scale-105`}
				/>
			)}

			<div className="p-4">
				<h3 className="font-display font-semibold text-charcoal line-clamp-1">
					{item.name}
				</h3>
				{item.description && (
					<p className="mt-1 text-sm text-charcoal/60 line-clamp-2">
						{item.description}
					</p>
				)}
				<div className="mt-3 flex items-center justify-between">
					<span className="text-lg font-bold text-cta">
						{formatPrice(item.price)}
					</span>
					{item.variants.length > 0 && (
						<span className="text-xs text-charcoal/40">
							{item.variants.length} variants
						</span>
					)}
					<button
						onClick={(e) => {
							e.stopPropagation();
							onQuickAdd(item);
						}}
						className="flex h-9 w-9 items-center justify-center rounded-full bg-cta text-white shadow-sm transition-transform hover:scale-110 active:scale-95"
						aria-label={`Add ${item.name} to cart`}
					>
						<Plus size={18} />
					</button>
				</div>
			</div>
		</div>
	);
}
