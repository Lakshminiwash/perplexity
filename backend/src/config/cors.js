const defaultAllowedOrigins = [
    "https://perplexity-liart.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:3000",
];

const envOrigins = [
    process.env.CLIENT_URL,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : []),
]
    .filter(Boolean)
    .map((origin) => origin.trim().replace(/\/+$/, ""));

export const allowedOrigins = [...new Set([...defaultAllowedOrigins, ...envOrigins])];

const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function isAllowedOrigin(origin) {
    // Allow non-browser requests (curl, Postman, server-to-server health checks)
    if (!origin) return true;
    const normalizedOrigin = origin.replace(/\/+$/, "");
    return allowedOrigins.includes(normalizedOrigin) || localhostPattern.test(normalizedOrigin);
}

export const corsOptions = {
    origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS blocked for origin: ${origin}`));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
};
