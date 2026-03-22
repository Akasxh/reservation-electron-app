import { Layout } from "@/components/Layout";
import { ToastContainer } from "@/components/Toast";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { DashboardPage } from "@/pages/DashboardPage";
import { FloorMapPage } from "@/pages/FloorMapPage";
import { MenuPage } from "@/pages/MenuPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ReservationsPage } from "@/pages/ReservationsPage";
import { WaitlistPage } from "@/pages/WaitlistPage";
import { useOrderStore } from "@/stores/orderStore";
import { useReservationStore } from "@/stores/reservationStore";
import { useSocketStore } from "@/stores/socketStore";
import { useTableStore } from "@/stores/tableStore";
import { useWaitlistStore } from "@/stores/waitlistStore";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: 1,
			staleTime: 30_000,
		},
	},
});

function StoreInitializer() {
	const initSocket = useSocketStore((s) => s.init);
	const initTables = useTableStore((s) => s.init);
	const initReservations = useReservationStore((s) => s.init);
	const initWaitlist = useWaitlistStore((s) => s.init);
	const initOrders = useOrderStore((s) => s.init);

	useEffect(() => {
		const cleanups = [initSocket(), initTables(), initReservations(), initWaitlist(), initOrders()];

		connectSocket();

		return () => {
			for (const cleanup of cleanups) cleanup();
			disconnectSocket();
		};
	}, []);

	return null;
}

export function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<BrowserRouter>
				<StoreInitializer />
				<Routes>
					<Route element={<Layout />}>
						<Route path="/" element={<DashboardPage />} />
						<Route path="/floor-map" element={<FloorMapPage />} />
						<Route path="/reservations" element={<ReservationsPage />} />
						<Route path="/waitlist" element={<WaitlistPage />} />
						<Route path="/orders" element={<OrdersPage />} />
						<Route path="/menu" element={<MenuPage />} />
					</Route>
				</Routes>
				<ToastContainer />
			</BrowserRouter>
		</QueryClientProvider>
	);
}
