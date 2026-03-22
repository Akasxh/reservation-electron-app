import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useMenuStore } from "@/stores/menuStore";
import type { MenuCategory, MenuItem, MenuItemVariant } from "@shared/types";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

const FOOD_IMAGES = [
	"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80&fit=crop",
	"https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300&q=80&fit=crop",
	"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&q=80&fit=crop",
	"https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=300&q=80&fit=crop",
	"https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=300&q=80&fit=crop",
	"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=300&q=80&fit=crop",
];

function getPlaceholderImage(id: number): string {
	return FOOD_IMAGES[id % FOOD_IMAGES.length];
}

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
			<div className="flex items-center justify-between mb-2">
				<label className="text-xs text-gray-500 font-medium">Variants</label>
				<button
					type="button"
					onClick={addVariant}
					className="text-xs text-accent hover:text-accent-hover font-medium"
				>
					+ Add variant
				</button>
			</div>
			<div className="space-y-2">
				{variants.map((v, i) => (
					<div key={i} className="flex gap-2 items-center bg-gray-50 rounded-lg p-2">
						<input
							value={v.name}
							onChange={(e) => updateVariant(i, "name", e.target.value)}
							placeholder="Name"
							className="flex-1 border border-gray-200 rounded px-2 py-1.5 text-sm bg-white focus:ring-2 focus:ring-accent/30 focus:border-accent"
						/>
						<input
							type="number"
							value={v.price_delta}
							onChange={(e) => updateVariant(i, "price_delta", Number(e.target.value))}
							placeholder="+-Price"
							className="w-24 border border-gray-200 rounded px-2 py-1.5 text-sm bg-white focus:ring-2 focus:ring-accent/30 focus:border-accent"
						/>
						<button
							type="button"
							onClick={() => removeVariant(i)}
							className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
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
				className="bg-white rounded-xl shadow-xl w-[440px] max-h-[80vh] overflow-auto"
			>
				{/* Header */}
				<div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
					<h3 className="text-lg font-semibold text-gray-900">
						{item?.id ? "Edit Item" : "New Item"}
					</h3>
					<button type="button" onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
						<X size={18} className="text-gray-400" />
					</button>
				</div>

				<div className="p-6 space-y-4">
					<input
						value={form.name}
						onChange={(e) => setForm({ ...form, name: e.target.value })}
						placeholder="Item name"
						className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
						required
					/>
					<textarea
						value={form.description}
						onChange={(e) => setForm({ ...form, description: e.target.value })}
						placeholder="Description"
						className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
						rows={2}
					/>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="text-xs text-gray-500 font-medium">Price (paise)</label>
							<input
								type="number"
								min={0}
								value={form.price}
								onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
								className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent"
							/>
						</div>
						<div>
							<label className="text-xs text-gray-500 font-medium">Category</label>
							<select
								value={form.category_id}
								onChange={(e) =>
									setForm({
										...form,
										category_id: Number(e.target.value),
									})
								}
								className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent"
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
						className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
					/>

					{/* Availability toggle switch */}
					<div className="flex items-center justify-between">
						<span className="text-sm text-gray-700">Available</span>
						<button
							type="button"
							onClick={() => setForm({ ...form, is_available: !form.is_available })}
							className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
								form.is_available ? "bg-green-500" : "bg-gray-300"
							}`}
						>
							<span
								className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
									form.is_available ? "translate-x-6" : "translate-x-1"
								}`}
							/>
						</button>
					</div>

					<VariantEditor
						variants={form.variants}
						onChange={(variants) => setForm({ ...form, variants })}
					/>

					<button
						type="submit"
						className="w-full py-2.5 bg-accent text-white rounded-lg hover:bg-accent-hover text-sm font-medium"
					>
						{item?.id ? "Update" : "Create"}
					</button>
				</div>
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
	const imageUrl = item.image_url || getPlaceholderImage(item.id);

	return (
		<div className={`bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-gray-300 group ${!item.is_available ? "opacity-60" : ""}`}>
			{/* Image thumbnail */}
			<div className="h-32 bg-gray-100 overflow-hidden">
				<img
					src={imageUrl}
					alt={item.name}
					className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
					loading="lazy"
				/>
			</div>

			<div className="p-3.5">
				<div className="flex justify-between items-start mb-1.5">
					<h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
					<div className="flex gap-0.5 ml-2 opacity-0 group-hover:opacity-100">
						<button
							type="button"
							onClick={onEdit}
							className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
						>
							<Pencil size={13} />
						</button>
						<button
							type="button"
							onClick={onDelete}
							className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md"
						>
							<Trash2 size={13} />
						</button>
					</div>
				</div>
				{item.description && (
					<p className="text-xs text-gray-500 mb-2 line-clamp-2">{item.description}</p>
				)}
				<div className="flex items-center justify-between">
					<span className="font-bold text-sm text-gray-900">
						₹{(item.price / 100).toFixed(0)}
					</span>
					{/* Styled toggle switch */}
					<button
						type="button"
						onClick={onToggle}
						className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
							item.is_available ? "bg-green-500" : "bg-gray-300"
						}`}
						title={item.is_available ? "Available" : "Unavailable"}
					>
						<span
							className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
								item.is_available ? "translate-x-4.5" : "translate-x-0.5"
							}`}
						/>
					</button>
				</div>
				{item.variants.length > 0 && (
					<div className="mt-2 flex gap-1 flex-wrap">
						{item.variants.map((v) => (
							<span
								key={v.name}
								className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-md"
							>
								{v.name} {v.price_delta >= 0 ? "+" : ""}
								{v.price_delta}
							</span>
						))}
					</div>
				)}
			</div>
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
					className="flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium"
				>
					<Plus size={16} /> Add Item
				</button>
			</div>

			{/* Category tabs with active underline */}
			<div className="flex gap-0 mb-4 overflow-x-auto border-b border-gray-200">
				<button
					type="button"
					onClick={() => selectCategory(null)}
					className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px font-medium ${
						selectedCategoryId === null
							? "border-accent text-accent"
							: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
					}`}
				>
					All
				</button>
				{categories.map((c) => (
					<button
						key={c.id}
						type="button"
						onClick={() => selectCategory(c.id)}
						className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px font-medium ${
							selectedCategoryId === c.id
								? "border-accent text-accent"
								: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
						}`}
					>
						{c.name}
					</button>
				))}
			</div>

			{/* Search */}
			<div className="relative mb-4 w-72">
				<Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
				<input
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Search items..."
					className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
				/>
			</div>

			<div className="flex-1 overflow-auto">
				<div className="grid grid-cols-3 gap-4">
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
						<p className="text-lg font-medium">No menu items found</p>
						<p className="text-sm mt-1">Try adjusting your search or category filter</p>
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
