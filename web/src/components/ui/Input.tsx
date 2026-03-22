"use client";

import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	error?: string;
}

export function Input({
	label,
	error,
	id,
	className = "",
	...props
}: InputProps) {
	const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

	return (
		<div className="flex flex-col gap-1.5">
			{label && (
				<label
					htmlFor={inputId}
					className="text-sm font-medium text-charcoal/70"
				>
					{label}
				</label>
			)}
			<input
				id={inputId}
				className={`rounded-xl border border-charcoal/20 bg-white px-4 py-2.5 text-charcoal outline-none transition-colors placeholder:text-warm-gray focus:border-cta focus:ring-2 focus:ring-cta/20 ${error ? "border-error" : ""} ${className}`}
				{...props}
			/>
			{error && <p className="text-sm text-error">{error}</p>}
		</div>
	);
}
