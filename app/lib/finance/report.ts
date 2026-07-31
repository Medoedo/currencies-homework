import { fetchFinanceSources } from "./api";
import { DEFAULT_TARGET_CURRENCY, FINANCE_API_KEY, FINANCE_API_URLS } from "./config";
import { calculateDailyTotal } from "./financeCalculator";
import type { FinanceCalculationResult, FinanceSourceError } from "./types";

export async function buildFinanceReport(): Promise<{
    result: FinanceCalculationResult;
    errors: FinanceSourceError[];
}> {
    if (!FINANCE_API_KEY) {
        throw new Error(
            "Missing finance API key. Set FINANCE_API_KEY (or NEXT_PUBLIC_FINANCE_API_KEY) in your environment.",
        );
    }

    const { payloads, errors } = await fetchFinanceSources(FINANCE_API_URLS, FINANCE_API_KEY);

    if (!payloads.length) {
        throw new Error("No finance payloads were received from API");
    }

    const result = await calculateDailyTotal(payloads, DEFAULT_TARGET_CURRENCY);
    return { result, errors };
}