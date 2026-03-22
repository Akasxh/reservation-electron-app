"use client";

import { api } from "@/lib/api";
import { joinOrderRoom, leaveOrderRoom } from "@/lib/socket";
import { useEffect, useRef, useState } from "react";
import type { Order, OrderStatus } from "../../shared-types";

interface UseOrderTrackingResult {
	order: Order | null;
	isLoading: boolean;
	error: string | null;
}

export function useOrderTracking(orderId: number): UseOrderTrackingResult {
	const [order, setOrder] = useState<Order | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const wsConnectedRef = useRef(false);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		let mounted = true;

		const fetchOrder = async () => {
			try {
				const data = await api.orders.get(orderId);
				if (mounted) {
					setOrder(data);
					setError(null);
					setIsLoading(false);
				}
			} catch (err) {
				if (mounted) {
					setError(err instanceof Error ? err.message : "Failed to load order");
					setIsLoading(false);
				}
			}
		};

		// Initial fetch
		fetchOrder();

		// Try WebSocket
		try {
			const socket = joinOrderRoom(orderId);

			socket.on("connect", () => {
				wsConnectedRef.current = true;
			});

			socket.on("disconnect", () => {
				wsConnectedRef.current = false;
			});

			socket.on(
				"order:update",
				(data: {
					order_id: number;
					status: string;
					updated_at: string;
				}) => {
					if (data.order_id === orderId && mounted) {
						setOrder((prev) =>
							prev
								? {
										...prev,
										status: data.status as OrderStatus,
										updated_at: data.updated_at,
									}
								: prev,
						);
					}
				},
			);
		} catch {
			// WebSocket unavailable
		}

		// Polling fallback — only polls when WS is not connected
		pollRef.current = setInterval(() => {
			if (!wsConnectedRef.current && mounted) {
				fetchOrder();
			}
		}, 10_000);

		return () => {
			mounted = false;
			if (pollRef.current) clearInterval(pollRef.current);
			leaveOrderRoom(orderId);
		};
	}, [orderId]);

	return { order, isLoading, error };
}
