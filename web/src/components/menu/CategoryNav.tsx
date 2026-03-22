"use client";

import type { MenuCategory } from "../../../shared-types";

interface CategoryNavProps {
	categories: MenuCategory[];
	activeId: number | null;
	onSelect: (id: number | null) => void;
}

export function CategoryNav({
	categories,
	activeId,
	onSelect,
}: CategoryNavProps) {
	return (
		<div className="sticky top-16 z-30 border-b border-charcoal/10 bg-cream/95 backdrop-blur-sm">
			<div className="mx-auto max-w-6xl px-4">
				<div className="hide-scrollbar flex gap-2 overflow-x-auto py-3">
					<button
						onClick={() => onSelect(null)}
						className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
							activeId === null
								? "bg-cta text-white"
								: "bg-white text-charcoal/70 hover:bg-charcoal/5"
						}`}
					>
						All
					</button>
					{categories.map((cat) => (
						<button
							key={cat.id}
							onClick={() => onSelect(cat.id)}
							className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
								activeId === cat.id
									? "bg-cta text-white"
									: "bg-white text-charcoal/70 hover:bg-charcoal/5"
							}`}
						>
							{cat.name}
						</button>
					))}
				</div>
			</div>
		</div>
	);
}
