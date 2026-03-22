"use client";

import { Button } from "@/components/ui/Button";
import {
	ArrowRight,
	CalendarDays,
	Clock,
	MapPin,
	Phone,
	UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

export default function HomePage() {
	return (
		<div>
			{/* Hero */}
			<section className="relative overflow-hidden bg-charcoal text-white">
				{/* Decorative gradient circles */}
				<div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-cta/20 blur-3xl" />
				<div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cta/10 blur-3xl" />

				<div className="relative mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center px-4 py-20 text-center">
					<span className="mb-4 inline-block rounded-full bg-cta/20 px-4 py-1.5 text-sm font-medium text-cta">
						Welcome to
					</span>
					<h1 className="font-display text-5xl font-extrabold leading-tight sm:text-6xl lg:text-7xl">
						La Maison
					</h1>
					<p className="mt-4 max-w-xl text-lg text-white/60">
						Where every dish tells a story. Experience handcrafted flavours in
						an ambiance that feels like home.
					</p>
					<div className="mt-8 flex flex-wrap justify-center gap-4">
						<Link href="/menu">
							<Button size="lg">
								<UtensilsCrossed size={20} />
								View Menu
							</Button>
						</Link>
						<Link href="/reservations">
							<Button
								variant="secondary"
								size="lg"
								className="border-white/30 text-white hover:bg-white hover:text-charcoal"
							>
								<CalendarDays size={20} />
								Reserve a Table
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Quick Info */}
			<section className="mx-auto max-w-6xl px-4 py-16">
				<div className="grid gap-6 sm:grid-cols-3">
					<InfoCard
						icon={<Clock size={28} className="text-cta" />}
						title="Opening Hours"
						lines={["Mon–Fri: 11 AM – 11 PM", "Sat–Sun: 10 AM – 11:30 PM"]}
					/>
					<InfoCard
						icon={<MapPin size={28} className="text-cta" />}
						title="Location"
						lines={["42 Flavour Street", "Gourmet District, New Delhi"]}
					/>
					<InfoCard
						icon={<Phone size={28} className="text-cta" />}
						title="Contact"
						lines={["+91 98765 43210", "hello@lamaison.in"]}
					/>
				</div>
			</section>

			{/* Featured Items */}
			<section className="bg-white py-16">
				<div className="mx-auto max-w-6xl px-4">
					<h2 className="font-display text-3xl font-bold text-charcoal text-center">
						Chef&apos;s Specials
					</h2>
					<p className="mt-2 text-center text-charcoal/60">
						Our most loved dishes, prepared with passion
					</p>
					<div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{featuredItems.map((item) => (
							<div
								key={item.name}
								className="group overflow-hidden rounded-2xl bg-cream shadow-sm transition-shadow hover:shadow-md"
							>
								<div
									className={`h-40 ${item.gradient} transition-transform group-hover:scale-105`}
								/>
								<div className="p-4">
									<h3 className="font-display font-semibold text-charcoal">
										{item.name}
									</h3>
									<p className="mt-1 text-sm text-charcoal/60">
										{item.description}
									</p>
									<p className="mt-2 font-bold text-cta">{item.price}</p>
								</div>
							</div>
						))}
					</div>
					<div className="mt-8 text-center">
						<Link href="/menu">
							<Button variant="ghost">
								Explore full menu
								<ArrowRight size={16} />
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Reservation CTA */}
			<section className="mx-auto max-w-6xl px-4 py-16">
				<div className="overflow-hidden rounded-3xl bg-charcoal p-8 text-center text-white sm:p-12">
					<h2 className="font-display text-3xl font-bold sm:text-4xl">
						Book Your Table
					</h2>
					<p className="mx-auto mt-3 max-w-md text-white/60">
						Reserve your spot for an unforgettable dining experience. Walk-ins
						welcome, but reservations are recommended.
					</p>
					<Link href="/reservations" className="mt-6 inline-block">
						<Button size="lg">
							<CalendarDays size={20} />
							Make a Reservation
						</Button>
					</Link>
				</div>
			</section>
		</div>
	);
}

function InfoCard({
	icon,
	title,
	lines,
}: {
	icon: React.ReactNode;
	title: string;
	lines: string[];
}) {
	return (
		<div className="rounded-2xl bg-white p-6 shadow-sm text-center">
			<div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cta/10">
				{icon}
			</div>
			<h3 className="font-display font-semibold text-charcoal">{title}</h3>
			{lines.map((line) => (
				<p key={line} className="mt-1 text-sm text-charcoal/60">
					{line}
				</p>
			))}
		</div>
	);
}

const featuredItems = [
	{
		name: "Truffle Risotto",
		description: "Arborio rice with black truffle and parmesan",
		price: "₹650",
		gradient: "bg-gradient-to-br from-amber-200 to-orange-300",
	},
	{
		name: "Butter Chicken",
		description: "Tender chicken in rich tomato-butter gravy",
		price: "₹450",
		gradient: "bg-gradient-to-br from-red-200 to-rose-300",
	},
	{
		name: "Mezze Platter",
		description: "Hummus, baba ganoush, falafel & warm pita",
		price: "₹380",
		gradient: "bg-gradient-to-br from-emerald-200 to-teal-300",
	},
	{
		name: "Tiramisu",
		description: "Classic Italian dessert with mascarpone",
		price: "₹320",
		gradient: "bg-gradient-to-br from-yellow-200 to-amber-300",
	},
];
