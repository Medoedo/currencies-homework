import { convertAmountWithRate } from "./currencyService";
import { extractPaidTransactions } from "./transactions";
import type { FinanceCalculationResult, FinanceSourcePayload, UsedRate } from "./types";

export async function calculateDailyTotal(
    sources: FinanceSourcePayload[],
    targetCurrency = "USD",
): Promise<FinanceCalculationResult> {
    const totalsByCurrencyMap = new Map<string, number>();
    const usedRatesMap = new Map<string, UsedRate>();

    const result: FinanceCalculationResult = {
        total: 0,
        currency: targetCurrency,
        processedTransactions: 0,
        skippedSources: 0,
        totalsByCurrency: {},
        usedRates: [],
    };

    for (const source of sources) {
        const transactions = extractPaidTransactions(source);

        if (!transactions.length) {
            result.skippedSources += 1;
            continue;
        }

        for (const transaction of transactions) {
            const nextTotalByCurrency = (totalsByCurrencyMap.get(transaction.currency) ?? 0) + transaction.amount;
            totalsByCurrencyMap.set(transaction.currency, nextTotalByCurrency);

            const { convertedAmount, rate } = await convertAmountWithRate(
                transaction.amount,
                transaction.currency,
                targetCurrency,
            );

            result.total += convertedAmount;
            result.processedTransactions += 1;

            const ratePair = `${transaction.currency}->${targetCurrency}`;
            const existingRateInfo = usedRatesMap.get(ratePair);

            if (existingRateInfo) {
                existingRateInfo.conversions += 1;
                continue;
            }

            usedRatesMap.set(ratePair, {
                pair: ratePair,
                from: transaction.currency,
                to: targetCurrency,
                rate,
                conversions: 1,
            });
        }
    }

    result.totalsByCurrency = Object.fromEntries(totalsByCurrencyMap.entries());
    result.usedRates = Array.from(usedRatesMap.values());

    return result;
}