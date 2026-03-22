export interface CartItem {
	menu_item_id: number;
	name: string;
	variant_selected: string | null;
	qty: number;
	unit_price: number;
}

const CART_KEY = "restaurant_cart";
const CART_EVENT = "cart-updated";

function getCart(): CartItem[] {
	if (typeof window === "undefined") return [];
	try {
		const data = localStorage.getItem(CART_KEY);
		return data ? (JSON.parse(data) as CartItem[]) : [];
	} catch {
		return [];
	}
}

function saveCart(items: CartItem[]): void {
	localStorage.setItem(CART_KEY, JSON.stringify(items));
	window.dispatchEvent(new CustomEvent(CART_EVENT));
}

function addItem(item: Omit<CartItem, "qty"> & { qty?: number }): void {
	const cart = getCart();
	const existing = cart.find(
		(c) =>
			c.menu_item_id === item.menu_item_id &&
			c.variant_selected === item.variant_selected,
	);

	if (existing) {
		existing.qty += item.qty ?? 1;
	} else {
		cart.push({ ...item, qty: item.qty ?? 1 });
	}

	saveCart(cart);
}

function removeItem(menuItemId: number, variant: string | null): void {
	const cart = getCart().filter(
		(c) => !(c.menu_item_id === menuItemId && c.variant_selected === variant),
	);
	saveCart(cart);
}

function updateQty(
	menuItemId: number,
	variant: string | null,
	qty: number,
): void {
	if (qty <= 0) {
		removeItem(menuItemId, variant);
		return;
	}

	const cart = getCart();
	const item = cart.find(
		(c) => c.menu_item_id === menuItemId && c.variant_selected === variant,
	);
	if (item) {
		item.qty = qty;
		saveCart(cart);
	}
}

function clearCart(): void {
	localStorage.removeItem(CART_KEY);
	window.dispatchEvent(new CustomEvent(CART_EVENT));
}

function getTotal(cart: CartItem[]): number {
	return cart.reduce((sum, item) => sum + item.unit_price * item.qty, 0);
}

function getItemCount(cart: CartItem[]): number {
	return cart.reduce((sum, item) => sum + item.qty, 0);
}

export const cartActions = {
	getCart,
	addItem,
	removeItem,
	updateQty,
	clearCart,
	getTotal,
	getItemCount,
};

export { CART_EVENT };
