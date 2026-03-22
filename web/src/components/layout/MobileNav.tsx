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
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
				onClick={onClose}
				onKeyDown={() => {}}
			/>
			<nav className="absolute right-0 top-0 h-full w-72 bg-white p-6 shadow-2xl animate-slide-in-right">
				<div className="flex justify-between items-center mb-8">
					<span className="font-display text-lg font-bold text-charcoal">
						La Maison
					</span>
					<button
						onClick={onClose}
						className="rounded-full p-1.5 hover:bg-charcoal/5 transition-colors"
						aria-label="Close"
					>
						<X size={20} />
					</button>
				</div>
				<div className="flex flex-col gap-1">
					{links.map((link, idx) => (
						<Link
							key={link.href}
							href={link.href}
							onClick={onClose}
							className={`animate-fade-in-up delay-${(idx + 1) * 100} flex items-center gap-3 rounded-xl px-4 py-3.5 text-charcoal/80 hover:bg-cream hover:text-cta transition-all duration-200`}
						>
							<link.icon size={20} />
							<span className="font-medium">{link.label}</span>
						</Link>
					))}
				</div>

				{/* Bottom section */}
				<div className="absolute bottom-8 left-6 right-6">
					<div className="rounded-xl bg-cream p-4 text-center">
						<p className="text-xs text-charcoal/50">Open daily</p>
						<p className="text-sm font-medium text-charcoal">
							11 AM &ndash; 11 PM
						</p>
					</div>
				</div>
			</nav>
		</div>
	);
}
