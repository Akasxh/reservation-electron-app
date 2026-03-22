"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	children: ReactNode;
	isLoading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
	primary: "bg-cta text-white hover:bg-cta-dark active:scale-[0.98] shadow-sm",
	secondary:
		"border-2 border-charcoal text-charcoal hover:bg-charcoal hover:text-white",
	ghost: "text-charcoal hover:bg-charcoal/5",
};

const sizeStyles: Record<ButtonSize, string> = {
	sm: "px-3 py-1.5 text-sm",
	md: "px-5 py-2.5 text-base",
	lg: "px-7 py-3.5 text-lg",
};

export function Button({
	variant = "primary",
	size = "md",
	children,
	isLoading,
	disabled,
	className = "",
	...props
}: ButtonProps) {
	return (
		<button
			className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
			disabled={disabled || isLoading}
			{...props}
		>
			{isLoading && (
				<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
			)}
			{children}
		</button>
	);
}
