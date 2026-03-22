/** Convert paise to formatted ₹ string */
export function formatPrice(paise: number): string {
	return `₹${(paise / 100).toFixed(2)}`;
}

/** Format ISO date string to readable date */
export function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString("en-IN", {
		weekday: "short",
		day: "numeric",
		month: "short",
	});
}

/** Format ISO date string to readable time */
export function formatTime(iso: string): string {
	return new Date(iso).toLocaleTimeString("en-IN", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: true,
	});
}
