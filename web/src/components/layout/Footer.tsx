import {
	Clock,
	Facebook,
	Instagram,
	MapPin,
	Phone,
	Twitter,
} from "lucide-react";
import Link from "next/link";

const socialLinks = [
	{ icon: Instagram, label: "Instagram", href: "#" },
	{ icon: Facebook, label: "Facebook", href: "#" },
	{ icon: Twitter, label: "Twitter", href: "#" },
];

const quickLinks = [
	{ label: "Menu", href: "/menu" },
	{ label: "Reservations", href: "/reservations" },
	{ label: "Track Order", href: "/track" },
];

export function Footer() {
	return (
		<footer className="bg-gradient-to-b from-charcoal to-[#111125] text-white/80">
			<div className="mx-auto max-w-6xl px-4 py-16">
				<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
					{/* Brand */}
					<div>
						<h3 className="font-display text-2xl font-bold text-white">
							La Maison
						</h3>
						<p className="mt-3 text-sm leading-relaxed text-white/50">
							Where every dish tells a story. Experience handcrafted flavours in
							an ambiance that feels like home.
						</p>
						{/* Social icons */}
						<div className="mt-5 flex gap-3">
							{socialLinks.map(({ icon: Icon, label, href }) => (
								<a
									key={label}
									href={href}
									aria-label={label}
									className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/60 transition-all duration-200 hover:bg-cta hover:text-white hover:scale-110"
								>
									<Icon size={16} />
								</a>
							))}
						</div>
					</div>

					{/* Quick Links */}
					<div>
						<h4 className="font-display font-semibold text-white mb-4">
							Quick Links
						</h4>
						<div className="flex flex-col gap-2.5">
							{quickLinks.map((link) => (
								<Link
									key={link.href}
									href={link.href}
									className="text-sm text-white/50 transition-colors hover:text-cta"
								>
									{link.label}
								</Link>
							))}
						</div>
					</div>

					{/* Contact */}
					<div>
						<h4 className="font-display font-semibold text-white mb-4">
							Contact
						</h4>
						<div className="space-y-3">
							<div className="flex gap-3">
								<MapPin
									size={16}
									className="mt-0.5 shrink-0 text-cta"
								/>
								<p className="text-sm leading-relaxed text-white/50">
									42 Flavour Street, Gourmet District
									<br />
									New Delhi, 110001
								</p>
							</div>
							<div className="flex gap-3">
								<Phone
									size={16}
									className="mt-0.5 shrink-0 text-cta"
								/>
								<div>
									<p className="text-sm text-white/50">+91 98765 43210</p>
									<p className="text-sm text-white/50">hello@lamaison.in</p>
								</div>
							</div>
						</div>
					</div>

					{/* Hours */}
					<div>
						<h4 className="font-display font-semibold text-white mb-4">
							Hours
						</h4>
						<div className="flex gap-3">
							<Clock size={16} className="mt-0.5 shrink-0 text-cta" />
							<div>
								<p className="text-sm text-white/50">
									Mon&ndash;Fri: 11:00 AM &ndash; 11:00 PM
								</p>
								<p className="text-sm text-white/50">
									Sat&ndash;Sun: 10:00 AM &ndash; 11:30 PM
								</p>
							</div>
						</div>

						{/* Newsletter */}
						<div className="mt-6">
							<p className="text-xs font-medium text-white/40 uppercase tracking-wide mb-2">
								Newsletter
							</p>
							<div className="flex gap-2">
								<input
									type="email"
									placeholder="your@email.com"
									className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none border border-white/10 focus:border-cta transition-colors"
								/>
								<button className="rounded-lg bg-cta px-3 py-2 text-sm font-medium text-white transition-all hover:bg-cta-dark hover:shadow-lg hover:shadow-cta/25">
									Go
								</button>
							</div>
						</div>
					</div>
				</div>

				<div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/30">
					<p>&copy; {new Date().getFullYear()} La Maison. All rights reserved.</p>
					<p>
						Crafted with care in New Delhi
					</p>
				</div>
			</div>
		</footer>
	);
}
