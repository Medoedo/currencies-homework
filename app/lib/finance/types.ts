export type FinanceSourcePayload = unknown;

export type FinanceSourceError = {
    url: string;
    reason: string;
};

export type PaidTransaction = {
    amount: number;
    currency: string;
    type: "paid";
    sourceType: "string" | "object";
};

export type UsedRate = {
    pair: string;
    from: string;
    to: string;
    rate: number;
    conversions: number;
};

export type FinanceCalculationResult = {
    total: number;
    currency: string;
    processedTransactions: number;
    skippedSources: number;
    totalsByCurrency: Record<string, number>;
    usedRates: UsedRate[];
};