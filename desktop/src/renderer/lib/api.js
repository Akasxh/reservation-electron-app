const API_BASE = "http://localhost:8000/api/v1";
class ApiError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = "ApiError";
    }
}
async function request(path, options) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: { "Content-Type": "application/json", ...options?.headers },
        ...options,
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: res.statusText }));
        throw new ApiError(res.status, error.detail || res.statusText);
    }
    return res.json();
}
export const api = {
    tables: {
        list: () => request("/tables"),
        create: (data) => request("/tables", { method: "POST", body: JSON.stringify(data) }),
        updateStatus: (id, status) => request(`/tables/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
        saveLayout: (data) => request("/tables/layout", { method: "PUT", body: JSON.stringify(data) }),
        delete: (id) => request(`/tables/${id}`, { method: "DELETE" }),
    },
    reservations: {
        list: (date) => request(`/reservations${date ? `?date=${date}` : ""}`),
        create: (data) => request("/reservations", {
            method: "POST",
            body: JSON.stringify(data),
        }),
        update: (id, data) => request(`/reservations/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
        cancel: (id) => request(`/reservations/${id}/cancel`, { method: "POST" }),
        seat: (id) => request(`/reservations/${id}/seat`, { method: "POST" }),
        complete: (id) => request(`/reservations/${id}/complete`, { method: "POST" }),
        availableSlots: (date, partySize) => request(`/reservations/available-slots?date=${date}&party_size=${partySize}`),
    },
    waitlist: {
        list: () => request("/waitlist"),
        add: (data) => request("/waitlist", {
            method: "POST",
            body: JSON.stringify(data),
        }),
        seat: (id, tableId) => request(`/waitlist/${id}/seat`, {
            method: "POST",
            body: tableId ? JSON.stringify({ table_id: tableId }) : undefined,
        }),
        remove: (id) => request(`/waitlist/${id}/remove`, { method: "POST" }),
        leave: (id) => request(`/waitlist/${id}/leave`, { method: "POST" }),
        position: (id) => request(`/waitlist/${id}/position`),
    },
    menu: {
        categories: () => request("/menu/categories"),
        createCategory: (data) => request("/menu/categories", {
            method: "POST",
            body: JSON.stringify(data),
        }),
        updateCategory: (id, data) => request(`/menu/categories/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
        deleteCategory: (id) => request(`/menu/categories/${id}`, { method: "DELETE" }),
        items: (categoryId) => request(`/menu/items${categoryId ? `?category_id=${categoryId}` : ""}`),
        createItem: (data) => request("/menu/items", {
            method: "POST",
            body: JSON.stringify(data),
        }),
        updateItem: (id, data) => request(`/menu/items/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
        deleteItem: (id) => request(`/menu/items/${id}`, { method: "DELETE" }),
    },
    orders: {
        list: (status) => request(`/orders${status ? `?status=${status}` : ""}`),
        get: (id) => request(`/orders/${id}`),
        create: (data) => request("/orders", { method: "POST", body: JSON.stringify(data) }),
        updateStatus: (id, status) => request(`/orders/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
        cancel: (id) => request(`/orders/${id}/cancel`, { method: "POST" }),
    },
    dashboard: {
        stats: () => request("/dashboard/stats"),
    },
};
export { ApiError };
