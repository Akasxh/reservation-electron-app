import { useToastStore } from "@/components/Toast";
import { api } from "@/lib/api";
import { useTableStore } from "@/stores/tableStore";
import { useWaitlistStore } from "@/stores/waitlistStore";
import type { AddToWaitlistRequest, WaitlistEntry } from "@shared/types";
import { Clock, Plus, User, UserCheck, UserX } from "lucide-react";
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
				<h3 className="text-lg font-semibold text-gray-900">Add to Waitlist</h3>
				<input
					value={form.customer_name}
					onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
					placeholder="Customer name"
					className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
					required
				/>
				<input
					value={form.phone}
					onChange={(e) => setForm({ ...form, phone: e.target.value })}
					placeholder="Phone"
					className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent"
					required
				/>
				<div>
					<label className="text-xs text-gray-500 font-medium">Party Size</label>
					<input
						type="number"
						min={1}
						value={form.party_size}
						onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
						className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:ring-2 focus:ring-accent/30 focus:border-accent"
					/>
				</div>
				<div className="flex gap-2 justify-end pt-2">
					<button
						type="button"
						onClick={onClose}
						className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
					>
						Cancel
					</button>
					<button
						type="submit"
						className="px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium"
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
			<div className="bg-white rounded-xl p-6 w-96 shadow-xl">
				<h3 className="text-lg font-semibold mb-1 text-gray-900">
					Seat {entry.customer_name}
				</h3>
				<p className="text-sm text-gray-500 mb-4">Party of {entry.party_size} - Select a table</p>
				{availableTables.length === 0 ? (
					<div className="text-center py-6 bg-gray-50 rounded-lg">
						<p className="text-sm text-gray-500">No available tables that fit this party.</p>
					</div>
				) : (
					<div className="grid grid-cols-2 gap-2 max-h-60 overflow-auto">
						{availableTables.map((t) => (
							<button
								key={t.id}
								type="button"
								onClick={() => handleSeat(t.id)}
								className="text-left px-3 py-3 text-sm rounded-lg hover:bg-accent/5 border border-gray-200 hover:border-accent/30"
							>
								<p className="font-medium text-gray-800">{t.name}</p>
								<p className="text-xs text-gray-500">{t.capacity} seats &middot; {t.zone}</p>
							</button>
						))}
					</div>
				)}
				<button
					type="button"
					onClick={onClose}
					className="mt-4 w-full py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200"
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
	const waitMin = minutesSince(entry.joined_at) + tick * 0;
	const waitColor =
		waitMin > 20 ? "text-red-500" : waitMin > 10 ? "text-amber-500" : "text-green-500";

	return (
		<div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-sm hover:border-gray-300">
			{/* Position badge */}
			<div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent-hover text-white flex items-center justify-center text-sm font-bold flex-shrink-0 shadow-sm">
				{position}
			</div>

			{/* Info */}
			<div className="flex-1 min-w-0">
				<p className="font-semibold text-gray-900">{entry.customer_name}</p>
				<div className="flex items-center gap-2 text-sm text-gray-500">
					{/* Party size as person icons */}
					<span className="flex items-center gap-0.5">
						{Array.from({ length: Math.min(entry.party_size, 5) }).map((_, i) => (
							<User key={i} size={12} className="text-gray-400" />
						))}
						{entry.party_size > 5 && (
							<span className="text-xs text-gray-400 ml-0.5">+{entry.party_size - 5}</span>
						)}
					</span>
					<span className="text-gray-300">&middot;</span>
					<span>{entry.phone}</span>
				</div>
			</div>

			{/* Wait time */}
			<div className="flex flex-col items-end gap-0.5 flex-shrink-0">
				<div className={`flex items-center gap-1 text-sm font-medium ${waitColor}`}>
					<Clock size={14} />
					<span>{waitMin}m</span>
				</div>
				{entry.estimated_wait_min !== null && (
					<span className="text-[10px] text-gray-400">est. {entry.estimated_wait_min}m</span>
				)}
			</div>

			{/* Actions */}
			<div className="flex gap-1.5 flex-shrink-0">
				<button
					type="button"
					onClick={onSeat}
					className="p-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 border border-green-200"
					title="Seat"
				>
					<UserCheck size={16} />
				</button>
				<button
					type="button"
					onClick={onRemove}
					className="p-2.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 border border-red-200"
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
				<div>
					<h2 className="text-2xl font-bold text-gray-900">Waitlist</h2>
					<p className="text-sm text-gray-500 mt-0.5">{waitingEntries.length} parties waiting</p>
				</div>
				<button
					type="button"
					onClick={() => setAddOpen(true)}
					className="flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-hover font-medium"
				>
					<Plus size={16} /> Add Walk-in
				</button>
			</div>

			<div className="flex-1 overflow-auto">
				{waitingEntries.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-16 text-gray-400">
						<div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
							<UserCheck size={24} className="text-gray-300" />
						</div>
						<p className="text-lg font-medium">No one waiting</p>
						<p className="text-sm mt-1">Add walk-in parties to the waitlist</p>
					</div>
				) : (
					<div className="space-y-2">
						{waitingEntries.map((entry, i) => (
							<WaitlistCard
								key={entry.id}
								entry={entry}
								position={i + 1}
								onSeat={() => setSeatEntry(entry)}
								onRemove={() => handleRemove(entry.id)}
								tick={tick}
							/>
						))}
					</div>
				)}
			</div>

			<AddToWaitlistDialog open={addOpen} onClose={() => setAddOpen(false)} />
			{seatEntry && <SeatDialog entry={seatEntry} onClose={() => setSeatEntry(null)} />}
		</div>
	);
}
