import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useTableStore } from "@/stores/tableStore";
import { useWaitlistStore } from "@/stores/waitlistStore";
import type { AddToWaitlistRequest, WaitlistEntry } from "@shared/types";
import { Clock, Plus, UserCheck, UserX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

function minutesSince(isoDate: string): number {
	return Math.floor((Date.now() - new Date(isoDate).getTime()) / 60_000);
}

function AddToWaitlistDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
	const fetchWaitlist = useWaitlistStore((s) => s.fetch);
	const addToast = useToastStore((s) => s.addToast);
	const [form, setForm] = useState<AddToWaitlistRequest>({
		customer_name: "",
		phone: "",
		party_size: 2,
	});

	if (!open) return null;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await api.waitlist.add(form);
			await fetchWaitlist();
			setForm({ customer_name: "", phone: "", party_size: 2 });
			addToast("Added to waitlist", "success");
			onClose();
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to add to waitlist", "error");
		}
	};

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
			<form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 w-80 shadow-xl space-y-3">
				<h3 className="text-lg font-semibold">Add to Waitlist</h3>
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

function SeatDialog({ entry, onClose }: { entry: WaitlistEntry; onClose: () => void }) {
	const tables = useTableStore((s) => s.tables);
	const fetchWaitlist = useWaitlistStore((s) => s.fetch);
	const fetchTables = useTableStore((s) => s.fetch);
	const addToast = useToastStore((s) => s.addToast);

	const availableTables = useMemo(
		() => tables.filter((t) => t.status === "available" && t.capacity >= entry.party_size),
		[tables, entry.party_size],
	);

	const handleSeat = async (tableId: number) => {
		try {
			await api.waitlist.seat(entry.id, tableId);
			await Promise.all([fetchWaitlist(), fetchTables()]);
			addToast(`${entry.customer_name} seated`, "success");
			onClose();
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to seat", "error");
		}
	};

	return (
		<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
			<div className="bg-white rounded-xl p-6 w-80 shadow-xl">
				<h3 className="text-lg font-semibold mb-3">
					Seat {entry.customer_name} (party of {entry.party_size})
				</h3>
				{availableTables.length === 0 ? (
					<p className="text-sm text-gray-500">No available tables that fit this party.</p>
				) : (
					<div className="space-y-1.5 max-h-60 overflow-auto">
						{availableTables.map((t) => (
							<button
								key={t.id}
								type="button"
								onClick={() => handleSeat(t.id)}
								className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-100 border"
							>
								{t.name} — {t.capacity} seats ({t.zone})
							</button>
						))}
					</div>
				)}
				<button
					type="button"
					onClick={onClose}
					className="mt-3 w-full py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
				>
					Cancel
				</button>
			</div>
		</div>
	);
}

function WaitlistCard({
	entry,
	position,
	onSeat,
	onRemove,
	tick,
}: {
	entry: WaitlistEntry;
	position: number;
	onSeat: () => void;
	onRemove: () => void;
	tick: number;
}) {
	const waitMin = minutesSince(entry.joined_at) + tick * 0; // tick forces re-render

	return (
		<div className="bg-white rounded-xl border p-4 flex items-center gap-4">
			<div className="w-8 h-8 rounded-full bg-[#e94560] text-white flex items-center justify-center text-sm font-bold">
				{position}
			</div>
			<div className="flex-1">
				<p className="font-medium">{entry.customer_name}</p>
				<p className="text-sm text-gray-500">
					Party of {entry.party_size} &middot; {entry.phone}
				</p>
			</div>
			<div className="flex items-center gap-1.5 text-sm text-gray-500">
				<Clock size={14} />
				<span>{waitMin} min</span>
				{entry.estimated_wait_min !== null && (
					<span className="text-xs text-gray-400">(est. {entry.estimated_wait_min}m)</span>
				)}
			</div>
			<div className="flex gap-1.5">
				<button
					type="button"
					onClick={onSeat}
					className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
					title="Seat"
				>
					<UserCheck size={16} />
				</button>
				<button
					type="button"
					onClick={onRemove}
					className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
					title="Remove"
				>
					<UserX size={16} />
				</button>
			</div>
		</div>
	);
}

export function WaitlistPage() {
	const { entries, fetch: fetchWaitlist } = useWaitlistStore();
	const { fetch: fetchTables } = useTableStore();
	const addToast = useToastStore((s) => s.addToast);
	const [addOpen, setAddOpen] = useState(false);
	const [seatEntry, setSeatEntry] = useState<WaitlistEntry | null>(null);
	const [tick, setTick] = useState(0);

	useEffect(() => {
		fetchWaitlist();
		fetchTables();
	}, [fetchWaitlist, fetchTables]);

	useEffect(() => {
		const interval = setInterval(() => setTick((t) => t + 1), 60_000);
		return () => clearInterval(interval);
	}, []);

	const waitingEntries = useMemo(
		() =>
			entries
				.filter((e) => e.status === "waiting")
				.sort((a, b) => new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime()),
		[entries],
	);

	const handleRemove = async (id: number) => {
		try {
			await api.waitlist.remove(id);
			await fetchWaitlist();
			addToast("Removed from waitlist", "success");
		} catch (err) {
			addToast(err instanceof Error ? err.message : "Failed to remove", "error");
		}
	};

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-900">
					Waitlist{" "}
					<span className="text-base font-normal text-gray-400">
						({waitingEntries.length} waiting)
					</span>
				</h2>
				<button
					type="button"
					onClick={() => setAddOpen(true)}
					className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#e94560] text-white rounded-lg hover:bg-[#d63d56]"
				>
					<Plus size={16} /> Add Walk-in
				</button>
			</div>

			<div className="flex-1 overflow-auto space-y-2">
				{waitingEntries.length === 0 ? (
					<div className="text-center py-12 text-gray-400">
						<p className="text-lg">No one waiting</p>
						<p className="text-sm">Add walk-in parties to the waitlist</p>
					</div>
				) : (
					waitingEntries.map((entry, i) => (
						<WaitlistCard
							key={entry.id}
							entry={entry}
							position={i + 1}
							onSeat={() => setSeatEntry(entry)}
							onRemove={() => handleRemove(entry.id)}
							tick={tick}
						/>
					))
				)}
			</div>

			<AddToWaitlistDialog open={addOpen} onClose={() => setAddOpen(false)} />
			{seatEntry && <SeatDialog entry={seatEntry} onClose={() => setSeatEntry(null)} />}
		</div>
	);
}
