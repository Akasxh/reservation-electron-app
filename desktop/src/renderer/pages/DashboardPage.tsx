import { api } from "@/lib/api";
import { useEffect, useState } from "react";

interface DashboardStats {
	reservations_today: number;
	waitlist_length: number;
	active_orders: number;
	revenue_today: number;
	conversion_rate: number;
	avg_wait_min: number;
}

function StatCard({
	label,
	value,
	suffix,
}: { label: string; value: string | number; suffix?: string }) {
	return (
		<div className="bg-white rounded-xl border border-gray-200 p-6">
			<p className="text-sm text-gray-500 mb-1">{label}</p>
			<p className="text-3xl font-bold text-gray-900">
				{value}
				{suffix && <span className="text-lg font-normal text-gray-400 ml-1">{suffix}</span>}
			</p>
		</div>
	);
}

export function DashboardPage() {
	const [stats, setStats] = useState<DashboardStats | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchStats = async () => {
			try {
				const data = await api.dashboard.stats();
				setStats(data);
				setError(null);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load stats");
			} finally {
				setLoading(false);
			}
		};

		fetchStats();
		const interval = setInterval(fetchStats, 30_000);
		return () => clearInterval(interval);
	}, []);

	if (loading) {
		return (
			<div>
				<h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
				<div className="grid grid-cols-3 gap-4">
					{Array.from({ length: 6 }).map((_, i) => (
						<div
							key={`skeleton-${i}`}
							className="bg-white rounded-xl border border-gray-200 p-6 h-28 animate-pulse"
						/>
					))}
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div>
				<h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
				<div className="text-center py-12 text-gray-400">
					<p className="text-lg">Could not load dashboard</p>
					<p className="text-sm mt-1">{error}</p>
					<p className="text-xs mt-2">
						The dashboard endpoint may not be available yet. Stats will auto-refresh every 30s.
					</p>
				</div>
			</div>
		);
	}

	if (!stats) return null;

	return (
		<div>
			<h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
			<div className="grid grid-cols-3 gap-4">
				<StatCard label="Today's Reservations" value={stats.reservations_today} />
				<StatCard label="Waitlist" value={stats.waitlist_length} suffix="parties" />
				<StatCard label="Active Orders" value={stats.active_orders} />
				<StatCard
					label="Today's Revenue"
					value={`₹${(stats.revenue_today / 100).toLocaleString()}`}
				/>
				<StatCard
					label="Waitlist Conversion"
					value={`${Math.round(stats.conversion_rate * 100)}%`}
				/>
				<StatCard label="Avg Wait Time" value={stats.avg_wait_min} suffix="min" />
			</div>
		</div>
	);
}
