import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useTableStore } from "@/stores/tableStore";
import type { CreateTableRequest, TableStatus, TableZone } from "@shared/types";
import type Konva from "konva";
import { Edit3, Eye, Plus, Save } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Group, Layer, Rect, Stage, Text } from "react-konva";

const STATUS_COLORS: Record<TableStatus, string> = {
	available: "#22c55e",
	reserved: "#f59e0b",
	seated: "#3b82f6",
	occupied: "#3b82f6",
	billing: "#a855f7",
	cleanup: "#6b7280",
};

const VALID_TRANSITIONS: Record<TableStatus, TableStatus[]> = {
	available: ["reserved", "seated"],
	reserved: ["seated", "available"],
	seated: ["occupied", "available"],
	occupied: ["billing"],
	billing: ["cleanup"],
	cleanup: ["available"],
};

function TableShape({
	table,
	editMode,
	selected,
	onSelect,
	onDragEnd,
}: {
	table: { x_pos: number; y_pos: number; capacity: number; status: TableStatus; name: string };
	editMode: boolean;
	selected: boolean;
	onSelect: () => void;
	onDragEnd: (x: number, y: number) => void;
}) {
	const isRound = table.capacity <= 4;
	const color = STATUS_COLORS[table.status];
	const size = 30 + table.capacity * 6;

	return (
		<Group
			x={table.x_pos}
			y={table.y_pos}
			draggable={editMode}
			onClick={onSelect}
			onTap={onSelect}
			onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
		>
			{isRound ? (
				<Circle
					radius={size / 2}
					fill={color}
					stroke={selected ? "#e94560" : "#fff"}
					strokeWidth={selected ? 3 : 1}
					opacity={0.9}
				/>
			) : (
				<Rect
					width={size * 1.4}
					height={size}
					offsetX={(size * 1.4) / 2}
					offsetY={size / 2}
					cornerRadius={8}
					fill={color}
					stroke={selected ? "#e94560" : "#fff"}
					strokeWidth={selected ? 3 : 1}
					opacity={0.9}
				/>
			)}
			<Text
				text={table.name}
				fontSize={12}
				fill="#fff"
				fontStyle="bold"
				align="center"
				verticalAlign="middle"
				offsetX={25}
				offsetY={6}
				width={50}
			/>
			<Text
				text={`${table.capacity}`}
				fontSize={10}
				fill="rgba(255,255,255,0.8)"
				align="center"
				offsetX={10}
				offsetY={-8}
				width={20}
			/>
		</Group>
	);
}

function AddTableDialog({
	open,
	onClose,
	onAdd,
}: {
	open: boolean;
	onClose: () => void;
	onAdd: (data: CreateTableRequest) => void;
}) {
	const [name, setName] = useState("");
	const [capacity, setCapacity] = useState(4);
	const [zone, setZone] = useState<TableZone>("indoor");

	if (!open) return null;

	const handleSubmit = (e: React.FormEvent) => {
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

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
			<form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 w-80 shadow-xl space-y-4">
				<h3 className="text-lg font-semibold">Add Table</h3>
				<input
					value={name}
					onChange={(e) => setName(e.target.value)}
					placeholder="Table name (e.g. T1)"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					required
				/>
				<div>
					<label className="text-sm text-gray-600">Capacity</label>
					<input
						type="number"
						min={1}
						max={20}
						value={capacity}
						onChange={(e) => setCapacity(Number(e.target.value))}
						className="w-full border rounded-lg px-3 py-2 text-sm"
					/>
				</div>
				<div>
					<label className="text-sm text-gray-600">Zone</label>
					<select
						value={zone}
						onChange={(e) => setZone(e.target.value as TableZone)}
						className="w-full border rounded-lg px-3 py-2 text-sm"
					>
						<option value="indoor">Indoor</option>
						<option value="outdoor">Outdoor</option>
						<option value="patio">Patio</option>
						<option value="private">Private</option>
						<option value="bar">Bar</option>
					</select>
				</div>
				<div className="flex gap-2 justify-end">
					<button
						type="button"
						onClick={onClose}
						className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
					>
						Cancel
					</button>
					<button
						type="submit"
						className="px-4 py-2 text-sm bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56]"
					>
						Add
					</button>
				</div>
			</form>
		</div>
	);
}

