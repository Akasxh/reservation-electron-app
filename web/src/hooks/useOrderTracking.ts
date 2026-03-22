"use client";

import { api } from "@/lib/api";
import { joinOrderRoom, leaveOrderRoom } from "@/lib/socket";
import { useCallback, useEffect, useRef, useState } from "react";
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
	const pollRef = useRef<ReturnType<typeof setInterval>>(undefined);

	const fetchOrder = useCallback(async () => {
		try {
			const data = await api.orders.get(orderId);
			setOrder(data);
			setError(null);
			return data;
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load order");
			return null;
		} finally {
			setIsLoading(false);
		}
	}, [orderId]);

	useEffect(() => {
		fetchOrder();

		// Try WebSocket first
		let wsConnected = false;
		try {
			const socket = joinOrderRoom(orderId);
			socket.on("connect", () => {
				wsConnected = true;
			});
			socket.on(
				"order:update",
				(data: {
					order_id: number;
					status: OrderStatus;
					updated_at: string;
				}) => {
					if (data.order_id === orderId) {
						setOrder((prev) =>
							prev
								? { ...prev, status: data.status, updated_at: data.updated_at }
								: prev,
						);
					}
				},
			);
		} catch {
			// WebSocket unavailable, fall through to polling
		}

		// Fallback polling every 10s
		pollRef.current = setInterval(() => {
			if (!wsConnected) {
				fetchOrder();
			}
		}, 10000);

		return () => {
			leaveOrderRoom(orderId);
			if (pollRef.current) clearInterval(pollRef.current);
		};
	}, [orderId, fetchOrder]);

	return { order, isLoading, error };
}
