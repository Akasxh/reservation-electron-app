import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useReservationStore } from "@/stores/reservationStore";
import { useTableStore } from "@/stores/tableStore";
import type { CreateReservationRequest, Reservation, ReservationStatus } from "@shared/types";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const STATUS_COLORS: Record<ReservationStatus, string> = {
	confirmed: "#3b82f6",
	seated: "#22c55e",
	completed: "#6b7280",
	no_show: "#ef4444",
	cancelled: "#9ca3af",
};

const HOURS = Array.from({ length: 14 }, (_, i) => i + 10);
const SLOTS_PER_HOUR = 2;

function formatDate(d: Date): string {
	return d.toISOString().slice(0, 10);
}

function CreateReservationDialog({
	open,
	onClose,
	prefill,
}: {
	open: boolean;
	onClose: () => void;
	prefill?: { tableId?: number; time?: string };
}) {
	const fetchReservations = useReservationStore((s) => s.fetch);
	const selectedDate = useReservationStore((s) => s.selectedDate);
	const tables = useTableStore((s) => s.tables);
	const addToast = useToastStore((s) => s.addToast);

	const [form, setForm] = useState({
		customer_name: "",
		phone: "",
		party_size: 2,
		table_id: prefill?.tableId ?? 0,
		time: prefill?.time ?? "19:00",
		duration_min: 90,
		notes: "",
	});

	if (!open) return null;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			const data: CreateReservationRequest = {
				customer_name: form.customer_name,
				phone: form.phone,
				party_size: form.party_size,
				datetime: `${selectedDate}T${form.time}:00`,
				duration_min: form.duration_min,
				notes: form.notes || undefined,
			};
			if (form.table_id > 0) data.table_id = form.table_id;
			await api.reservations.create(data);
			await fetchReservations();
			addToast("Reservation created", "success");
			onClose();
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to create reservation", "error");
		}
	};

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
			<form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 w-96 shadow-xl space-y-3">
				<div className="flex justify-between items-center mb-2">
					<h3 className="text-lg font-semibold">New Reservation</h3>
					<button type="button" onClick={onClose}>
						<X size={18} className="text-gray-400" />
					</button>
				</div>
				<input
					value={form.customer_name}
					onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
					placeholder="Customer name"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					required
				/>
				<input
					value={form.phone}
					onChange={(e) => setForm({ ...form, phone: e.target.value })}
					placeholder="Phone"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					required
				/>
				<div className="grid grid-cols-2 gap-3">
					<div>
						<label className="text-xs text-gray-500">Party Size</label>
						<input
							type="number"
							min={1}
							value={form.party_size}
							onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
							className="w-full border rounded-lg px-3 py-2 text-sm"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">Time</label>
						<input
							type="time"
							value={form.time}
							onChange={(e) => setForm({ ...form, time: e.target.value })}
							className="w-full border rounded-lg px-3 py-2 text-sm"
						/>
					</div>
				</div>
				<div>
					<label className="text-xs text-gray-500">Table (optional)</label>
					<select
						value={form.table_id}
						onChange={(e) => setForm({ ...form, table_id: Number(e.target.value) })}
						className="w-full border rounded-lg px-3 py-2 text-sm"
					>
						<option value={0}>Auto-assign</option>
						{tables.map((t) => (
							<option key={t.id} value={t.id}>
								{t.name} ({t.capacity} seats, {t.zone})
							</option>
						))}
					</select>
				</div>
				<div>
					<label className="text-xs text-gray-500">Duration (min)</label>
					<input
						type="number"
						min={30}
						step={30}
						value={form.duration_min}
						onChange={(e) => setForm({ ...form, duration_min: Number(e.target.value) })}
						className="w-full border rounded-lg px-3 py-2 text-sm"
					/>
				</div>
				<textarea
					value={form.notes}
					onChange={(e) => setForm({ ...form, notes: e.target.value })}
					placeholder="Notes"
					className="w-full border rounded-lg px-3 py-2 text-sm"
					rows={2}
				/>
				<button
					type="submit"
					className="w-full py-2 bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56] text-sm font-medium"
				>
					Create Reservation
				</button>
			</form>
		</div>
	);
}

