import { FINANCE_API_KEY, FINANCE_API_URLS, DEFAULT_TARGET_CURRENCY } from "./config/constants.js";
import { fetchFinanceSources } from "./api/financeApi.js";
import { calculateDailyTotal } from "./services/financeCalculator.js";

function renderResult(result, errors) {
    const app = document.querySelector("#app");

    if (!app) {
        return;
    }

    const errorBlock = errors.length
        ? `<p><strong>API errors:</strong> ${errors.map((error) => `${error.url}: ${error.reason}`).join(" | ")}</p>`
        : "";

    app.innerHTML = `
        <main style="font-family: sans-serif; max-width: 900px; margin: 40px auto; padding: 0 16px;">
            <h1>Finance Daily Total</h1>
            <p><strong>Total:</strong> ${result.total.toFixed(2)} ${result.currency}</p>
            <p><strong>Processed transactions:</strong> ${result.processedTransactions}</p>
            <p><strong>Skipped sources:</strong> ${result.skippedSources}</p>
            ${errorBlock}
        </main>
    `;
}

function renderError(message) {
    const app = document.querySelector("#app");
    if (!app) {
        return;
    }

    app.innerHTML = `
        <main style="font-family: sans-serif; max-width: 900px; margin: 40px auto; padding: 0 16px;">
            <h1>Finance Daily Total</h1>
            <p><strong>Error:</strong> ${message}</p>
        </main>
    `;
}

async function bootstrap() {
    try {
        const { payloads, errors } = await fetchFinanceSources(FINANCE_API_URLS, FINANCE_API_KEY);

        if (!payloads.length) {
            throw new Error("No finance payloads were received from API");
        }

        const result = await calculateDailyTotal(payloads, DEFAULT_TARGET_CURRENCY);
        renderResult(result, errors);

        console.log("Calculation result:", result);
        if (errors.length) {
            console.warn("Finance source errors:", errors);
        }
    } catch (error) {
        renderError(error.message || "Unknown error");
        console.error(error);
    }
}

void bootstrap();
