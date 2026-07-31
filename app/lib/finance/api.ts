import type { FinanceSourceError, FinanceSourcePayload } from "./types";

const API_KEY_HEADER = "x-api-key";

async function fetchJson(url: string, apiKey: string): Promise<FinanceSourcePayload> {
    const response = await fetch(url, {
        method: "GET",
        headers: {
            [API_KEY_HEADER]: apiKey,
            Accept: "application/json",
        },
    });

    if (!response.ok) {
        const bodyText = await response.text();
        throw new Error(`Finance API request failed (${response.status}): ${bodyText}`);
    }

    return response.json();
}

export async function fetchFinanceSources(
    urls: string[],
    apiKey: string,
): Promise<{ payloads: FinanceSourcePayload[]; errors: FinanceSourceError[] }> {
    const responses = await Promise.allSettled(urls.map((url) => fetchJson(url, apiKey)));

    const errors: FinanceSourceError[] = [];
    const payloads: FinanceSourcePayload[] = [];

    responses.forEach((result, index) => {
        if (result.status === "fulfilled") {
            payloads.push(result.value);
            return;
        }

        errors.push({
            url: urls[index],
            reason: result.reason instanceof Error ? result.reason.message : "Unknown finance API error",
        });
    });

    return {
        payloads,
        errors,
    };
}