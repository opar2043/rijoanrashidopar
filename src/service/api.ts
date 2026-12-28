import axios from "axios"

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
});

/**
 * In the browser, attach the signed-in user's Firebase ID token so the server
 * can authorize admin routes ("Authorization: Bearer <token>").
 * Server-side (SSR) requests stay anonymous, so they only reach public routes.
 */
api.interceptors.request.use(async (config) => {
    if (typeof window === "undefined") return config;
    try {
        const { default: auth } = await import("@/app/(AuthCompo)/firebase.config");
        await auth.authStateReady();
        const token = await auth.currentUser?.getIdToken();
        if (token) config.headers.set("Authorization", `Bearer ${token}`);
    } catch (error) {
        console.error("Could not attach auth token:", error);
    }
    return config;
});

/** Readable message from an API error (server sends { message, errors }). */
export function apiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
    const e = error as { response?: { data?: { message?: string } }; message?: string };
    return e?.response?.data?.message || e?.message || fallback;
}

/** Field errors from a 400 validation response, e.g. { title: "Title is required" }. */
export function apiFieldErrors(error: unknown): Record<string, string> {
    const e = error as { response?: { data?: { errors?: Record<string, string> } } };
    return e?.response?.data?.errors || {};
}

export default api;
