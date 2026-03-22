interface SpinnerProps {
	size?: "sm" | "md" | "lg";
	className?: string;
}

const sizes = { sm: "h-4 w-4", md: "h-8 w-8", lg: "h-12 w-12" };

export function Spinner({ size = "md", className = "" }: SpinnerProps) {
	return (
		<div
			className={`animate-spin rounded-full border-2 border-cta/20 border-t-cta ${sizes[size]} ${className}`}
			role="status"
			aria-label="Loading"
		/>
	);
}
