"use client";

import { api } from "@/lib/api";
import { useCallback, useState } from "react";
import type { CreateReservationRequest, Reservation } from "../../shared-types";

interface UseReservationResult {
	availableSlots: string[];
	isLoadingSlots: boolean;
	slotsError: string | null;
	fetchSlots: (date: string, partySize: number) => Promise<void>;
	createReservation: (data: CreateReservationRequest) => Promise<Reservation>;
	isSubmitting: boolean;
	submitError: string | null;
}

export function useReservation(): UseReservationResult {
	const [availableSlots, setAvailableSlots] = useState<string[]>([]);
	const [isLoadingSlots, setIsLoadingSlots] = useState(false);
	const [slotsError, setSlotsError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const fetchSlots = useCallback(async (date: string, partySize: number) => {
		setIsLoadingSlots(true);
		setSlotsError(null);
		try {
			const slots = await api.reservations.getAvailableSlots(date, partySize);
			setAvailableSlots(slots);
		} catch (err) {
			setSlotsError(
				err instanceof Error ? err.message : "Failed to fetch slots",
			);
			setAvailableSlots([]);
		} finally {
			setIsLoadingSlots(false);
		}
	}, []);

	const createReservation = useCallback(
		async (data: CreateReservationRequest): Promise<Reservation> => {
			setIsSubmitting(true);
			setSubmitError(null);
			try {
				return await api.reservations.create(data);
			} catch (err) {
				const msg =
					err instanceof Error ? err.message : "Failed to create reservation";
				setSubmitError(msg);
				throw err;
			} finally {
				setIsSubmitting(false);
			}
		},
		[],
	);

	return {
		availableSlots,
		isLoadingSlots,
		slotsError,
		fetchSlots,
		createReservation,
		isSubmitting,
		submitError,
	};
}
