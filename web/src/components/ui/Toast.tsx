"use client";

import { CheckCircle, X, XCircle } from "lucide-react";
import {
	type ReactNode,
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
} from "react";

interface ToastData {
	id: number;
	message: string;
	type: "success" | "error";
}

interface ToastContextValue {
	showToast: (message: string, type: "success" | "error") => void;
}

const ToastContext = createContext<ToastContextValue>({
	showToast: () => {},
});

export function useToast() {
	return useContext(ToastContext);
}

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<ToastData[]>([]);

	const showToast = useCallback(
		(message: string, type: "success" | "error") => {
			const id = nextId++;
			setToasts((prev) => [...prev, { id, message, type }]);
		},
		[],
	);

	const removeToast = useCallback((id: number) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	return (
		<ToastContext.Provider value={{ showToast }}>
			{children}
			<div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
				{toasts.map((toast) => (
					<ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
				))}
			</div>
		</ToastContext.Provider>
	);
}

function ToastItem({
	toast,
	onRemove,
}: { toast: ToastData; onRemove: (id: number) => void }) {
	useEffect(() => {
		const timer = setTimeout(() => onRemove(toast.id), 4000);
		return () => clearTimeout(timer);
	}, [toast.id, onRemove]);

	return (
		<div
			className={`flex items-center gap-3 rounded-xl px-4 py-3 text-white shadow-lg animate-slide-up ${
				toast.type === "success" ? "bg-success" : "bg-error"
			}`}
		>
			{toast.type === "success" ? (
				<CheckCircle size={18} />
			) : (
				<XCircle size={18} />
			)}
			<span className="text-sm font-medium">{toast.message}</span>
			<button
				onClick={() => onRemove(toast.id)}
				className="ml-2 hover:opacity-70"
				aria-label="Dismiss"
			>
				<X size={14} />
			</button>
		</div>
	);
}
