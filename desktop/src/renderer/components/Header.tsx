import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const PAGE_NAMES: Record<string, string> = {
	"/": "Dashboard",
	"/floor-map": "Floor Map",
	"/reservations": "Reservations",
	"/waitlist": "Waitlist",
	"/orders": "Orders",
	"/menu": "Menu",
};

interface HeaderProps {
	connected: boolean;
}

export function Header({ connected }: HeaderProps) {
	const location = useLocation();
	const pageName = PAGE_NAMES[location.pathname] ?? "Page";

	const [time, setTime] = useState(() => new Date());

	useEffect(() => {
		const interval = setInterval(() => setTime(new Date()), 60_000);
		return () => clearInterval(interval);
	}, []);

	const formattedTime = time.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});

	const formattedDate = time.toLocaleDateString([], {
		weekday: "short",
		month: "short",
		day: "numeric",
	});

	return (
		<header className="flex items-center justify-between h-14 px-6 border-b border-gray-200 bg-white shadow-sm">
			{/* Breadcrumb */}
			<div className="flex items-center gap-2 text-sm">
				<span className="text-gray-400">RestoPOS</span>
				<span className="text-gray-300">/</span>
				<span className="font-medium text-gray-800">{pageName}</span>
			</div>

			{/* Right side */}
			<div className="flex items-center gap-4">
				{/* Time */}
				<div className="text-right text-xs leading-tight">
					<p className="font-medium text-gray-700">{formattedTime}</p>
					<p className="text-gray-400">{formattedDate}</p>
				</div>

				{/* Separator */}
				<div className="w-px h-6 bg-gray-200" />

				{/* Connection indicator */}
				<div className="flex items-center gap-2 text-sm text-gray-500">
					<span
						className={`w-2 h-2 rounded-full ${
							connected
								? "bg-green-500 animate-pulse-dot"
								: "bg-red-500"
						}`}
					/>
					<span className={connected ? "text-green-600" : "text-red-500"}>
						{connected ? "Live" : "Offline"}
					</span>
				</div>
			</div>
		</header>
	);
}
