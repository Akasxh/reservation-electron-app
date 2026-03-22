import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useMenuStore } from "@/stores/menuStore";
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
function getPlaceholderImage(id) {
    return FOOD_IMAGES[id % FOOD_IMAGES.length];
}
function VariantEditor({ variants, onChange, }) {
    const addVariant = () => {
        onChange([...variants, { name: "", price_delta: 0 }]);
    };
    const removeVariant = (idx) => {
        onChange(variants.filter((_, i) => i !== idx));
    };
    const updateVariant = (idx, field, value) => {
        const updated = [...variants];
        updated[idx] = { ...updated[idx], [field]: value };
        onChange(updated);
    };
    return (_jsxs("div", { children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Variants" }), _jsx("button", { type: "button", onClick: addVariant, className: "text-xs text-accent hover:text-accent-hover font-medium", children: "+ Add variant" })] }), _jsx("div", { className: "space-y-2", children: variants.map((v, i) => (_jsxs("div", { className: "flex gap-2 items-center bg-gray-50 rounded-lg p-2", children: [_jsx("input", { value: v.name, onChange: (e) => updateVariant(i, "name", e.target.value), placeholder: "Name", className: "flex-1 border border-gray-200 rounded px-2 py-1.5 text-sm bg-white focus:ring-2 focus:ring-accent/30 focus:border-accent" }), _jsx("input", { type: "number", value: v.price_delta, onChange: (e) => updateVariant(i, "price_delta", Number(e.target.value)), placeholder: "+-Price", className: "w-24 border border-gray-200 rounded px-2 py-1.5 text-sm bg-white focus:ring-2 focus:ring-accent/30 focus:border-accent" }), _jsx("button", { type: "button", onClick: () => removeVariant(i), className: "p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded", children: _jsx(X, { size: 14 }) })] }, i))) })] }));
}
function MenuItemEditor({ item, categories, onClose, onSave, }) {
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
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (item?.id) {
                await api.menu.updateItem(item.id, form);
            }
            else {
                await api.menu.createItem(form);
            }
            addToast(item?.id ? "Item updated" : "Item created", "success");
            onSave();
            onClose();
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to save item", "error");
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50", children: _jsxs("form", { onSubmit: handleSubmit, className: "bg-white rounded-xl shadow-xl w-[440px] max-h-[80vh] overflow-auto", children: [_jsxs("div", { className: "flex justify-between items-center px-6 py-4 border-b border-gray-100 sticky top-0 bg-white", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: item?.id ? "Edit Item" : "New Item" }), _jsx("button", { type: "button", onClick: onClose, className: "p-1 hover:bg-gray-100 rounded-lg", children: _jsx(X, { size: 18, className: "text-gray-400" }) })] }), _jsxs("div", { className: "p-6 space-y-4", children: [_jsx("input", { value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), placeholder: "Item name", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsx("textarea", { value: form.description, onChange: (e) => setForm({ ...form, description: e.target.value }), placeholder: "Description", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", rows: 2 }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Price (paise)" }), _jsx("input", { type: "number", min: 0, value: form.price, onChange: (e) => setForm({ ...form, price: Number(e.target.value) }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 font-medium", children: "Category" }), _jsx("select", { value: form.category_id, onChange: (e) => setForm({
                                                ...form,
                                                category_id: Number(e.target.value),
                                            }), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent", children: categories.map((c) => (_jsx("option", { value: c.id, children: c.name }, c.id))) })] })] }), _jsx("input", { value: form.image_url, onChange: (e) => setForm({ ...form, image_url: e.target.value }), placeholder: "Image URL", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent" }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm text-gray-700", children: "Available" }), _jsx("button", { type: "button", onClick: () => setForm({ ...form, is_available: !form.is_available }), className: `relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_available ? "bg-green-500" : "bg-gray-300"}`, children: _jsx("span", { className: `inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${form.is_available ? "translate-x-6" : "translate-x-1"}` }) })] }), _jsx(VariantEditor, { variants: form.variants, onChange: (variants) => setForm({ ...form, variants }) }), _jsx("button", { type: "submit", className: "w-full py-2.5 bg-accent text-white rounded-lg hover:bg-accent-hover text-sm font-medium", children: item?.id ? "Update" : "Create" })] })] }) }));
}
function MenuItemCard({ item, onEdit, onDelete, onToggle, }) {
    const imageUrl = item.image_url || getPlaceholderImage(item.id);
    return (_jsxs("div", { className: `bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-gray-300 group ${!item.is_available ? "opacity-60" : ""}`, children: [_jsx("div", { className: "h-32 bg-gray-100 overflow-hidden", children: _jsx("img", { src: imageUrl, alt: item.name, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300", loading: "lazy" }) }), _jsxs("div", { className: "p-3.5", children: [_jsxs("div", { className: "flex justify-between items-start mb-1.5", children: [_jsx("h4", { className: "font-semibold text-gray-900 text-sm", children: item.name }), _jsxs("div", { className: "flex gap-0.5 ml-2 opacity-0 group-hover:opacity-100", children: [_jsx("button", { type: "button", onClick: onEdit, className: "p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md", children: _jsx(Pencil, { size: 13 }) }), _jsx("button", { type: "button", onClick: onDelete, className: "p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md", children: _jsx(Trash2, { size: 13 }) })] })] }), item.description && (_jsx("p", { className: "text-xs text-gray-500 mb-2 line-clamp-2", children: item.description })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "font-bold text-sm text-gray-900", children: ["\u20B9", (item.price / 100).toFixed(0)] }), _jsx("button", { type: "button", onClick: onToggle, className: `relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${item.is_available ? "bg-green-500" : "bg-gray-300"}`, title: item.is_available ? "Available" : "Unavailable", children: _jsx("span", { className: `inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${item.is_available ? "translate-x-4.5" : "translate-x-0.5"}` }) })] }), item.variants.length > 0 && (_jsx("div", { className: "mt-2 flex gap-1 flex-wrap", children: item.variants.map((v) => (_jsxs("span", { className: "text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-md", children: [v.name, " ", v.price_delta >= 0 ? "+" : "", v.price_delta] }, v.name))) }))] })] }));
}
export function MenuPage() {
    const { categories, items, selectedCategoryId, fetchCategories, fetchItems, selectCategory } = useMenuStore();
    const addToast = useToastStore((s) => s.addToast);
    const [editItem, setEditItem] = useState(null);
    const [editorOpen, setEditorOpen] = useState(false);
    const [search, setSearch] = useState("");
    useEffect(() => {
        fetchCategories();
        fetchItems();
    }, [fetchCategories, fetchItems]);
    const filteredItems = search
        ? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
        : items;
    const handleDelete = async (id) => {
        try {
            await api.menu.deleteItem(id);
            await fetchItems(selectedCategoryId ?? undefined);
            addToast("Item deleted", "success");
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to delete", "error");
        }
    };
    const handleToggle = async (item) => {
        try {
            await api.menu.updateItem(item.id, {
                is_available: !item.is_available,
            });
            await fetchItems(selectedCategoryId ?? undefined);
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to toggle", "error");
        }
    };
    return (_jsxs("div", { className: "h-full flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Menu" }), _jsxs("button", { type: "button", onClick: () => {
                            setEditItem(null);
                            setEditorOpen(true);
                        }, className: "flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium", children: [_jsx(Plus, { size: 16 }), " Add Item"] })] }), _jsxs("div", { className: "flex gap-0 mb-4 overflow-x-auto border-b border-gray-200", children: [_jsx("button", { type: "button", onClick: () => selectCategory(null), className: `px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px font-medium ${selectedCategoryId === null
                            ? "border-accent text-accent"
                            : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`, children: "All" }), categories.map((c) => (_jsx("button", { type: "button", onClick: () => selectCategory(c.id), className: `px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px font-medium ${selectedCategoryId === c.id
                            ? "border-accent text-accent"
                            : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`, children: c.name }, c.id)))] }), _jsxs("div", { className: "relative mb-4 w-72", children: [_jsx(Search, { size: 16, className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" }), _jsx("input", { value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search items...", className: "w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsxs("div", { className: "flex-1 overflow-auto", children: [_jsx("div", { className: "grid grid-cols-3 gap-4", children: filteredItems.map((item) => (_jsx(MenuItemCard, { item: item, onEdit: () => {
                                setEditItem(item);
                                setEditorOpen(true);
                            }, onDelete: () => handleDelete(item.id), onToggle: () => handleToggle(item) }, item.id))) }), filteredItems.length === 0 && (_jsxs("div", { className: "text-center py-12 text-gray-400", children: [_jsx("p", { className: "text-lg font-medium", children: "No menu items found" }), _jsx("p", { className: "text-sm mt-1", children: "Try adjusting your search or category filter" })] }))] }), editorOpen && (_jsx(MenuItemEditor, { item: editItem, categories: categories, onClose: () => setEditorOpen(false), onSave: () => fetchItems(selectedCategoryId ?? undefined) }))] }));
}
