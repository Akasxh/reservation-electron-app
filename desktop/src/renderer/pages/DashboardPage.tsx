import { api } from "@/lib/api";
import {
	CalendarDays,
	Clock,
	DollarSign,
	Percent,
	ShoppingBag,
	TrendingDown,
	TrendingUp,
	Users,
} from "lucide-react";
import { useEffect, useState } from "react";

interface DashboardStats {
	reservations_today: number;
	waitlist_length: number;
	active_orders: number;
	revenue_today: number;
	conversion_rate: number;
	avg_wait_min: number;
}

interface StatCardProps {
	label: string;
	value: string | number;
	suffix?: string;
	icon: React.ComponentType<{ size?: number; className?: string }>;
	color: string;
	borderColor: string;
	trend?: { value: number; positive: boolean };
}

function StatCard({ label, value, suffix, icon: Icon, color, borderColor, trend }: StatCardProps) {
	return (
		<div className={`bg-white rounded-xl border border-gray-200 p-5 border-l-4 ${borderColor}`}>
			<div className="flex items-start justify-between mb-3">
				<div className={`p-2 rounded-lg ${color}`}>
					<Icon size={18} className="text-white" />
				</div>
				{trend && (
					<div
						className={`flex items-center gap-0.5 text-xs font-medium ${
							trend.positive ? "text-green-600" : "text-red-500"
						}`}
					>
						{trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
						<span>{Math.abs(trend.value)}%</span>
					</div>
				)}
			</div>
			<p className="text-2xl font-bold text-gray-900">
				{value}
				{suffix && <span className="text-sm font-normal text-gray-400 ml-1">{suffix}</span>}
			</p>
			<p className="text-xs text-gray-500 mt-1">{label}</p>
		</div>
	);
}

function MiniBarChart() {
	const bars = [65, 80, 45, 90, 70, 85, 95];
	const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

	return (
		<div className="bg-white rounded-xl border border-gray-200 p-5">
			<h3 className="text-sm font-semibold text-gray-700 mb-1">Orders This Week</h3>
			<p className="text-xs text-gray-400 mb-4">Daily order volume</p>
			<div className="flex items-end gap-2 h-20">
				{bars.map((h, i) => (
					<div key={days[i]} className="flex-1 flex flex-col items-center gap-1">
						<div
							className="w-full bg-accent/80 rounded-t hover:bg-accent transition-colors"
							style={{ height: `${h}%` }}
						/>
						<span className="text-[10px] text-gray-400">{days[i]}</span>
					</div>
				))}
			</div>
		</div>
	);
}

function PeakHoursHeatmap() {
	const hours = ["10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p"];
	const intensity = [0.1, 0.2, 0.8, 0.9, 0.5, 0.2, 0.15, 0.4, 0.85, 0.95, 0.7, 0.3];

	return (
		<div className="bg-white rounded-xl border border-gray-200 p-5">
			<h3 className="text-sm font-semibold text-gray-700 mb-1">Peak Hours</h3>
			<p className="text-xs text-gray-400 mb-4">Reservation density by hour</p>
			<div className="flex gap-1.5">
				{hours.map((h, i) => (
					<div key={h} className="flex-1 flex flex-col items-center gap-1">
						<div
							className="w-full h-10 rounded"
							style={{
								backgroundColor: `rgba(233, 69, 96, ${intensity[i]})`,
							}}
						/>
						<span className="text-[10px] text-gray-400">{h}</span>
					</div>
				))}
			</div>
			<div className="flex items-center justify-end gap-2 mt-3">
				<span className="text-[10px] text-gray-400">Low</span>
				<div className="flex gap-0.5">
					{[0.15, 0.35, 0.55, 0.75, 0.95].map((op) => (
						<div
							key={op}
							className="w-4 h-2.5 rounded-sm"
							style={{ backgroundColor: `rgba(233, 69, 96, ${op})` }}
						/>
					))}
				</div>
				<span className="text-[10px] text-gray-400">High</span>
			</div>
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

			{/* Stats grid */}
			<div className="grid grid-cols-3 gap-4 mb-6">
				<StatCard
					label="Today's Reservations"
					value={stats.reservations_today}
					icon={CalendarDays}
					color="bg-blue-500"
					borderColor="border-l-blue-500"
					trend={{ value: 12, positive: true }}
				/>
				<StatCard
					label="Waitlist"
					value={stats.waitlist_length}
					suffix="parties"
					icon={Users}
					color="bg-amber-500"
					borderColor="border-l-amber-500"
				/>
				<StatCard
					label="Active Orders"
					value={stats.active_orders}
					icon={ShoppingBag}
					color="bg-indigo-500"
					borderColor="border-l-indigo-500"
					trend={{ value: 8, positive: true }}
				/>
				<StatCard
					label="Today's Revenue"
					value={`₹${(stats.revenue_today / 100).toLocaleString()}`}
					icon={DollarSign}
					color="bg-green-500"
					borderColor="border-l-green-500"
					trend={{ value: 5, positive: true }}
				/>
				<StatCard
					label="Waitlist Conversion"
					value={`${Math.round(stats.conversion_rate * 100)}%`}
					icon={Percent}
					color="bg-purple-500"
					borderColor="border-l-purple-500"
					trend={{ value: 3, positive: false }}
				/>
				<StatCard
					label="Avg Wait Time"
					value={stats.avg_wait_min}
					suffix="min"
					icon={Clock}
					color="bg-rose-500"
					borderColor="border-l-rose-500"
				/>
			</div>

			{/* Charts row */}
			<div className="grid grid-cols-2 gap-4">
				<MiniBarChart />
				<PeakHoursHeatmap />
			</div>
		</div>
	);
}
