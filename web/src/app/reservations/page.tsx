"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { useReservation } from "@/hooks/useReservation";
import { CalendarDays, Check, Download, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Reservation } from "../../../shared-types";

function getNextDays(count: number): string[] {
	const days: string[] = [];
	const today = new Date();
	for (let i = 0; i < count; i++) {
		const d = new Date(today);
		d.setDate(today.getDate() + i);
		days.push(d.toISOString().split("T")[0]);
	}
	return days;
}

function formatDayLabel(iso: string): {
	day: string;
	date: string;
	weekday: string;
	month: string;
} {
	const d = new Date(`${iso}T00:00:00`);
	return {
		day: d.getDate().toString(),
		date: iso,
		weekday: d.toLocaleDateString("en-IN", { weekday: "short" }),
		month: d.toLocaleDateString("en-IN", { month: "short" }),
	};
}

export default function ReservationsPage() {
	const {
		availableSlots,
		isLoadingSlots,
		slotsError,
		fetchSlots,
		createReservation,
		isSubmitting,
		submitError,
	} = useReservation();
	const { showToast } = useToast();

	const dates = useMemo(() => getNextDays(14), []);
	const [partySize, setPartySize] = useState(2);
	const [selectedDate, setSelectedDate] = useState(dates[0]);
	const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [notes, setNotes] = useState("");
	const [confirmed, setConfirmed] = useState<Reservation | null>(null);
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		fetchSlots(selectedDate, partySize);
		setSelectedSlot(null);
	}, [selectedDate, partySize, fetchSlots]);

	const handleSubmit = async () => {
		const errs: Record<string, string> = {};
		if (!name.trim()) errs.name = "Required";
		if (!phone.trim() || !/^\d{10}$/.test(phone.trim()))
			errs.phone = "Valid 10-digit phone required";
		if (!selectedSlot) errs.slot = "Select a time slot";
		setErrors(errs);
		if (Object.keys(errs).length > 0) return;

		try {
			const reservation = await createReservation({
				customer_name: name.trim(),
				phone: phone.trim(),
				party_size: partySize,
				datetime: selectedSlot.includes("T") ? selectedSlot : `${selectedDate}T${selectedSlot}`,
				notes: notes.trim() || undefined,
			});
			setConfirmed(reservation);
			showToast("Reservation confirmed!", "success");
		} catch {
			showToast(submitError || "Failed to create reservation", "error");
		}
	};

	const generateICS = () => {
		if (!confirmed) return;
		const dt = new Date(confirmed.datetime);
		const end = new Date(dt.getTime() + confirmed.duration_min * 60000);
		const fmt = (d: Date) =>
			d
				.toISOString()
				.replace(/[-:]/g, "")
				.replace(/\.\d{3}/, "");

		const ics = [
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"BEGIN:VEVENT",
			`DTSTART:${fmt(dt)}`,
			`DTEND:${fmt(end)}`,
			"SUMMARY:Dinner at La Maison",
			`DESCRIPTION:Party of ${confirmed.party_size}${confirmed.notes ? ` - ${confirmed.notes}` : ""}`,
			"LOCATION:42 Flavour Street, Gourmet District, New Delhi",
			"END:VEVENT",
			"END:VCALENDAR",
		].join("\r\n");

		const blob = new Blob([ics], { type: "text/calendar" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "reservation.ics";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	// Confirmed state
	if (confirmed) {
		const dt = new Date(confirmed.datetime);
		return (
			<div className="mx-auto max-w-lg px-4 py-16 text-center">
				<div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 animate-scale-in">
					<Check size={40} className="text-success" />
				</div>
				<h1 className="font-display text-2xl font-bold text-charcoal animate-fade-in-up">
					Reservation Confirmed!
				</h1>
				<div className="mt-6 rounded-2xl bg-white p-6 shadow-sm text-left space-y-3 animate-fade-in-up delay-100">
					<div className="flex justify-between">
						<span className="text-charcoal/60">Name</span>
						<span className="font-medium">{confirmed.customer_name}</span>
					</div>
					<div className="flex justify-between">
						<span className="text-charcoal/60">Date</span>
						<span className="font-medium">
							{dt.toLocaleDateString("en-IN", {
								weekday: "long",
								day: "numeric",
								month: "long",
							})}
						</span>
					</div>
					<div className="flex justify-between">
						<span className="text-charcoal/60">Time</span>
						<span className="font-medium">
							{dt.toLocaleTimeString("en-IN", {
								hour: "2-digit",
								minute: "2-digit",
								hour12: true,
							})}
						</span>
					</div>
					<div className="flex justify-between">
						<span className="text-charcoal/60">Party size</span>
						<span className="font-medium">{confirmed.party_size} guests</span>
					</div>
					{confirmed.notes && (
						<div className="flex justify-between">
							<span className="text-charcoal/60">Notes</span>
							<span className="font-medium">{confirmed.notes}</span>
						</div>
					)}
				</div>
				<Button onClick={generateICS} variant="secondary" className="mt-6">
					<Download size={16} />
					Add to Calendar
				</Button>
			</div>
		);
	}

	return (
		<div>
			{/* Hero Banner */}
			<section className="relative h-48 sm:h-56 overflow-hidden">
				<img
					src="https://images.unsplash.com/photo-1550966871-3ed3cdb51f3a?w=1920&q=80&fit=crop"
					alt="Elegant table setting"
					className="absolute inset-0 h-full w-full object-cover"
				/>
				<div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 to-charcoal/50" />
				<div className="relative flex h-full flex-col items-center justify-center text-center">
					<h1 className="animate-fade-in-up font-display text-4xl font-extrabold text-white sm:text-5xl">
						Reserve a Table
					</h1>
					<p className="animate-fade-in-up delay-100 mt-2 text-white/70">
						Choose your party size, date, and preferred time
					</p>
				</div>
			</section>

			<div className="mx-auto max-w-2xl px-4 py-8">
				{/* Party size */}
				<section className="mb-8 animate-fade-in-up">
					<h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						<Users size={16} />
						Party Size
					</h2>
					<div className="flex flex-wrap gap-2">
						{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
							<button
								key={n}
								onClick={() => setPartySize(n)}
								className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 ${
									partySize === n
										? "bg-cta text-white shadow-lg shadow-cta/25 scale-110"
										: "bg-white text-charcoal border border-charcoal/10 hover:border-cta hover:shadow-md"
								}`}
							>
								{n}
							</button>
						))}
					</div>
				</section>

				{/* Date picker */}
				<section className="mb-8 animate-fade-in-up delay-100">
					<h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						<CalendarDays size={16} />
						Select Date
					</h2>
					<div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
						{dates.map((d) => {
							const info = formatDayLabel(d);
							const isToday = d === dates[0];
							return (
								<button
									key={d}
									onClick={() => setSelectedDate(d)}
									className={`flex shrink-0 flex-col items-center rounded-xl px-4 py-3 transition-all duration-200 ${
										selectedDate === d
											? "bg-cta text-white shadow-lg shadow-cta/25 scale-105"
											: "bg-white text-charcoal border border-charcoal/10 hover:border-cta hover:shadow-md"
									}`}
								>
									<span className="text-[10px] opacity-70 uppercase">
										{isToday ? "Today" : info.weekday}
									</span>
									<span className="text-lg font-bold">{info.day}</span>
									<span className="text-[10px] opacity-50">{info.month}</span>
								</button>
							);
						})}
					</div>
				</section>

				{/* Time slots */}
				<section className="mb-8 animate-fade-in-up delay-200">
					<h2 className="mb-3 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						Available Times
					</h2>
					{isLoadingSlots ? (
						<div className="flex justify-center py-8">
							<Spinner />
						</div>
					) : slotsError ? (
						<p className="py-4 text-center text-error text-sm">{slotsError}</p>
					) : availableSlots.length === 0 ? (
						<div className="rounded-xl bg-white p-6 text-center text-charcoal/50">
							No tables available for this date and party size. Try another
							date.
						</div>
					) : (
						<div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
							{availableSlots.map((slot) => (
								<button
									key={slot}
									onClick={() => setSelectedSlot(slot)}
									className={`rounded-xl py-3 text-sm font-medium transition-all duration-200 ${
										selectedSlot === slot
											? "bg-cta text-white shadow-lg shadow-cta/25"
											: "bg-white text-charcoal border border-charcoal/10 hover:border-cta hover-glow"
									}`}
								>
									{slot}
								</button>
							))}
						</div>
					)}
					{errors.slot && (
						<p className="mt-2 text-sm text-error">{errors.slot}</p>
					)}
				</section>

				{/* Contact info */}
				<section className="mb-8 animate-fade-in-up delay-300">
					<h2 className="mb-3 text-sm font-medium text-charcoal/60 uppercase tracking-wide">
						Your Details
					</h2>
					<div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
						<Input
							label="Name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Your name"
							error={errors.name}
						/>
						<Input
							label="Phone"
							type="tel"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
							placeholder="10-digit mobile number"
							error={errors.phone}
						/>
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="notes"
								className="text-sm font-medium text-charcoal/70"
							>
								Special Requests (optional)
							</label>
							<textarea
								id="notes"
								value={notes}
								onChange={(e) => setNotes(e.target.value)}
								placeholder="Birthday celebration, dietary requirements..."
								rows={3}
								className="rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 text-charcoal outline-none transition-colors placeholder:text-warm-gray focus:border-cta focus:ring-2 focus:ring-cta/20 resize-none"
							/>
						</div>
					</div>
				</section>

				{/* Submit */}
				<Button
					onClick={handleSubmit}
					isLoading={isSubmitting}
					disabled={!selectedSlot}
					className="w-full"
					size="lg"
				>
					Confirm Reservation
				</Button>
			</div>
		</div>
	);
}
