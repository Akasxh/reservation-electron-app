import { api } from "@/lib/api";
import { create } from "zustand";
export const useMenuStore = create((set, get) => ({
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
        }
        catch (err) {
            set({ error: err.message, loading: false });
        }
    },
    fetchItems: async (categoryId) => {
        set({ loading: true, error: null });
        try {
            const items = await api.menu.items(categoryId);
            set({ items, loading: false });
        }
        catch (err) {
            set({ error: err.message, loading: false });
        }
    },
    selectCategory: (id) => {
        set({ selectedCategoryId: id });
        get().fetchItems(id ?? undefined);
    },
}));
