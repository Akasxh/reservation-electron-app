import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AlertCircle, CheckCircle, Info, X } from "lucide-react";
import { create } from "zustand";
export const useToastStore = create((set) => ({
    toasts: [],
    addToast: (message, type) => {
        const id = crypto.randomUUID();
        set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000);
    },
    removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
const TOAST_STYLES = {
    success: { bg: "bg-green-600", icon: CheckCircle },
    error: { bg: "bg-red-600", icon: AlertCircle },
    info: { bg: "bg-blue-600", icon: Info },
};
export function ToastContainer() {
    const toasts = useToastStore((s) => s.toasts);
    const removeToast = useToastStore((s) => s.removeToast);
    if (toasts.length === 0)
        return null;
    return (_jsx("div", { className: "fixed bottom-4 right-4 z-50 flex flex-col gap-2", children: toasts.map((t) => {
            const style = TOAST_STYLES[t.type];
            const Icon = style.icon;
            return (_jsxs("div", { className: `animate-slide-in-right rounded-lg shadow-lg min-w-[280px] overflow-hidden ${style.bg}`, children: [_jsxs("div", { className: "flex items-center gap-3 px-4 py-3 text-sm text-white", children: [_jsx(Icon, { size: 18, className: "flex-shrink-0 opacity-90" }), _jsx("span", { className: "flex-1", children: t.message }), _jsx("button", { type: "button", onClick: () => removeToast(t.id), className: "flex-shrink-0 opacity-70 hover:opacity-100", children: _jsx(X, { size: 14 }) })] }), _jsx("div", { className: "h-0.5 bg-white/20", children: _jsx("div", { className: "h-full bg-white/40 animate-toast-progress" }) })] }, t.id));
        }) }));
}