function ReservationDetailPanel({
	reservation,
	onClose,
}: { reservation: Reservation; onClose: () => void }) {
	const fetchReservations = useReservationStore((s) => s.fetch);
	const tables = useTableStore((s) => s.tables);
	const addToast = useToastStore((s) => s.addToast);
	const table = tables.find((t) => t.id === reservation.table_id);

	const handleAction = async (action: "seat" | "cancel" | "complete" | "no_show") => {
		try {
			if (action === "seat") await api.reservations.seat(reservation.id);
			else if (action === "cancel") await api.reservations.cancel(reservation.id);
			else if (action === "complete") await api.reservations.complete(reservation.id);
			else if (action === "no_show")
				await api.reservations.update(reservation.id, {
					status: "no_show",
				});
			await fetchReservations();
			addToast(`Reservation ${action}`, "success");
			onClose();
		} catch (err) {
			addToast(err instanceof Error ? err.message : `Failed to ${action}`, "error");
		}
	};

	return (
		<div className="w-80 border-l border-gray-200 bg-white p-4 overflow-auto">
			<div className="flex justify-between items-start mb-4">
				<h3 className="font-semibold text-lg">{reservation.customer_name}</h3>
				<button type="button" onClick={onClose}>
					<X size={18} className="text-gray-400" />
				</button>
			</div>
			<div className="space-y-2 text-sm">
				<p>
					<span className="text-gray-500">Phone:</span> {reservation.phone}
				</p>
				<p>
					<span className="text-gray-500">Party:</span> {reservation.party_size} people
				</p>
				<p>
					<span className="text-gray-500">Time:</span>{" "}
					{new Date(reservation.datetime).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit",
					})}
				</p>
				<p>
					<span className="text-gray-500">Duration:</span> {reservation.duration_min} min
				</p>
				<p>
					<span className="text-gray-500">Table:</span> {table?.name ?? "Unassigned"}
				</p>
				{reservation.notes && (
					<p>
						<span className="text-gray-500">Notes:</span> {reservation.notes}
					</p>
				)}
				<div
					className="inline-block px-2 py-1 rounded text-xs font-medium text-white mt-2"
					style={{ backgroundColor: STATUS_COLORS[reservation.status] }}
				>
					{reservation.status}
				</div>
			</div>
			{reservation.status === "confirmed" && (
				<div className="mt-4 space-y-2">
					<button
						type="button"
						onClick={() => handleAction("seat")}
						className="w-full py-2 bg-green-600 text-white rounded-lg text-sm"
					>
						Seat Guest
					</button>
					<button
						type="button"
						onClick={() => handleAction("no_show")}
						className="w-full py-2 bg-red-500 text-white rounded-lg text-sm"
					>
						No-Show
					</button>
					<button
						type="button"
						onClick={() => handleAction("cancel")}
						className="w-full py-2 bg-gray-400 text-white rounded-lg text-sm"
					>
						Cancel
					</button>
				</div>
			)}
			{reservation.status === "seated" && (
				<div className="mt-4">
					<button
						type="button"
						onClick={() => handleAction("complete")}
						className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm"
					>
						Complete
					</button>
				</div>
			)}
		</div>
	);
}

