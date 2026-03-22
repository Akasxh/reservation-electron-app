"use client";

import { CalendarDays, Truck, UtensilsCrossed, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

interface MobileNavProps {
	isOpen: boolean;
	onClose: () => void;
}

const links = [
	{ href: "/menu", label: "Menu", icon: UtensilsCrossed },
	{ href: "/reservations", label: "Reserve a Table", icon: CalendarDays },
	{ href: "/track", label: "Track Order", icon: Truck },
];

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = "hidden";
			return () => {
				document.body.style.overflow = "";
			};
		}
	}, [isOpen]);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 animate-fade-in md:hidden">
			<div
				className="absolute inset-0 bg-black/50"
				onClick={onClose}
				onKeyDown={() => {}}
			/>
			<nav className="absolute right-0 top-0 h-full w-72 bg-white p-6 shadow-xl animate-slide-up">
				<div className="flex justify-between items-center mb-8">
					<span className="font-display text-lg font-bold text-charcoal">
						La Maison
					</span>
					<button
						onClick={onClose}
						className="rounded-full p-1.5 hover:bg-charcoal/5"
						aria-label="Close"
					>
						<X size={20} />
					</button>
				</div>
				<div className="flex flex-col gap-2">
					{links.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							onClick={onClose}
							className="flex items-center gap-3 rounded-xl px-4 py-3 text-charcoal/80 hover:bg-cream transition-colors"
						>
							<link.icon size={20} />
							<span className="font-medium">{link.label}</span>
						</Link>
					))}
				</div>
			</nav>
		</div>
	);
}
