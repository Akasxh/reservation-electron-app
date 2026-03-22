"use client";

import { api } from "@/lib/api";
import { useCallback, useEffect, useState } from "react";
import type { MenuCategory, MenuItem } from "../../shared-types";

interface UseMenuResult {
	categories: MenuCategory[];
	items: MenuItem[];
	isLoading: boolean;
	error: string | null;
	refetch: () => void;
}

export function useMenu(): UseMenuResult {
	const [categories, setCategories] = useState<MenuCategory[]>([]);
	const [items, setItems] = useState<MenuItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchMenu = useCallback(async () => {
		setIsLoading(true);
		setError(null);
		try {
			const data = await api.menu.getFull();
			setCategories(data.categories.filter((c) => c.is_active));
			setItems(data.items.filter((i) => i.is_available));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load menu");
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchMenu();
	}, [fetchMenu]);

	return { categories, items, isLoading, error, refetch: fetchMenu };
}
