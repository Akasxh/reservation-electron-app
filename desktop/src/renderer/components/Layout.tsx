import { useOrderStore } from "@/stores/orderStore";
import { useSocketStore } from "@/stores/socketStore";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function Layout() {
	const connected = useSocketStore((s) => s.connected);
	const placedCount = useOrderStore((s) => s.orders.filter((o) => o.status === "placed").length);

	return (
		<div className="flex h-screen overflow-hidden">
			<Sidebar orderBadge={placedCount} />
			<div className="flex flex-col flex-1 overflow-hidden">
				<Header connected={connected} />
				<main className="flex-1 overflow-auto bg-gray-50 p-6">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
