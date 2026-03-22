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
	group?: "main" | "operations";
}

const navItems: NavItem[] = [
	{ to: "/", label: "Dashboard", icon: LayoutDashboard, group: "main" },
	{ to: "/floor-map", label: "Floor Map", icon: MapIcon, group: "main" },
	{ to: "/reservations", label: "Reservations", icon: CalendarDays, group: "operations" },
	{ to: "/waitlist", label: "Waitlist", icon: Users, group: "operations" },
	{ to: "/orders", label: "Orders", icon: ShoppingBag, group: "operations" },
	{ to: "/menu", label: "Menu", icon: UtensilsCrossed, group: "operations" },
];

interface SidebarProps {
	orderBadge?: number;
}

export function Sidebar({ orderBadge }: SidebarProps) {
	const [collapsed, setCollapsed] = useState(false);

	const mainItems = navItems.filter((i) => i.group === "main");
	const opsItems = navItems.filter((i) => i.group === "operations");

	const renderItem = (item: NavItem) => {
		const badge = item.to === "/orders" ? orderBadge : undefined;
		return (
			<NavLink
				key={item.to}
				to={item.to}
				end={item.to === "/"}
				className={({ isActive }) =>
					`group relative flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg ${
						isActive
							? "bg-white/10 text-white"
							: "text-gray-400 hover:bg-white/5 hover:text-gray-200"
					}`
				}
			>
				{({ isActive }) => (
					<>
						{isActive && (
							<span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-accent rounded-r-full" />
						)}
						<item.icon size={20} />
						{!collapsed && (
							<span className="flex-1 text-sm font-medium">{item.label}</span>
						)}
						{!collapsed && badge !== undefined && badge > 0 && (
							<span className="bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
								{badge}
							</span>
						)}
						{collapsed && badge !== undefined && badge > 0 && (
							<span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
								{badge > 9 ? "9+" : badge}
							</span>
						)}
						{collapsed && (
							<span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 shadow-lg">
								{item.label}
							</span>
						)}
					</>
				)}
			</NavLink>
		);
	};

	return (
		<aside
			className={`flex flex-col bg-gradient-to-b from-[#1a1a2e] to-[#12121f] text-white transition-all duration-200 ${
				collapsed ? "w-16" : "w-60"
			}`}
		>
			{/* Logo area */}
			<div className="flex items-center justify-between px-4 h-14 border-b border-white/10">
				{!collapsed && (
					<div className="flex items-center gap-2">
						<div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
							<UtensilsCrossed size={14} className="text-white" />
						</div>
						<span className="text-base font-bold tracking-tight text-white">
							Resto<span className="text-accent">POS</span>
						</span>
					</div>
				)}
				{collapsed && (
					<div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center mx-auto">
						<UtensilsCrossed size={14} className="text-white" />
					</div>
				)}
				<button
					type="button"
					onClick={() => setCollapsed(!collapsed)}
					className={`p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white ${collapsed ? "hidden" : ""}`}
				>
					{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
				</button>
			</div>

			{/* Navigation */}
			<nav className="flex-1 py-3">
				{!collapsed && (
					<p className="px-5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
						Overview
					</p>
				)}
				<div className="space-y-0.5">
					{mainItems.map(renderItem)}
				</div>

				{/* Divider */}
				<div className="mx-4 my-3 border-t border-white/10" />

				{!collapsed && (
					<p className="px-5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
						Operations
					</p>
				)}
				<div className="space-y-0.5">
					{opsItems.map(renderItem)}
				</div>
			</nav>

			{/* Collapse toggle at bottom when collapsed */}
			{collapsed && (
				<div className="pb-3 flex justify-center">
					<button
						type="button"
						onClick={() => setCollapsed(false)}
						className="p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white"
					>
						<ChevronRight size={16} />
					</button>
				</div>
			)}
		</aside>
	);
}
