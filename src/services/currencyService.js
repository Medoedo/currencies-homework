const rateCache = new Map();

function cacheKey(fromCurrency, toCurrency) {
    return `${fromCurrency}->${toCurrency}`;
}

export async function getCurrencyRate(fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) {
        return 1;
    }

    const key = cacheKey(fromCurrency, toCurrency);
    if (rateCache.has(key)) {
        return rateCache.get(key);
    }

    const response = await fetch(`https://api.frankfurter.dev/v1/latest?from=${fromCurrency}&to=${toCurrency}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch currency rate (${response.status}) for ${fromCurrency}/${toCurrency}`);
    }

    const data = await response.json();
    const rate = data?.rates?.[toCurrency];

    if (!Number.isFinite(rate)) {
        throw new Error(`Currency rate is missing for ${fromCurrency}/${toCurrency}`);
    }

    rateCache.set(key, rate);
    return rate;
}

export async function convertAmount(amount, fromCurrency, toCurrency) {
    const rate = await getCurrencyRate(fromCurrency, toCurrency);
    return amount * rate;
}

export async function convertAmountWithRate(amount, fromCurrency, toCurrency) {
    const rate = await getCurrencyRate(fromCurrency, toCurrency);

    return {
        convertedAmount: amount * rate,
        rate,
    };
}
