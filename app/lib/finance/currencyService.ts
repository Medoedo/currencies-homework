const rateCache = new Map<string, number>();

function cacheKey(fromCurrency: string, toCurrency: string): string {
    return `${fromCurrency}->${toCurrency}`;
}

export async function getCurrencyRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
        return 1;
    }

    const key = cacheKey(fromCurrency, toCurrency);
    if (rateCache.has(key)) {
        return rateCache.get(key)!;
    }

    const response = await fetch(
        `https://api.frankfurter.dev/v1/latest?from=${fromCurrency}&to=${toCurrency}`,
    );

    if (!response.ok) {
        throw new Error(`Failed to fetch currency rate (${response.status}) for ${fromCurrency}/${toCurrency}`);
    }

    const data = (await response.json()) as { rates?: Record<string, number> };
    const rate = data?.rates?.[toCurrency];

    if (typeof rate !== "number" || !Number.isFinite(rate)) {
        throw new Error(`Currency rate is missing for ${fromCurrency}/${toCurrency}`);
    }

    rateCache.set(key, rate);
    return rate;
}

export async function convertAmountWithRate(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
): Promise<{ convertedAmount: number; rate: number }> {
    const rate = await getCurrencyRate(fromCurrency, toCurrency);

    return {
        convertedAmount: amount * rate,
        rate,
    };
}