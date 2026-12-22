
/* ========================================
   API CONFIGURATION
======================================== */
export const API_URL = (
    import.meta.env.VITE_API_URL ||
    `http://${window.location.hostname}:5001`
).trim().replace(/\/+$/, "");

console.log("[Grande Amore] API URL:", API_URL);

/* ========================================
   API REQUEST
======================================== */

export async function apiRequest(
    path,
    {
        method = "GET",
        body,
        headers = {},
        signal
    } = {}
) {

    const endpoint = path.startsWith("/")
        ? path
        : `/${path}`;

    const url = `${API_URL}${endpoint}`;

    console.log(`[API] ${method} ${url}`);

    let response;

    try {

        response = await fetch(url, {

            method,

            signal,

            headers: {
                Accept: "application/json",

                ...(body !== undefined && {
                    "Content-Type": "application/json"
                }),

                ...headers
            },

            ...(body !== undefined && {
                body: JSON.stringify(body)
            })

        });

    } catch (error) {

        if (error.name === "AbortError") {
            throw error;
        }

        console.error("[API] Connection error:", error);

        throw new Error(
            `Unable to connect to backend at ${API_URL}`
        );

    }


    /* READ SERVER RESPONSE */

    const text = await response.text();

    let data = null;

    if (text) {

        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }

    }


    /* HANDLE API ERRORS */

    if (!response.ok) {

        console.error("[API] Request failed:", {
            url,
            method,
            status: response.status,
            response: data
        });

        throw new Error(
            data?.message ||
            `Request failed (${response.status}): ${endpoint}`
        );

    }


    /* VALIDATE RESPONSE */

    if (typeof data === "string") {

        throw new Error(
            "Unexpected server response. Check your API URL."
        );

    }

    return data;

}


/* ========================================
   CHECK BACKEND CONNECTION
======================================== */

export function checkHealth() {

    return apiRequest("/health");

}


/* ========================================
   GET ALL ORDERS
======================================== */

export async function getOrders() {

    const orders = await apiRequest("/api/orders");

    if (!Array.isArray(orders)) {
        throw new Error("Invalid order records response");
    }

    return orders;

}


/* ========================================
   CREATE ORDER
======================================== */

export function createOrder(order) {

    return apiRequest("/api/orders", {
        method: "POST",
        body: order
    });

}


/* ========================================
   UPDATE ORDER
======================================== */

export function updateOrder(id, order) {

    return apiRequest(
        `/api/orders/${encodeURIComponent(id)}`,
        {
            method: "PUT",
            body: order
        }
    );

}


/* ========================================
   DELETE ORDER
======================================== */

export function deleteOrder(id) {

    return apiRequest(
        `/api/orders/${encodeURIComponent(id)}`,
        {
            method: "DELETE"
        }
    );

}
