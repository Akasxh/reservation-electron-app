"use client";

import { formatPrice } from "@/lib/format";
import { Plus } from "lucide-react";
import type { MenuItem } from "../../../shared-types";

interface MenuItemCardProps {
	item: MenuItem;
	onQuickAdd: (item: MenuItem) => void;
	onOpenDetail: (item: MenuItem) => void;
}

const placeholderImages = [
	"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80&fit=crop",
	"https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80&fit=crop",
	"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80&fit=crop",
	"https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&q=80&fit=crop",
	"https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&q=80&fit=crop",
	"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80&fit=crop",
];

export function MenuItemCard({
	item,
	onQuickAdd,
	onOpenDetail,
}: MenuItemCardProps) {
	const imageUrl =
		item.image_url ||
		placeholderImages[item.id % placeholderImages.length];

	return (
		<div
			className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm hover-lift animate-scale-in"
			onClick={() => onOpenDetail(item)}
			onKeyDown={(e) => {
				if (e.key === "Enter") onOpenDetail(item);
			}}
			role="button"
			tabIndex={0}
		>
			{/* Image */}
			<div className="relative aspect-[4/3] overflow-hidden">
				<img
					src={imageUrl}
					alt={item.name}
					className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
				/>
				{/* Gradient overlay */}
				<div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

				{/* Quick add button */}
				<button
					onClick={(e) => {
						e.stopPropagation();
						onQuickAdd(item);
					}}
					className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-cta text-white shadow-lg shadow-cta/30 transition-all duration-300 hover:scale-110 active:scale-95 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
					aria-label={`Add ${item.name} to cart`}
				>
					<Plus size={18} />
				</button>

				{/* Variants badge */}
				{item.variants.length > 0 && (
					<span className="absolute top-3 left-3 rounded-full bg-charcoal/70 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
						{item.variants.length} variants
					</span>
				)}
			</div>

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
				</div>
			</div>
		</div>
	);
}
