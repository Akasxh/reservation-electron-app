"use client";

import { CART_EVENT, type CartItem, cartActions } from "@/lib/cart";
import { useCallback, useEffect, useState } from "react";

interface UseCartResult {
	items: CartItem[];
	total: number;
	itemCount: number;
	addItem: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
	removeItem: (menuItemId: number, variant: string | null) => void;
	updateQty: (menuItemId: number, variant: string | null, qty: number) => void;
	clearCart: () => void;
}

export function useCart(): UseCartResult {
	const [items, setItems] = useState<CartItem[]>([]);

	const syncCart = useCallback(() => {
		setItems(cartActions.getCart());
	}, []);

	useEffect(() => {
		syncCart();

		const handler = () => syncCart();
		window.addEventListener(CART_EVENT, handler);
		window.addEventListener("storage", handler);
		return () => {
			window.removeEventListener(CART_EVENT, handler);
			window.removeEventListener("storage", handler);
		};
	}, [syncCart]);

	return {
		items,
		total: cartActions.getTotal(items),
		itemCount: cartActions.getItemCount(items),
		addItem: (item) => {
			cartActions.addItem(item);
			syncCart();
		},
		removeItem: (menuItemId, variant) => {
			cartActions.removeItem(menuItemId, variant);
			syncCart();
		},
		updateQty: (menuItemId, variant, qty) => {
			cartActions.updateQty(menuItemId, variant, qty);
			syncCart();
		},
		clearCart: () => {
			cartActions.clearCart();
			syncCart();
		},
	};
}
