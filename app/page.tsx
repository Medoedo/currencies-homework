import { buildFinanceReport } from "@/app/lib/finance/report";
import type { FinanceCalculationResult, FinanceSourceError } from "@/app/lib/finance/types";

function formatMoney(value: number, currency: string): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(value);
}

function SourceStatus({ errors }: { errors: FinanceSourceError[] }) {
    if (!errors.length) {
        return (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <h2 className="text-base font-semibold text-emerald-900">Data Sources</h2>
                <p className="mt-2 text-sm text-emerald-800">All finance sources responded successfully.</p>
            </section>
        );
    }

    return (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
            <h2 className="text-base font-semibold text-amber-900">Source Warnings</h2>
            <p className="mt-2 text-sm text-amber-800">
                Some sources failed. Calculation uses only successful payloads.
            </p>
            <ul className="mt-3 space-y-2">
                {errors.map((error) => (
                    <li key={`${error.url}-${error.reason}`} className="rounded-lg bg-white/80 px-3 py-2 text-sm text-amber-950">
                        <span className="font-medium">{error.url}</span>
                        <br />
                        <span className="text-amber-800">{error.reason}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function TotalsByCurrency({ totalsByCurrency }: { totalsByCurrency: FinanceCalculationResult["totalsByCurrency"] }) {
    const entries = Object.entries(totalsByCurrency);

    if (!entries.length) {
        return <p className="text-sm text-slate-600">No currency totals available.</p>;
    }

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {entries.map(([currency, total]) => (
                <article key={currency} className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-slate-500">{currency}</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{formatMoney(total, currency)}</p>
                </article>
            ))}
        </div>
    );
}

function RatesTable({ result }: { result: FinanceCalculationResult }) {
    if (!result.usedRates.length) {
        return <p className="text-sm text-slate-600">No conversion rates were needed.</p>;
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-sm">
                <thead className="bg-slate-100 text-slate-700">
                    <tr>
                        <th className="px-4 py-3 text-left font-semibold">Pair</th>
                        <th className="px-4 py-3 text-left font-semibold">Rate</th>
                        <th className="px-4 py-3 text-left font-semibold">Used In Transactions</th>
                    </tr>
                </thead>
                <tbody>
                    {result.usedRates.map((rateInfo) => (
                        <tr key={rateInfo.pair} className="border-t border-slate-100">
                            <td className="px-4 py-3 font-medium text-slate-900">{rateInfo.pair}</td>
                            <td className="px-4 py-3 text-slate-700">{rateInfo.rate.toFixed(6)}</td>
                            <td className="px-4 py-3 text-slate-700">{rateInfo.conversions}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <main className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 px-4 py-10">
            <section className="mx-auto max-w-3xl rounded-3xl border border-rose-200 bg-white p-7 shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-700">Calculation Failed</p>
                <h1 className="mt-2 text-3xl font-bold text-slate-900">Unable To Build Finance Report</h1>
                <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-900">{message}</p>
                <p className="mt-4 text-sm text-slate-600">Please check API availability, API key, and network connectivity.</p>
            </section>
        </main>
    );
}

function Dashboard({ result, errors }: { result: FinanceCalculationResult; errors: FinanceSourceError[] }) {
    return (
        <main className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-orange-50 px-4 py-10 text-slate-900">
            <section className="mx-auto max-w-5xl space-y-6">
                <header className="rounded-3xl border border-white/60 bg-white/70 p-7 shadow-xl backdrop-blur">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">Finance Dashboard</p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Daily Total Overview</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Aggregated transactions across multiple API sources with live currency conversion.
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <article className="rounded-2xl bg-slate-900 p-4 text-white shadow-lg">
                            <p className="text-xs uppercase tracking-wide text-slate-300">Final Total</p>
                            <p className="mt-1 text-2xl font-bold">{formatMoney(result.total, result.currency)}</p>
                        </article>
                        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-wide text-slate-500">Processed</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900">{result.processedTransactions}</p>
                        </article>
                        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs uppercase tracking-wide text-slate-500">Skipped Sources</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900">{result.skippedSources}</p>
                        </article>
                    </div>
                </header>

                <SourceStatus errors={errors} />

                <section className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur">
                    <h2 className="text-xl font-semibold text-slate-900">Totals By Currency</h2>
                    <p className="mt-1 text-sm text-slate-600">Original transaction sums grouped by source currency.</p>
                    <div className="mt-4">
                        <TotalsByCurrency totalsByCurrency={result.totalsByCurrency} />
                    </div>
                </section>

                <section className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur">
                    <h2 className="text-xl font-semibold text-slate-900">Rates Used In Calculation</h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Exchange rates used to convert all values into {result.currency}.
                    </p>
                    <div className="mt-4">
                        <RatesTable result={result} />
                    </div>
                </section>
            </section>
        </main>
    );
}

export default async function Home() {
    let report: Awaited<ReturnType<typeof buildFinanceReport>> | null = null;
    let errorMessage: string | null = null;

    try {
        report = await buildFinanceReport();
    } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Unknown error";
    }

    if (errorMessage || !report) {
        return <ErrorState message={errorMessage ?? "Unknown error"} />;
    }

    return <Dashboard result={report.result} errors={report.errors} />;
}
