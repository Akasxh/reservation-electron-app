"use client";

import { useCart } from "@/hooks/useCart";
import { Menu, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MobileNav } from "./MobileNav";

const navLinks = [
	{ href: "/menu", label: "Menu" },
	{ href: "/reservations", label: "Reserve" },
	{ href: "/track", label: "Track Order" },
];

export function Header() {
	const [mobileOpen, setMobileOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const { itemCount } = useCart();

	useEffect(() => {
		const handleScroll = () => {
			setScrolled(window.scrollY > 20);
		};
		window.addEventListener("scroll", handleScroll, { passive: true });
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	return (
		<>
			<header
				className={`sticky top-0 z-40 transition-all duration-300 ${
					scrolled
						? "border-b border-charcoal/10 bg-white/80 backdrop-blur-xl shadow-sm"
						: "bg-transparent"
				}`}
			>
				<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
					{/* Logo */}
					<Link
						href="/"
						className={`font-display text-xl font-bold transition-colors duration-300 ${
							scrolled ? "text-charcoal" : "text-charcoal"
						}`}
					>
						La Maison
					</Link>

					{/* Desktop nav */}
					<nav className="hidden items-center gap-8 md:flex">
						{navLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className="relative text-sm font-medium text-charcoal/70 transition-colors hover:text-cta after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-0 after:bg-cta after:transition-all after:duration-300 hover:after:w-full"
							>
								{link.label}
							</Link>
						))}
					</nav>

					{/* Right side */}
					<div className="flex items-center gap-3">
						<Link
							href="/checkout"
							className="relative rounded-full p-2 hover:bg-charcoal/5 transition-all duration-200"
							aria-label="Cart"
						>
							<ShoppingBag size={22} className="text-charcoal" />
							{itemCount > 0 && (
								<span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-cta text-[11px] font-bold text-white animate-scale-in">
									{itemCount > 9 ? "9+" : itemCount}
								</span>
							)}
						</Link>
						<button
							className="rounded-full p-2 hover:bg-charcoal/5 transition-colors md:hidden"
							onClick={() => setMobileOpen(true)}
							aria-label="Open menu"
						>
							<Menu size={22} />
						</button>
					</div>
				</div>
			</header>
			<MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
		</>
	);
}
