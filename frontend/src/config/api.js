const DEFAULT_API_URL = import.meta.env.DEV
    ? "http://localhost:3000"
    : "https://perplexity-8us9.onrender.com";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
