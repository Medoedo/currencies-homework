import { FINANCE_API_KEY, FINANCE_API_URLS, DEFAULT_TARGET_CURRENCY } from "./config/constants.js";
import { fetchFinanceSources } from "./api/financeApi.js";
import { calculateDailyTotal } from "./services/financeCalculator.js";

function formatMoney(value, currency) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(value);
}

function renderApiErrors(errors) {
    if (!errors.length) {
        return `
            <section class="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <h3 class="text-base font-semibold text-emerald-900">Data Sources</h3>
                <p class="mt-2 text-sm text-emerald-800">All finance sources responded successfully.</p>
            </section>
        `;
    }

    return `
        <section class="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
            <h3 class="text-base font-semibold text-amber-900">Source Warnings</h3>
            <p class="mt-2 text-sm text-amber-800">Some sources failed. Calculation uses only successful payloads.</p>
            <ul class="mt-3 space-y-2">
                ${errors
                    .map(
                        (error) => `
                        <li class="rounded-lg bg-white/80 px-3 py-2 text-sm text-amber-950">
                            <span class="font-medium">${error.url}</span><br />
                            <span class="text-amber-800">${error.reason}</span>
                        </li>
                    `,
                    )
                    .join("")}
            </ul>
        </section>
    `;
}

function renderTotalsByCurrency(totalsByCurrency) {
    const entries = Object.entries(totalsByCurrency);

    if (!entries.length) {
        return '<p class="text-sm text-slate-600">No currency totals available.</p>';
    }

    return `
        <div class="grid gap-3 sm:grid-cols-2">
            ${entries
                .map(
                    ([currency, total]) => `
                    <article class="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                        <p class="text-xs uppercase tracking-wider text-slate-500">${currency}</p>
                        <p class="mt-1 text-lg font-semibold text-slate-900">${formatMoney(total, currency)}</p>
                    </article>
                `,
                )
                .join("")}
        </div>
    `;
}

function renderRates(usedRates) {
    if (!usedRates.length) {
        return '<p class="text-sm text-slate-600">No conversion rates were needed.</p>';
    }

    return `
        <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table class="min-w-full text-sm">
                <thead class="bg-slate-100 text-slate-700">
                    <tr>
                        <th class="px-4 py-3 text-left font-semibold">Pair</th>
                        <th class="px-4 py-3 text-left font-semibold">Rate</th>
                        <th class="px-4 py-3 text-left font-semibold">Used In Transactions</th>
                    </tr>
                </thead>
                <tbody>
                    ${usedRates
                        .map(
                            (rateInfo) => `
                            <tr class="border-t border-slate-100">
                                <td class="px-4 py-3 font-medium text-slate-900">${rateInfo.pair}</td>
                                <td class="px-4 py-3 text-slate-700">${rateInfo.rate.toFixed(6)}</td>
                                <td class="px-4 py-3 text-slate-700">${rateInfo.conversions}</td>
                            </tr>
                        `,
                        )
                        .join("")}
                </tbody>
            </table>
        </div>
    `;
}

function renderResult(result, errors) {
    const app = document.querySelector("#app");

    if (!app) {
        return;
    }

    app.innerHTML = `
        <main class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-orange-50 px-4 py-10 text-slate-900">
            <section class="mx-auto max-w-5xl space-y-6">
                <header class="rounded-3xl border border-white/60 bg-white/70 p-7 shadow-xl backdrop-blur">
                    <p class="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">Finance Dashboard</p>
                    <h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900">Daily Total Overview</h1>
                    <p class="mt-2 text-sm text-slate-600">Aggregated transactions across multiple API sources with live currency conversion.</p>

                    <div class="mt-6 grid gap-3 sm:grid-cols-3">
                        <article class="rounded-2xl bg-slate-900 p-4 text-white shadow-lg">
                            <p class="text-xs uppercase tracking-wide text-slate-300">Final Total</p>
                            <p class="mt-1 text-2xl font-bold">${formatMoney(result.total, result.currency)}</p>
                        </article>
                        <article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p class="text-xs uppercase tracking-wide text-slate-500">Processed</p>
                            <p class="mt-1 text-2xl font-semibold text-slate-900">${result.processedTransactions}</p>
                        </article>
                        <article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p class="text-xs uppercase tracking-wide text-slate-500">Skipped Sources</p>
                            <p class="mt-1 text-2xl font-semibold text-slate-900">${result.skippedSources}</p>
                        </article>
                    </div>
                </header>

                ${renderApiErrors(errors)}

                <section class="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur">
                    <h2 class="text-xl font-semibold text-slate-900">Totals By Currency</h2>
                    <p class="mt-1 text-sm text-slate-600">Original transaction sums grouped by source currency.</p>
                    <div class="mt-4">
                        ${renderTotalsByCurrency(result.totalsByCurrency)}
                    </div>
                </section>

                <section class="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur">
                    <h2 class="text-xl font-semibold text-slate-900">Rates Used In Calculation</h2>
                    <p class="mt-1 text-sm text-slate-600">Exchange rates used to convert all values into ${result.currency}.</p>
                    <div class="mt-4">
                        ${renderRates(result.usedRates)}
                    </div>
                </section>
            </section>
        </main>
    `;
}

function renderError(message) {
    const app = document.querySelector("#app");
    if (!app) {
        return;
    }

    app.innerHTML = `
        <main class="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 px-4 py-10">
            <section class="mx-auto max-w-3xl rounded-3xl border border-rose-200 bg-white p-7 shadow-lg">
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-rose-700">Calculation Failed</p>
                <h1 class="mt-2 text-3xl font-bold text-slate-900">Unable To Build Finance Report</h1>
                <p class="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                    ${message}
                </p>
                <p class="mt-4 text-sm text-slate-600">Please check API availability, API key, and network connectivity.</p>
            </section>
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

        if (errors.length) {
            console.warn("Finance source errors:", errors);
        }
    } catch (error) {
        renderError(error.message || "Unknown error");
        console.error(error);
    }
}

void bootstrap();
