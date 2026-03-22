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

	const addItem = useCallback(
		(item: Omit<CartItem, "qty"> & { qty?: number }) => {
			cartActions.addItem(item);
			syncCart();
		},
		[syncCart],
	);

	const removeItem = useCallback(
		(menuItemId: number, variant: string | null) => {
			cartActions.removeItem(menuItemId, variant);
			syncCart();
		},
		[syncCart],
	);

	const updateQty = useCallback(
		(menuItemId: number, variant: string | null, qty: number) => {
			cartActions.updateQty(menuItemId, variant, qty);
			syncCart();
		},
		[syncCart],
	);

	const clearCart = useCallback(() => {
		cartActions.clearCart();
		syncCart();
	}, [syncCart]);

	return {
		items,
		total: cartActions.getTotal(items),
		itemCount: cartActions.getItemCount(items),
		addItem,
		removeItem,
		updateQty,
		clearCart,
	};
}
