import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useMenuStore } from "@/stores/menuStore";
import type { MenuCategory, MenuItem, MenuItemVariant } from "@shared/types";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

function VariantEditor({
	variants,
	onChange,
}: {
	variants: MenuItemVariant[];
	onChange: (v: MenuItemVariant[]) => void;
}) {
	const addVariant = () => {
		onChange([...variants, { name: "", price_delta: 0 }]);
	};

	const removeVariant = (idx: number) => {
		onChange(variants.filter((_, i) => i !== idx));
	};

	const updateVariant = (idx: number, field: keyof MenuItemVariant, value: string | number) => {
		const updated = [...variants];
		updated[idx] = { ...updated[idx], [field]: value };
		onChange(updated);
	};

	return (
		<div>
			<div className="flex items-center justify-between mb-1">
				<label className="text-xs text-gray-500">Variants</label>
				<button
					type="button"
					onClick={addVariant}
					className="text-xs text-[#e94560] hover:underline"
				>
					+ Add variant
				</button>
			</div>
			<div className="space-y-1.5">
				{variants.map((v, i) => (
					<div key={i} className="flex gap-2 items-center">
						<input
							value={v.name}
							onChange={(e) => updateVariant(i, "name", e.target.value)}
							placeholder="Name"
							className="flex-1 border rounded px-2 py-1 text-sm"
						/>
						<input
							type="number"
							value={v.price_delta}
							onChange={(e) => updateVariant(i, "price_delta", Number(e.target.value))}
							placeholder="+-Price"
							className="w-20 border rounded px-2 py-1 text-sm"
						/>
						<button
							type="button"
							onClick={() => removeVariant(i)}
							className="text-red-400 hover:text-red-600"
						>
							<X size={14} />
						</button>
					</div>
				))}
			</div>
		</div>
	);
}

function MenuItemEditor({
	item,
	categories,
	onClose,
	onSave,
}: {
	item: Partial<MenuItem> | null;
	categories: MenuCategory[];
	onClose: () => void;
	onSave: () => void;
}) {
	const addToast = useToastStore((s) => s.addToast);
	const [form, setForm] = useState({
		name: item?.name ?? "",
		description: item?.description ?? "",
		price: item?.price ?? 0,
		category_id: item?.category_id ?? categories[0]?.id ?? 0,
		image_url: item?.image_url ?? "",
		is_available: item?.is_available ?? true,
		variants: item?.variants ?? [],
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			if (item?.id) {
				await api.menu.updateItem(item.id, form);
			} else {
				await api.menu.createItem(form as Omit<MenuItem, "id">);
			}
			addToast(item?.id ? "Item updated" : "Item created", "success");
			onSave();
			onClose();
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to save item", "error");
		}
	};

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
			<form
				onSubmit={handleSubmit}
				className="bg-white rounded-xl p-6 w-[420px] shadow-xl space-y-3 max-h-[80vh] overflow-auto"
			>
				<div className="flex justify-between items-center">
					<h3 className="text-lg font-semibold">{item?.id ? "Edit Item" : "New Item"}</h3>
					<button type="button" onClick={onClose}>
						<X size={18} className="text-gray-400" />
					</button>
				</div>
				<input
					value={form.name}
					onChange={(e) => setForm({ ...form, name: e.target.value })}
					placeholder="Item name"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					required
				/>
				<textarea
					value={form.description}
					onChange={(e) => setForm({ ...form, description: e.target.value })}
					placeholder="Description"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					rows={2}
				/>
				<div className="grid grid-cols-2 gap-3">
					<div>
						<label className="text-xs text-gray-500">Price (paise)</label>
						<input
							type="number"
							min={0}
							value={form.price}
							onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
							className="w-full border rounded-lg px-3 py-2 text-sm"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">Category</label>
						<select
							value={form.category_id}
							onChange={(e) =>
								setForm({
									...form,
									category_id: Number(e.target.value),
								})
							}
							className="w-full border rounded-lg px-3 py-2 text-sm"
						>
							{categories.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</select>
					</div>
				</div>
				<input
					value={form.image_url}
					onChange={(e) => setForm({ ...form, image_url: e.target.value })}
					placeholder="Image URL"
					className="w-full border rounded-lg px-3 py-2 text-sm"
				/>
				<label className="flex items-center gap-2 text-sm">
					<input
						type="checkbox"
						checked={form.is_available}
						onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
					/>
					Available
				</label>
				<VariantEditor
					variants={form.variants}
					onChange={(variants) => setForm({ ...form, variants })}
				/>
				<button
					type="submit"
					className="w-full py-2 bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56] text-sm font-medium"
				>
					{item?.id ? "Update" : "Create"}
				</button>
			</form>
		</div>
	);
}

