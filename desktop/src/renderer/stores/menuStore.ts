import { api } from "@/lib/api";
import type { MenuCategory, MenuItem } from "@shared/types";
import { create } from "zustand";

interface MenuState {
	categories: MenuCategory[];
	items: MenuItem[];
	selectedCategoryId: number | null;
	loading: boolean;
	error: string | null;
	fetchCategories: () => Promise<void>;
	fetchItems: (categoryId?: number) => Promise<void>;
	selectCategory: (id: number | null) => void;
}

export const useMenuStore = create<MenuState>((set, get) => ({
	categories: [],
	items: [],
	selectedCategoryId: null,
	loading: false,
	error: null,

	fetchCategories: async () => {
		set({ loading: true, error: null });
		try {
			const categories = await api.menu.categories();
			set({ categories, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	fetchItems: async (categoryId?: number) => {
		set({ loading: true, error: null });
		try {
			const items = await api.menu.items(categoryId);
			set({ items, loading: false });
		} catch (err) {
			set({ error: (err as Error).message, loading: false });
		}
	},

	selectCategory: (id) => {
		set({ selectedCategoryId: id });
		get().fetchItems(id ?? undefined);
	},
}));
