"use client";

import { CartSummaryBar } from "@/components/menu/CartSummaryBar";
import { CategoryNav } from "@/components/menu/CategoryNav";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { MenuItemDetail } from "@/components/menu/MenuItemDetail";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/hooks/useCart";
import { useMenu } from "@/hooks/useMenu";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { MenuItem } from "../../../shared-types";

export default function MenuPage() {
	const { categories, items, isLoading, error } = useMenu();
	const { addItem } = useCart();
	const { showToast } = useToast();
	const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [detailItem, setDetailItem] = useState<MenuItem | null>(null);

	const filteredItems = useMemo(() => {
		let result = items;
		if (activeCategoryId !== null) {
			result = result.filter((i) => i.category_id === activeCategoryId);
		}
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			result = result.filter(
				(i) =>
					i.name.toLowerCase().includes(q) ||
					i.description?.toLowerCase().includes(q),
			);
		}
		return result;
	}, [items, activeCategoryId, searchQuery]);

	const handleQuickAdd = (item: MenuItem) => {
		addItem({
			menu_item_id: item.id,
			name: item.name,
			variant_selected: null,
			unit_price: item.price,
		});
		showToast(`${item.name} added to cart`, "success");
	};

	const handleAddFromDetail = (
		item: MenuItem,
		variant: string | null,
		qty: number,
	) => {
		const variantDelta =
			item.variants.find((v) => v.name === variant)?.price_delta ?? 0;
		addItem({
			menu_item_id: item.id,
			name: item.name,
			variant_selected: variant,
			unit_price: item.price + variantDelta,
			qty,
		});
		showToast(`${item.name} added to cart`, "success");
	};

	if (isLoading) {
		return (
			<div className="flex min-h-[60vh] items-center justify-center">
				<Spinner size="lg" />
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
				<p className="text-charcoal/60">
					Failed to load menu. Please try again.
				</p>
				<button
					onClick={() => window.location.reload()}
					className="text-cta font-medium hover:underline"
				>
					Retry
				</button>
			</div>
		);
	}

	return (
		<div className="pb-24">
			{/* Hero Banner */}
			<section className="relative h-48 sm:h-64 overflow-hidden">
				<img
					src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=80&fit=crop"
					alt="Our menu"
					className="absolute inset-0 h-full w-full object-cover"
				/>
				<div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 to-charcoal/50" />
				<div className="relative flex h-full flex-col items-center justify-center text-center">
					<h1 className="animate-fade-in-up font-display text-4xl font-extrabold text-white sm:text-5xl">
						Our Menu
					</h1>
					<p className="animate-fade-in-up delay-100 mt-2 text-white/70">
						Handcrafted dishes for every palate
					</p>
				</div>
			</section>

			{/* Search */}
			<div className="mx-auto max-w-6xl px-4 pt-6">
				<div className="relative">
					<Search
						size={18}
						className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40"
					/>
					<input
						type="text"
						placeholder="Search dishes..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full rounded-xl border border-charcoal/15 bg-white py-3 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-charcoal/40 focus:border-cta focus:ring-2 focus:ring-cta/20 focus:shadow-lg focus:shadow-cta/5"
					/>
				</div>
			</div>

			{/* Category nav */}
			<CategoryNav
				categories={categories}
				activeId={activeCategoryId}
				onSelect={setActiveCategoryId}
			/>

			{/* Items grid */}
			<div className="mx-auto max-w-6xl px-4 py-6">
				{filteredItems.length === 0 ? (
					<div className="py-20 text-center text-charcoal/50">
						No dishes found. Try a different search or category.
					</div>
				) : (
					<div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{filteredItems.map((item) => (
							<MenuItemCard
								key={item.id}
								item={item}
								onQuickAdd={handleQuickAdd}
								onOpenDetail={setDetailItem}
							/>
						))}
					</div>
				)}
			</div>

			{/* Detail modal */}
			<MenuItemDetail
				item={detailItem}
				onClose={() => setDetailItem(null)}
				onAddToCart={handleAddFromDetail}
			/>

			{/* Cart bar */}
			<CartSummaryBar />
		</div>
	);
}