function TablePopover({
	table,
	onStatusChange,
	onClose,
}: {
	table: { name: string; zone: string; capacity: number; status: TableStatus };
	onStatusChange: (status: TableStatus) => void;
	onClose: () => void;
}) {
	const transitions = VALID_TRANSITIONS[table.status];

	return (
		<div className="absolute top-4 right-4 bg-white rounded-xl shadow-xl border p-4 w-64 z-40">
			<div className="flex justify-between items-start mb-3">
				<div>
					<h4 className="font-semibold">{table.name}</h4>
					<p className="text-sm text-gray-500">
						{table.zone} &middot; {table.capacity} seats
					</p>
				</div>
				<button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
					&times;
				</button>
			</div>
			<div
				className="inline-block px-2 py-1 rounded text-xs font-medium text-white mb-3"
				style={{ backgroundColor: STATUS_COLORS[table.status] }}
			>
				{table.status}
			</div>
			{transitions.length > 0 && (
				<div className="space-y-1.5">
					<p className="text-xs text-gray-400 uppercase tracking-wide">Change to:</p>
					{transitions.map((status) => (
						<button
							key={status}
							type="button"
							onClick={() => onStatusChange(status)}
							className="w-full text-left px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 capitalize"
						>
							{status}
						</button>
					))}
				</div>
			)}
		</div>
	);
}

export function FloorMapPage() {
	const {
		tables,
		selectedTableId,
		selectTable,
		updateTableLocal,
		fetch: fetchTables,
	} = useTableStore();
	const addToast = useToastStore((s) => s.addToast);
	const [editMode, setEditMode] = useState(false);
	const [addDialogOpen, setAddDialogOpen] = useState(false);
	const [localPositions, setLocalPositions] = useState<Record<number, { x: number; y: number }>>(
		{},
	);
	const stageRef = useRef<Konva.Stage>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const [stageSize, setStageSize] = useState({ width: 800, height: 600 });

	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;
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

	const handleDragEnd = useCallback(
		(tableId: number, x: number, y: number) => {
			setLocalPositions((prev) => ({ ...prev, [tableId]: { x, y } }));
			updateTableLocal(tableId, { x_pos: x, y_pos: y });
		},
		[updateTableLocal],
	);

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
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to save layout", "error");
		}
	}, [tables, localPositions, addToast]);

	const handleAddTable = useCallback(
		async (data: CreateTableRequest) => {
			try {
				await api.tables.create(data);
				await fetchTables();
				addToast("Table added", "success");
			} catch (err) {
				addToast(err instanceof Error ? err.message : "Failed to add table", "error");
			}
		},
		[fetchTables, addToast],
	);

	const handleStatusChange = useCallback(
		async (status: TableStatus) => {
			if (selectedTableId === null) return;
			const table = tables.find((t) => t.id === selectedTableId);
			if (!table) return;

			const previousStatus = table.status;
			updateTableLocal(selectedTableId, { status });

			try {
				await api.tables.updateStatus(selectedTableId, status);
				addToast(`${table.name} → ${status}`, "success");
			} catch (err) {
				updateTableLocal(selectedTableId, { status: previousStatus });
				addToast(err instanceof Error ? err.message : "Status update failed", "error");
			}
			selectTable(null);
		},
		[selectedTableId, tables, updateTableLocal, selectTable, addToast],
	);

	const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-900">Floor Map</h2>
				<div className="flex gap-2">
					{editMode && (
						<>
							<button
								type="button"
								onClick={() => setAddDialogOpen(true)}
								className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
							>
								<Plus size={16} /> Add Table
							</button>
							<button
								type="button"
								onClick={handleSaveLayout}
								className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56]"
							>
								<Save size={16} /> Save Layout
							</button>
						</>
					)}
					<button
						type="button"
						onClick={() => {
							setEditMode(!editMode);
							selectTable(null);
						}}
						className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg ${
							editMode ? "bg-amber-100 text-amber-700" : "bg-gray-100 hover:bg-gray-200"
						}`}
					>
						{editMode ? (
							<>
								<Eye size={16} /> View Mode
							</>
						) : (
							<>
								<Edit3 size={16} /> Edit Mode
							</>
						)}
					</button>
				</div>
			</div>

			<div className="flex gap-2 mb-3">
				{(Object.entries(STATUS_COLORS) as [TableStatus, string][]).map(([status, color]) => (
					<div key={status} className="flex items-center gap-1.5 text-xs text-gray-500">
						<span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
						<span className="capitalize">{status}</span>
					</div>
				))}
			</div>

			<div
				ref={containerRef}
				className="flex-1 bg-white rounded-xl border border-gray-200 relative overflow-hidden"
			>
				<Stage ref={stageRef} width={stageSize.width} height={stageSize.height}>
					<Layer>
						{tables.map((table) => (
							<TableShape
								key={table.id}
								table={table}
								editMode={editMode}
								selected={table.id === selectedTableId}
								onSelect={() => selectTable(table.id === selectedTableId ? null : table.id)}
								onDragEnd={(x, y) => handleDragEnd(table.id, x, y)}
							/>
						))}
					</Layer>
				</Stage>

				{!editMode && selectedTable && (
					<TablePopover
						table={selectedTable}
						onStatusChange={handleStatusChange}
						onClose={() => selectTable(null)}
					/>
				)}
			</div>

			<AddTableDialog
				open={addDialogOpen}
				onClose={() => setAddDialogOpen(false)}
				onAdd={handleAddTable}
			/>
		</div>
	);
}
