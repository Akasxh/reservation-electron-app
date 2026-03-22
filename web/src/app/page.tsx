import { Button } from "@/components/ui/Button";
import {
	ArrowRight,
	CalendarDays,
	Clock,
	Mail,
	MapPin,
	Phone,
	Star,
	UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

const signatureDishes = [
	{
		name: "Truffle Risotto",
		price: "\u20B9650",
		image:
			"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80&fit=crop",
	},
	{
		name: "Wood-Fired Pizza",
		price: "\u20B9450",
		image:
			"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80&fit=crop",
	},
	{
		name: "Crème Brûlée",
		price: "\u20B9380",
		image:
			"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80&fit=crop",
	},
	{
		name: "Pan-Seared Sea Bass",
		price: "\u20B9720",
		image:
			"https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=600&q=80&fit=crop",
	},
];

export default function HomePage() {
	return (
		<div>
			{/* ── Hero Section ── */}
			<section className="relative min-h-screen overflow-hidden">
				{/* Background image */}
				<img
					src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&q=80&fit=crop"
					alt="La Maison restaurant interior"
					className="absolute inset-0 h-full w-full object-cover"
				/>
				{/* Dark overlay */}
				<div className="absolute inset-0 bg-gradient-to-b from-charcoal/80 via-charcoal/60 to-charcoal/90" />

				{/* Floating decorative elements */}
				<div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-cta/10 blur-3xl animate-float" />
				<div className="absolute bottom-32 right-16 h-48 w-48 rounded-full bg-cta/15 blur-2xl animate-float delay-300" />
				<div className="absolute top-1/2 right-1/4 h-32 w-32 rounded-full bg-cream/5 blur-2xl animate-float delay-500" />

				{/* Content */}
				<div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-4 text-center">
					<span className="animate-fade-in-up mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-sm font-medium text-cream backdrop-blur-sm border border-white/10">
						<Star size={14} className="text-cta" />
						Welcome to La Maison
					</span>

					<h1 className="animate-fade-in-up delay-100 font-display text-5xl font-extrabold leading-tight text-white sm:text-6xl lg:text-8xl">
						Experience
						<br />
						<span className="text-cta">Fine Dining</span>
					</h1>

					<p className="animate-fade-in-up delay-200 mt-6 max-w-xl text-lg text-white/70 sm:text-xl">
						Where every dish tells a story. Handcrafted flavours, exquisite
						presentation, and an ambiance that feels like home.
					</p>

					<div className="animate-fade-in-up delay-300 mt-10 flex flex-wrap justify-center gap-4">
						<Link href="/menu">
							<Button size="lg" className="shadow-lg shadow-cta/25">
								<UtensilsCrossed size={20} />
								Explore Menu
							</Button>
						</Link>
						<Link href="/reservations">
							<Button
								variant="secondary"
								size="lg"
								className="border-white/30 text-white hover:bg-white hover:text-charcoal backdrop-blur-sm"
							>
								<CalendarDays size={20} />
								Reserve a Table
							</Button>
						</Link>
					</div>

					{/* Scroll indicator */}
					<div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
						<div className="flex flex-col items-center gap-2 text-white/40">
							<span className="text-xs uppercase tracking-widest">Scroll</span>
							<div className="h-8 w-[1px] bg-gradient-to-b from-white/40 to-transparent" />
						</div>
					</div>
				</div>
			</section>

			{/* ── Signature Dishes ── */}
			<section className="bg-white py-20">
				<div className="mx-auto max-w-6xl px-4">
					<div className="text-center">
						<h2 className="font-display text-3xl font-bold text-charcoal sm:text-4xl">
							Signature Dishes
						</h2>
						<div className="mx-auto mt-3 h-1 w-16 rounded-full bg-cta" />
						<p className="mt-4 text-charcoal/60">
							Our most celebrated creations, prepared with passion and precision
						</p>
					</div>

					<div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{signatureDishes.map((dish, idx) => (
							<div
								key={dish.name}
								className={`animate-fade-in-up delay-${(idx + 1) * 100} group overflow-hidden rounded-2xl bg-cream shadow-sm hover-lift cursor-pointer`}
							>
								<div className="relative aspect-[4/3] overflow-hidden">
									<img
										src={dish.image}
										alt={dish.name}
										className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
									/>
									<div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
									<div className="absolute bottom-0 left-0 right-0 p-4">
										<h3 className="font-display text-lg font-semibold text-white">
											{dish.name}
										</h3>
										<p className="text-sm font-bold text-cta">{dish.price}</p>
									</div>
								</div>
							</div>
						))}
					</div>

					<div className="mt-10 text-center">
						<Link href="/menu">
							<Button variant="ghost" size="lg">
								Explore full menu
								<ArrowRight size={16} />
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* ── Info Cards ── */}
			<section className="mx-auto max-w-6xl px-4 py-20">
				<div className="grid gap-6 sm:grid-cols-3">
					<InfoCard
						icon={<Clock size={28} className="text-cta" />}
						title="Opening Hours"
						lines={["Mon\u2013Fri: 11 AM \u2013 11 PM", "Sat\u2013Sun: 10 AM \u2013 11:30 PM"]}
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

			{/* ── Testimonials / CTA Section ── */}
			<section className="relative overflow-hidden bg-charcoal py-20">
				{/* Decorative gradient */}
				<div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-cta/20 blur-3xl" />
				<div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-cta/10 blur-3xl" />

				<div className="relative mx-auto max-w-3xl px-4 text-center">
					<h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
						Book Your Table Tonight
					</h2>
					<p className="mx-auto mt-4 max-w-md text-white/60">
						Reserve your spot for an unforgettable dining experience. Walk-ins
						welcome, but reservations are recommended.
					</p>

					{/* Inline reservation form */}
					<div className="mt-10 mx-auto max-w-lg rounded-2xl bg-white/5 p-6 backdrop-blur-sm border border-white/10">
						<div className="grid gap-4 sm:grid-cols-2">
							<div className="flex flex-col gap-1.5">
								<label className="text-left text-xs font-medium text-white/50 uppercase tracking-wide">
									Name
								</label>
								<input
									type="text"
									placeholder="Your name"
									className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none border border-white/10 focus:border-cta transition-colors"
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-left text-xs font-medium text-white/50 uppercase tracking-wide">
									Phone
								</label>
								<input
									type="tel"
									placeholder="+91 98765 43210"
									className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none border border-white/10 focus:border-cta transition-colors"
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-left text-xs font-medium text-white/50 uppercase tracking-wide">
									Date
								</label>
								<input
									type="date"
									className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white outline-none border border-white/10 focus:border-cta transition-colors"
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-left text-xs font-medium text-white/50 uppercase tracking-wide">
									Guests
								</label>
								<select className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white outline-none border border-white/10 focus:border-cta transition-colors">
									<option value="2">2 guests</option>
									<option value="3">3 guests</option>
									<option value="4">4 guests</option>
									<option value="5">5 guests</option>
									<option value="6">6 guests</option>
								</select>
							</div>
						</div>
						<Link href="/reservations" className="mt-6 block">
							<Button size="lg" className="w-full shadow-lg shadow-cta/25">
								<CalendarDays size={20} />
								Make a Reservation
							</Button>
						</Link>
					</div>

					{/* Social proof */}
					<div className="mt-10 flex flex-wrap items-center justify-center gap-8 text-white/40">
						<div className="flex items-center gap-2">
							<div className="flex -space-x-2">
								{[1, 2, 3, 4].map((i) => (
									<div
										key={i}
										className="h-8 w-8 rounded-full bg-gradient-to-br from-cta/60 to-cta border-2 border-charcoal"
									/>
								))}
							</div>
							<span className="text-sm">500+ happy diners this month</span>
						</div>
						<div className="flex items-center gap-1.5">
							{[1, 2, 3, 4, 5].map((i) => (
								<Star
									key={i}
									size={14}
									className="fill-cta text-cta"
								/>
							))}
							<span className="ml-1 text-sm">4.9 on Google</span>
						</div>
					</div>
				</div>
			</section>

			{/* ── Newsletter ── */}
			<section className="bg-cream-dark py-16">
				<div className="mx-auto max-w-xl px-4 text-center">
					<Mail size={32} className="mx-auto mb-4 text-cta" />
					<h3 className="font-display text-xl font-bold text-charcoal">
						Stay in the Loop
					</h3>
					<p className="mt-2 text-sm text-charcoal/60">
						Get exclusive offers, new menu updates, and event invitations.
					</p>
					<div className="mt-6 flex gap-3">
						<input
							type="email"
							placeholder="your@email.com"
							className="flex-1 rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-charcoal/40 focus:border-cta focus:ring-2 focus:ring-cta/20"
						/>
						<Button>Subscribe</Button>
					</div>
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
		<div className="rounded-2xl bg-white p-6 text-center shadow-sm hover-glow border border-transparent transition-all duration-300">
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
