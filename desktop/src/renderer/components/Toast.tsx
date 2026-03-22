import { create } from "zustand";

interface Toast {
	id: string;
	message: string;
	type: "success" | "error" | "info";
}

interface ToastStore {
	toasts: Toast[];
	addToast: (message: string, type: Toast["type"]) => void;
	removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
	toasts: [],
	addToast: (message, type) => {
		const id = crypto.randomUUID();
		set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
		setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000);
	},
	removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastContainer() {
	const toasts = useToastStore((s) => s.toasts);
	if (toasts.length === 0) return null;

	return (
		<div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
			{toasts.map((t) => (
				<div
					key={t.id}
					className={`rounded-lg px-4 py-3 text-sm text-white shadow-lg ${
						t.type === "error"
							? "bg-red-600"
							: t.type === "success"
								? "bg-green-600"
								: "bg-blue-600"
					}`}
				>
					{t.message}
				</div>
			))}
		</div>
	);
}
