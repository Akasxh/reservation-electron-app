import type { ReactNode } from "react";

type BadgeVariant = "default" | "success" | "warning" | "error" | "cta";

interface BadgeProps {
	variant?: BadgeVariant;
	children: ReactNode;
	className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
	default: "bg-charcoal/10 text-charcoal",
	success: "bg-success/15 text-success",
	warning: "bg-warning/15 text-warning",
	error: "bg-error/15 text-error",
	cta: "bg-cta/15 text-cta",
};

export function Badge({
	variant = "default",
	children,
	className = "",
}: BadgeProps) {
	return (
		<span
			className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variantStyles[variant]} ${className}`}
		>
			{children}
		</span>
	);
}
