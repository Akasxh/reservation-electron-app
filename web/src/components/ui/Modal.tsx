"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect } from "react";

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	children: ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = "hidden";
			const handleEsc = (e: KeyboardEvent) => {
				if (e.key === "Escape") onClose();
			};
			document.addEventListener("keydown", handleEsc);
			return () => {
				document.body.style.overflow = "";
				document.removeEventListener("keydown", handleEsc);
			};
		}
		document.body.style.overflow = "";
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-fade-in">
			<div
				className="absolute inset-0 bg-black/50"
				onClick={onClose}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") onClose();
				}}
			/>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby={title ? "modal-title" : undefined}
				className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-xl animate-slide-up"
			>
				<div className="flex items-center justify-between mb-4">
					{title && (
						<h2
							id="modal-title"
							className="text-xl font-display font-bold text-charcoal"
						>
							{title}
						</h2>
					)}
					<button
						onClick={onClose}
						className="ml-auto rounded-full p-1.5 hover:bg-charcoal/5 transition-colors"
						aria-label="Close"
					>
						<X size={20} />
					</button>
				</div>
				{children}
			</div>
		</div>
	);
}
