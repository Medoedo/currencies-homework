export const FINANCE_API_URLS = [
    "https://cpa-server-vtel.onrender.com/api/finance1",
    "https://cpa-server-vtel.onrender.com/api/finance2",
];

export const DEFAULT_TARGET_CURRENCY = "USD";

export const FINANCE_API_KEY =
    process.env.FINANCE_API_KEY ?? process.env.NEXT_PUBLIC_FINANCE_API_KEY ?? "";