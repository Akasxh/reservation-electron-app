import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useTableStore } from "@/stores/tableStore";
import { Edit3, Eye, Plus, Save, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Group, Layer, Rect, Stage, Text } from "react-konva";
const STATUS_COLORS = {
    available: "#22c55e",
    reserved: "#f59e0b",
    seated: "#3b82f6",
    occupied: "#6366f1",
    billing: "#a855f7",
    cleanup: "#6b7280",
};
const STATUS_LABELS = {
    available: "Available",
    reserved: "Reserved",
    seated: "Seated",
    occupied: "Occupied",
    billing: "Billing",
    cleanup: "Cleanup",
};
const VALID_TRANSITIONS = {
    available: ["reserved", "seated"],
    reserved: ["seated", "available"],
    seated: ["occupied", "available"],
    occupied: ["billing"],
    billing: ["cleanup"],
    cleanup: ["available"],
};
function TableShape({ table, editMode, selected, onSelect, onDragEnd, }) {
    const isRound = table.capacity <= 4;
    const color = STATUS_COLORS[table.status];
    const size = 30 + table.capacity * 6;
    return (_jsxs(Group, { x: table.x_pos, y: table.y_pos, draggable: editMode, onClick: onSelect, onTap: onSelect, onDragEnd: (e) => onDragEnd(e.target.x(), e.target.y()), children: [selected &&
                (isRound ? (_jsx(Circle, { radius: size / 2 + 4, fill: "transparent", stroke: "#e94560", strokeWidth: 2, opacity: 0.6, dash: [4, 4] })) : (_jsx(Rect, { width: size * 1.4 + 8, height: size + 8, offsetX: (size * 1.4 + 8) / 2, offsetY: (size + 8) / 2, cornerRadius: 10, fill: "transparent", stroke: "#e94560", strokeWidth: 2, opacity: 0.6, dash: [4, 4] }))), isRound ? (_jsx(Circle, { radius: size / 2, fill: color, stroke: selected ? "#e94560" : "rgba(255,255,255,0.3)", strokeWidth: selected ? 2 : 1, shadowBlur: selected ? 12 : 4, shadowColor: selected ? "#e94560" : "rgba(0,0,0,0.15)", shadowOpacity: selected ? 0.4 : 0.3, opacity: 0.92 })) : (_jsx(Rect, { width: size * 1.4, height: size, offsetX: (size * 1.4) / 2, offsetY: size / 2, cornerRadius: 8, fill: color, stroke: selected ? "#e94560" : "rgba(255,255,255,0.3)", strokeWidth: selected ? 2 : 1, shadowBlur: selected ? 12 : 4, shadowColor: selected ? "#e94560" : "rgba(0,0,0,0.15)", shadowOpacity: selected ? 0.4 : 0.3, opacity: 0.92 })), _jsx(Text, { text: table.name, fontSize: 12, fill: "#fff", fontStyle: "bold", align: "center", verticalAlign: "middle", offsetX: 25, offsetY: 6, width: 50 }), _jsx(Text, { text: `${table.capacity}`, fontSize: 10, fill: "rgba(255,255,255,0.8)", align: "center", offsetX: 10, offsetY: -8, width: 20 })] }));
}
function AddTableDialog({ open, onClose, onAdd, }) {
    const [name, setName] = useState("");
    const [capacity, setCapacity] = useState(4);
    const [zone, setZone] = useState("indoor");
    if (!open)
        return null;
    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd({
            name,
            capacity,
            zone,
            x_pos: 200 + Math.random() * 300,
            y_pos: 200 + Math.random() * 200,
        });
        setName("");
        setCapacity(4);
        onClose();
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center z-50", children: _jsxs("form", { onSubmit: handleSubmit, className: "bg-white rounded-xl p-6 w-80 shadow-xl space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold text-gray-900", children: "Add Table" }), _jsx("input", { value: name, onChange: (e) => setName(e.target.value), placeholder: "Table name (e.g. T1)", className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent", required: true }), _jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "Capacity" }), _jsx("input", { type: "number", min: 1, max: 20, value: capacity, onChange: (e) => setCapacity(Number(e.target.value)), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "Zone" }), _jsxs("select", { value: zone, onChange: (e) => setZone(e.target.value), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent", children: [_jsx("option", { value: "indoor", children: "Indoor" }), _jsx("option", { value: "outdoor", children: "Outdoor" }), _jsx("option", { value: "patio", children: "Patio" }), _jsx("option", { value: "private", children: "Private" }), _jsx("option", { value: "bar", children: "Bar" })] })] }), _jsxs("div", { className: "flex gap-2 justify-end pt-2", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium", children: "Add Table" })] })] }) }));
}
function TablePopover({ table, onStatusChange, onClose, }) {
    const transitions = VALID_TRANSITIONS[table.status];
    return (_jsxs("div", { className: "absolute top-4 right-4 bg-white rounded-xl shadow-xl border border-gray-200 p-4 w-64 z-40", children: [_jsxs("div", { className: "flex justify-between items-start mb-3", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-gray-900", children: table.name }), _jsxs("p", { className: "text-sm text-gray-500", children: [table.zone, " \u00B7 ", table.capacity, " seats"] })] }), _jsx("button", { type: "button", onClick: onClose, className: "text-gray-400 hover:text-gray-600 text-lg", children: "\u00D7" })] }), _jsx("div", { className: "inline-block px-2.5 py-1 rounded-md text-xs font-medium text-white mb-3", style: { backgroundColor: STATUS_COLORS[table.status] }, children: table.status }), transitions.length > 0 && (_jsxs("div", { className: "space-y-1.5", children: [_jsx("p", { className: "text-[10px] text-gray-400 uppercase tracking-wide font-medium", children: "Change to:" }), transitions.map((status) => (_jsxs("button", { type: "button", onClick: () => onStatusChange(status), className: "w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-50 capitalize border border-gray-100 flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full", style: { backgroundColor: STATUS_COLORS[status] } }), status] }, status)))] }))] }));
}
export function FloorMapPage() {
    const { tables, selectedTableId, selectTable, updateTableLocal, fetch: fetchTables, } = useTableStore();
    const addToast = useToastStore((s) => s.addToast);
    const [editMode, setEditMode] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [localPositions, setLocalPositions] = useState({});
    const [scale, setScale] = useState(1);
    const stageRef = useRef(null);
    const containerRef = useRef(null);
    const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
    useEffect(() => {
        const el = containerRef.current;
        if (!el)
            return;
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (entry) {
                setStageSize({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height,
                });
            }
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    const handleDragEnd = useCallback((tableId, x, y) => {
        setLocalPositions((prev) => ({ ...prev, [tableId]: { x, y } }));
        updateTableLocal(tableId, { x_pos: x, y_pos: y });
    }, [updateTableLocal]);
    const handleSaveLayout = useCallback(async () => {
        try {
            const layoutData = tables.map((t) => ({
                id: t.id,
                x_pos: localPositions[t.id]?.x ?? t.x_pos,
                y_pos: localPositions[t.id]?.y ?? t.y_pos,
            }));
            await api.tables.saveLayout({ tables: layoutData });
            setLocalPositions({});
            addToast("Layout saved", "success");
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to save layout", "error");
        }
    }, [tables, localPositions, addToast]);
    const handleAddTable = useCallback(async (data) => {
        try {
            await api.tables.create(data);
            await fetchTables();
            addToast("Table added", "success");
        }
        catch (err) {
            addToast(err instanceof Error ? err.message : "Failed to add table", "error");
        }
    }, [fetchTables, addToast]);
    const handleStatusChange = useCallback(async (status) => {
        if (selectedTableId === null)
            return;
        const table = tables.find((t) => t.id === selectedTableId);
        if (!table)
            return;
        const previousStatus = table.status;
        updateTableLocal(selectedTableId, { status });
        try {
            await api.tables.updateStatus(selectedTableId, status);
            addToast(`${table.name} → ${status}`, "success");
        }
        catch (err) {
            updateTableLocal(selectedTableId, { status: previousStatus });
            addToast(err instanceof Error ? err.message : "Status update failed", "error");
        }
        selectTable(null);
    }, [selectedTableId, tables, updateTableLocal, selectTable, addToast]);
    const handleZoom = useCallback((delta) => {
        setScale((s) => Math.min(2, Math.max(0.5, s + delta)));
    }, []);
    const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;
    return (_jsxs("div", { className: "h-full flex flex-col", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Floor Map" }), _jsxs("div", { className: "flex items-center gap-2", children: [editMode && (_jsxs("div", { className: "flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-0.5", children: [_jsxs("button", { type: "button", onClick: () => setAddDialogOpen(true), className: "flex items-center gap-1.5 px-3 py-1.5 text-sm hover:bg-gray-50 rounded-md", children: [_jsx(Plus, { size: 15 }), " Add Table"] }), _jsx("div", { className: "w-px h-5 bg-gray-200" }), _jsxs("button", { type: "button", onClick: handleSaveLayout, className: "flex items-center gap-1.5 px-3 py-1.5 text-sm bg-accent text-white rounded-md hover:bg-accent-hover", children: [_jsx(Save, { size: 15 }), " Save"] })] })), _jsx("button", { type: "button", onClick: () => {
                                    setEditMode(!editMode);
                                    selectTable(null);
                                }, className: `flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border ${editMode
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`, children: editMode ? (_jsxs(_Fragment, { children: [_jsx(Eye, { size: 15 }), " View Mode"] })) : (_jsxs(_Fragment, { children: [_jsx(Edit3, { size: 15 }), " Edit Mode"] })) })] })] }), _jsx("div", { className: "flex items-center gap-4 mb-3 bg-white rounded-lg border border-gray-200 px-4 py-2", children: Object.entries(STATUS_LABELS).map(([status, label]) => (_jsxs("div", { className: "flex items-center gap-1.5 text-xs text-gray-600", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full", style: { backgroundColor: STATUS_COLORS[status] } }), _jsx("span", { children: label })] }, status))) }), _jsxs("div", { ref: containerRef, className: `flex-1 rounded-xl border border-gray-200 relative overflow-hidden ${editMode
                    ? "bg-[repeating-linear-gradient(0deg,transparent,transparent_19px,#e5e7eb_19px,#e5e7eb_20px),repeating-linear-gradient(90deg,transparent,transparent_19px,#e5e7eb_19px,#e5e7eb_20px)] bg-gray-50/50"
                    : "bg-white"}`, children: [_jsx(Stage, { ref: stageRef, width: stageSize.width, height: stageSize.height, scaleX: scale, scaleY: scale, children: _jsx(Layer, { children: tables.map((table) => (_jsx(TableShape, { table: table, editMode: editMode, selected: table.id === selectedTableId, onSelect: () => selectTable(table.id === selectedTableId ? null : table.id), onDragEnd: (x, y) => handleDragEnd(table.id, x, y) }, table.id))) }) }), _jsxs("div", { className: "absolute bottom-3 right-3 flex flex-col gap-1 bg-white rounded-lg border border-gray-200 shadow-sm", children: [_jsx("button", { type: "button", onClick: () => handleZoom(0.1), className: "p-1.5 hover:bg-gray-50 rounded-t-lg text-gray-600", title: "Zoom in", children: _jsx(ZoomIn, { size: 16 }) }), _jsx("div", { className: "border-t border-gray-200" }), _jsx("button", { type: "button", onClick: () => handleZoom(-0.1), className: "p-1.5 hover:bg-gray-50 rounded-b-lg text-gray-600", title: "Zoom out", children: _jsx(ZoomOut, { size: 16 }) })] }), !editMode && selectedTable && (_jsx(TablePopover, { table: selectedTable, onStatusChange: handleStatusChange, onClose: () => selectTable(null) }))] }), _jsx(AddTableDialog, { open: addDialogOpen, onClose: () => setAddDialogOpen(false), onAdd: handleAddTable })] }));
}