export function ReservationsPage() {
	const {
		reservations,
		selectedDate,
		setSelectedDate,
		fetch: fetchReservations,
	} = useReservationStore();
	const { tables, fetch: fetchTables } = useTableStore();
	const [createOpen, setCreateOpen] = useState(false);
	const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
	const [prefill, setPrefill] = useState<{
		tableId?: number;
		time?: string;
	}>({});

	useEffect(() => {
		fetchReservations();
		fetchTables();
	}, [fetchReservations, fetchTables]);

	const dateObj = useMemo(() => new Date(`${selectedDate}T00:00:00`), [selectedDate]);
	const isToday = selectedDate === formatDate(new Date());

	const navigateDay = (delta: number) => {
		const d = new Date(dateObj);
		d.setDate(d.getDate() + delta);
		setSelectedDate(formatDate(d));
	};

	const reservationGrid = useMemo(() => {
		const grid: Record<number, Record<number, Reservation>> = {};
		for (const r of reservations) {
			if (!r.table_id) continue;
			const dt = new Date(r.datetime);
			const slotIndex = (dt.getHours() - 10) * SLOTS_PER_HOUR + Math.floor(dt.getMinutes() / 30);
			if (!grid[r.table_id]) grid[r.table_id] = {};
			grid[r.table_id][slotIndex] = r;
		}
		return grid;
	}, [reservations]);

	const totalSlots = HOURS.length * SLOTS_PER_HOUR;

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-900">Reservations</h2>
				<div className="flex items-center gap-3">
					<div className="flex items-center gap-1 bg-white border rounded-lg px-2">
						<button type="button" onClick={() => navigateDay(-1)} className="p-1">
							<ChevronLeft size={16} />
						</button>
						<input
							type="date"
							value={selectedDate}
							onChange={(e) => setSelectedDate(e.target.value)}
							className="text-sm border-none focus:outline-none py-1.5"
						/>
						<button type="button" onClick={() => navigateDay(1)} className="p-1">
							<ChevronRight size={16} />
						</button>
					</div>
					{isToday && (
						<span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Today</span>
					)}
					<button
						type="button"
						onClick={() => {
							setPrefill({});
							setCreateOpen(true);
						}}
						className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56]"
					>
						<Plus size={16} /> New Reservation
					</button>
				</div>
			</div>

			<div className="flex gap-2 mb-3">
				{(Object.entries(STATUS_COLORS) as [ReservationStatus, string][]).map(([status, color]) => (
					<div key={status} className="flex items-center gap-1.5 text-xs text-gray-500">
						<span className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
						<span className="capitalize">{status}</span>
					</div>
				))}
			</div>

			<div className="flex flex-1 overflow-hidden bg-white rounded-xl border">
				<div className="flex-1 overflow-auto">
					<div className="min-w-[900px]">
						<div className="flex border-b sticky top-0 bg-white z-10">
							<div className="w-28 flex-shrink-0 p-2 text-xs font-medium text-gray-500 border-r">
								Table
							</div>
							<div className="flex flex-1">
								{HOURS.map((h) => (
									<div
										key={h}
										className="flex-1 text-center text-xs text-gray-500 p-2 border-r"
										style={{ minWidth: 80 }}
									>
										{h}:00
									</div>
								))}
							</div>
						</div>

						{tables.map((table) => (
							<div key={table.id} className="flex border-b hover:bg-gray-50">
								<div className="w-28 flex-shrink-0 p-2 text-sm font-medium border-r flex items-center">
									{table.name}
									<span className="ml-1 text-xs text-gray-400">({table.capacity})</span>
								</div>
								<div className="flex flex-1 relative">
									{Array.from({ length: totalSlots }).map((_, slotIdx) => {
										const reservation = reservationGrid[table.id]?.[slotIdx];
										return (
											<div
												key={slotIdx}
												className={`flex-1 border-r border-gray-100 min-h-[40px] cursor-pointer hover:bg-blue-50 ${
													slotIdx % 2 === 0 ? "border-r-gray-200" : ""
												}`}
												style={{ minWidth: 40 }}
												onClick={() => {
													if (reservation) {
														setSelectedReservation(reservation);
													} else {
														const hour = HOURS[0] + Math.floor(slotIdx / SLOTS_PER_HOUR);
														const min = (slotIdx % SLOTS_PER_HOUR) * 30;
														setPrefill({
															tableId: table.id,
															time: `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
														});
														setCreateOpen(true);
													}
												}}
											>
												{reservation && (
													<div
														className="h-full rounded-sm px-1 py-0.5 text-xs text-white truncate"
														style={{
															backgroundColor: STATUS_COLORS[reservation.status],
														}}
													>
														{reservation.customer_name} ({reservation.party_size})
													</div>
												)}
											</div>
										);
									})}
								</div>
							</div>
						))}
					</div>
				</div>

				{selectedReservation && (
					<ReservationDetailPanel
						reservation={selectedReservation}
						onClose={() => setSelectedReservation(null)}
					/>
				)}
			</div>

			<CreateReservationDialog
				open={createOpen}
				onClose={() => setCreateOpen(false)}
				prefill={prefill}
			/>
		</div>
	);
}
