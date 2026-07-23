function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseAmountCurrencyString(entry) {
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

function normalizeObjectTransaction(transaction) {
    if (!isObject(transaction)) {
        return null;
    }

    if (transaction.type && transaction.type !== "paid") {
        return null;
    }

    const amount = Number(transaction.amount);
    const currency = typeof transaction.currency === "string" ? transaction.currency.trim().toUpperCase() : "";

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

function collectTransactions(input, output) {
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

    if (!isObject(input)) {
        return;
    }

    const hasTransactionShape = "amount" in input || "currency" in input || "type" in input;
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

export function extractPaidTransactions(source) {
    const transactions = [];
    collectTransactions(source, transactions);
    return transactions;
}