function MenuItemCard({
	item,
	onEdit,
	onDelete,
	onToggle,
}: {
	item: MenuItem;
	onEdit: () => void;
	onDelete: () => void;
	onToggle: () => void;
}) {
	return (
		<div className="bg-white rounded-xl border p-4">
			<div className="flex justify-between items-start mb-2">
				<div className="flex-1">
					<h4 className="font-medium">{item.name}</h4>
					{item.description && (
						<p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{item.description}</p>
					)}
				</div>
				<div className="flex gap-1 ml-2">
					<button
						type="button"
						onClick={onEdit}
						className="p-1.5 text-gray-400 hover:text-gray-600"
					>
						<Pencil size={14} />
					</button>
					<button
						type="button"
						onClick={onDelete}
						className="p-1.5 text-gray-400 hover:text-red-500"
					>
						<Trash2 size={14} />
					</button>
				</div>
			</div>
			<div className="flex items-center justify-between">
				<span className="font-semibold text-sm">₹{(item.price / 100).toFixed(0)}</span>
				<button
					type="button"
					onClick={onToggle}
					className={`text-xs px-2 py-1 rounded ${
						item.is_available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
					}`}
				>
					{item.is_available ? "Available" : "Unavailable"}
				</button>
			</div>
			{item.variants.length > 0 && (
				<div className="mt-2 flex gap-1 flex-wrap">
					{item.variants.map((v) => (
						<span key={v.name} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
							{v.name} {v.price_delta >= 0 ? "+" : ""}
							{v.price_delta}
						</span>
					))}
				</div>
			)}
		</div>
	);
}

export function MenuPage() {
	const { categories, items, selectedCategoryId, fetchCategories, fetchItems, selectCategory } =
		useMenuStore();
	const addToast = useToastStore((s) => s.addToast);
	const [editItem, setEditItem] = useState<Partial<MenuItem> | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const [search, setSearch] = useState("");

	useEffect(() => {
		fetchCategories();
		fetchItems();
	}, [fetchCategories, fetchItems]);

	const filteredItems = search
		? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
		: items;

	const handleDelete = async (id: number) => {
		try {
			await api.menu.deleteItem(id);
			await fetchItems(selectedCategoryId ?? undefined);
			addToast("Item deleted", "success");
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to delete", "error");
		}
	};

	const handleToggle = async (item: MenuItem) => {
		try {
			await api.menu.updateItem(item.id, {
				is_available: !item.is_available,
			});
			await fetchItems(selectedCategoryId ?? undefined);
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to toggle", "error");
		}
	};

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-900">Menu</h2>
				<button
					type="button"
					onClick={() => {
						setEditItem(null);
						setEditorOpen(true);
					}}
					className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56]"
				>
					<Plus size={16} /> Add Item
				</button>
			</div>

			<div className="flex gap-1 mb-4 overflow-x-auto pb-1">
				<button
					type="button"
					onClick={() => selectCategory(null)}
					className={`px-3 py-1.5 text-sm rounded-lg whitespace-nowrap ${
						selectedCategoryId === null
							? "bg-[#1a1a2e] text-white"
							: "bg-gray-100 text-gray-600 hover:bg-gray-200"
					}`}
				>
					All
				</button>
				{categories.map((c) => (
					<button
						key={c.id}
						type="button"
						onClick={() => selectCategory(c.id)}
						className={`px-3 py-1.5 text-sm rounded-lg whitespace-nowrap ${
							selectedCategoryId === c.id
								? "bg-[#1a1a2e] text-white"
								: "bg-gray-100 text-gray-600 hover:bg-gray-200"
						}`}
					>
						{c.name}
					</button>
				))}
			</div>

			<input
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				placeholder="Search items..."
				className="border rounded-lg px-3 py-2 text-sm mb-4 w-64"
			/>

			<div className="flex-1 overflow-auto">
				<div className="grid grid-cols-3 gap-3">
					{filteredItems.map((item) => (
						<MenuItemCard
							key={item.id}
							item={item}
							onEdit={() => {
								setEditItem(item);
								setEditorOpen(true);
							}}
							onDelete={() => handleDelete(item.id)}
							onToggle={() => handleToggle(item)}
						/>
					))}
				</div>
				{filteredItems.length === 0 && (
					<div className="text-center py-12 text-gray-400">
						<p>No menu items found</p>
					</div>
				)}
			</div>

			{editorOpen && (
				<MenuItemEditor
					item={editItem}
					categories={categories}
					onClose={() => setEditorOpen(false)}
					onSave={() => fetchItems(selectedCategoryId ?? undefined)}
				/>
			)}
		</div>
	);
}
