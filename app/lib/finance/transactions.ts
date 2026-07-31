import type { FinanceSourcePayload, PaidTransaction } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseAmountCurrencyString(entry: unknown): PaidTransaction | null {
    if (typeof entry !== "string") {
        return null;
    }

    const normalized = entry.trim().replace(/\s+/g, " ");
    const match = normalized.match(/^([+-]?\d+(?:\.\d+)?)\s([A-Za-z]{3})$/);
    if (!match) {
        return null;
    }

    const amount = Number(match[1]);
    const currency = match[2].toUpperCase();

    if (!Number.isFinite(amount) || amount < 0) {
        return null;
    }

    return {
        amount,
        currency,
        type: "paid",
        sourceType: "string",
    };
}

function normalizeObjectTransaction(transaction: unknown): PaidTransaction | null {
    if (!isRecord(transaction)) {
        return null;
    }

    const transactionType = transaction.type;
    if (transactionType !== undefined && transactionType !== "paid") {
        return null;
    }

    const amount = Number(transaction.amount);
    const currencyRaw = transaction.currency;
    const currency = typeof currencyRaw === "string" ? currencyRaw.trim().toUpperCase() : "";

    if (!Number.isFinite(amount) || amount < 0) {
        return null;
    }

    if (!/^[A-Z]{3}$/.test(currency)) {
        return null;
    }

    return {
        amount,
        currency,
        type: "paid",
        sourceType: "object",
    };
}

function collectTransactions(input: unknown, output: PaidTransaction[]): void {
    if (Array.isArray(input)) {
        for (const item of input) {
            const parsedString = parseAmountCurrencyString(item);
            if (parsedString) {
                output.push(parsedString);
                continue;
            }

            const normalizedObject = normalizeObjectTransaction(item);
            if (normalizedObject) {
                output.push(normalizedObject);
                continue;
            }

            collectTransactions(item, output);
        }
        return;
    }

    if (!isRecord(input)) {
        return;
    }

    const hasTransactionShape =
        "amount" in input ||
        "currency" in input ||
        "type" in input;

    if (hasTransactionShape) {
        const normalizedObject = normalizeObjectTransaction(input);
        if (normalizedObject) {
            output.push(normalizedObject);
        }
    }

    for (const value of Object.values(input)) {
        collectTransactions(value, output);
    }
}

export function extractPaidTransactions(source: FinanceSourcePayload): PaidTransaction[] {
    const transactions: PaidTransaction[] = [];
    collectTransactions(source, transactions);
    return transactions;
}