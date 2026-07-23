import { convertAmount } from "./currencyService.js";
import { extractPaidTransactions } from "../utils/transactions.js";

export async function calculateDailyTotal(sources, targetCurrency = "USD") {
    const result = {
        total: 0,
        currency: targetCurrency,
        processedTransactions: 0,
        skippedSources: 0,
    };

    for (const source of sources) {
        const transactions = extractPaidTransactions(source);

        if (!transactions.length) {
            result.skippedSources += 1;
            continue;
        }

        for (const transaction of transactions) {
            result.total += await convertAmount(transaction.amount, transaction.currency, targetCurrency);
            result.processedTransactions += 1;
        }
    }

    return result;
}
