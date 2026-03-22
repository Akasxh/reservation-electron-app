import {
	CalendarDays,
	ChevronLeft,
	ChevronRight,
	LayoutDashboard,
	Map as MapIcon,
	ShoppingBag,
	Users,
	UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

interface NavItem {
	to: string;
	label: string;
	icon: React.ComponentType<{ size?: number }>;
	badge?: number;
}

const navItems: NavItem[] = [
	{ to: "/", label: "Dashboard", icon: LayoutDashboard },
	{ to: "/floor-map", label: "Floor Map", icon: MapIcon },
	{ to: "/reservations", label: "Reservations", icon: CalendarDays },
	{ to: "/waitlist", label: "Waitlist", icon: Users },
	{ to: "/orders", label: "Orders", icon: ShoppingBag },
	{ to: "/menu", label: "Menu", icon: UtensilsCrossed },
];

interface SidebarProps {
	orderBadge?: number;
}

export function Sidebar({ orderBadge }: SidebarProps) {
	const [collapsed, setCollapsed] = useState(false);

	return (
		<aside
			className={`flex flex-col bg-[#1a1a2e] text-white transition-all duration-200 ${
				collapsed ? "w-16" : "w-64"
			}`}
		>
			<div className="flex items-center justify-between px-4 h-14 border-b border-white/10">
				{!collapsed && (
					<span className="text-lg font-bold tracking-tight text-[#e94560]">Restaurant</span>
				)}
				<button
					type="button"
					onClick={() => setCollapsed(!collapsed)}
					className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
				>
					{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
				</button>
			</div>

			<nav className="flex-1 py-2 space-y-0.5">
				{navItems.map((item) => {
					const badge = item.to === "/orders" ? orderBadge : undefined;
					return (
						<NavLink
							key={item.to}
							to={item.to}
							end={item.to === "/"}
							className={({ isActive }) =>
								`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-colors ${
									isActive
										? "bg-[#e94560] text-white"
										: "text-gray-300 hover:bg-white/10 hover:text-white"
								}`
							}
						>
							<item.icon size={20} />
							{!collapsed && <span className="flex-1 text-sm font-medium">{item.label}</span>}
							{!collapsed && badge !== undefined && badge > 0 && (
								<span className="bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
									{badge}
								</span>
							)}
						</NavLink>
					);
				})}
			</nav>
		</aside>
	);
}
