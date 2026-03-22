import { Clock, MapPin, Phone } from "lucide-react";

export function Footer() {
	return (
		<footer className="border-t border-charcoal/10 bg-charcoal text-white/80">
			<div className="mx-auto max-w-6xl px-4 py-12">
				<div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
					{/* Address */}
					<div className="flex gap-3">
						<MapPin size={20} className="mt-0.5 shrink-0 text-cta" />
						<div>
							<h4 className="font-display font-semibold text-white">
								Location
							</h4>
							<p className="mt-1 text-sm leading-relaxed">
								42 Flavour Street, Gourmet District
								<br />
								New Delhi, 110001
							</p>
						</div>
					</div>

					{/* Phone */}
					<div className="flex gap-3">
						<Phone size={20} className="mt-0.5 shrink-0 text-cta" />
						<div>
							<h4 className="font-display font-semibold text-white">Contact</h4>
							<p className="mt-1 text-sm">+91 98765 43210</p>
							<p className="text-sm">hello@lamaison.in</p>
						</div>
					</div>

					{/* Hours */}
					<div className="flex gap-3">
						<Clock size={20} className="mt-0.5 shrink-0 text-cta" />
						<div>
							<h4 className="font-display font-semibold text-white">Hours</h4>
							<p className="mt-1 text-sm">Mon–Fri: 11:00 AM – 11:00 PM</p>
							<p className="text-sm">Sat–Sun: 10:00 AM – 11:30 PM</p>
						</div>
					</div>
				</div>

				<div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-white/40">
					&copy; {new Date().getFullYear()} La Maison. All rights reserved.
				</div>
			</div>
		</footer>
	);
}
