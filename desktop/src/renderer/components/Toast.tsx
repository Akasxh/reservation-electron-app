import { AlertCircle, CheckCircle, Info, X } from "lucide-react";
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

const TOAST_STYLES: Record<Toast["type"], { bg: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
	success: { bg: "bg-green-600", icon: CheckCircle },
	error: { bg: "bg-red-600", icon: AlertCircle },
	info: { bg: "bg-blue-600", icon: Info },
};

export function ToastContainer() {
	const toasts = useToastStore((s) => s.toasts);
	const removeToast = useToastStore((s) => s.removeToast);

	if (toasts.length === 0) return null;

	return (
		<div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
			{toasts.map((t) => {
				const style = TOAST_STYLES[t.type];
				const Icon = style.icon;
				return (
					<div
						key={t.id}
						className={`animate-slide-in-right rounded-lg shadow-lg min-w-[280px] overflow-hidden ${style.bg}`}
					>
						<div className="flex items-center gap-3 px-4 py-3 text-sm text-white">
							<Icon size={18} className="flex-shrink-0 opacity-90" />
							<span className="flex-1">{t.message}</span>
							<button
								type="button"
								onClick={() => removeToast(t.id)}
								className="flex-shrink-0 opacity-70 hover:opacity-100"
							>
								<X size={14} />
							</button>
						</div>
						{/* Auto-dismiss progress bar */}
						<div className="h-0.5 bg-white/20">
							<div className="h-full bg-white/40 animate-toast-progress" />
						</div>
					</div>
				);
			})}
		</div>
	);
}
