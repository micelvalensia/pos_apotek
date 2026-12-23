import * as React from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { ChartDataPoint } from '@/types';

interface RevenueCogsChartProps {
    data: ChartDataPoint[];
}

export function RevenueCogsChart({ data }: RevenueCogsChartProps) {
    const [activePoint, setActivePoint] = React.useState<ChartDataPoint | null>(
        null,
    );

    const maxVal = React.useMemo(() => {
        if (data.length === 0) return 100000;
        const highest = Math.max(
            ...data.map((d) => Math.max(d.revenue, d.cogs, d.net_profit)),
        );
        return highest > 0 ? highest * 1.15 : 100000;
    }, [data]);

    if (data.length === 0) {
        return (
            <section
                aria-label="Grafik tren finansial"
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center"
            >
                <BarChart3
                    className="mb-2 size-8 stroke-[1.5] text-slate-500"
                    aria-hidden="true"
                />
                <p className="text-xs font-semibold text-slate-900">
                    Belum Ada Data Transaksi pada Periode Ini
                </p>
                <p className="mt-1 text-xs text-slate-600">
                    Ganti filter rentang tanggal atau metode pembayaran untuk melihat tren pendapatan.
                </p>
            </section>
        );
    }

    return (
        <section
            aria-label="Grafik tren finansial"
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-4"
        >
            <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <TrendingUp
                            className="size-4 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>Tren Finansial: Revenue (Omzet) vs Modal HPP (COGS)</span>
                    </h2>
                    <p className="text-xs text-slate-600">
                        Perbandingan pendapatan kotor terhadap modal barang dan laba bersih per hari.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <div className="flex items-center gap-1.5 text-teal-800">
                        <span
                            className="inline-block size-2.5 rounded-sm bg-teal-700"
                            aria-hidden="true"
                        />
                        <span>Revenue (Omzet)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                        <span
                            className="inline-block size-2.5 rounded-sm bg-slate-500"
                            aria-hidden="true"
                        />
                        <span>Modal HPP (COGS)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-800">
                        <span
                            className="inline-block size-2.5 rounded-sm bg-emerald-600"
                            aria-hidden="true"
                        />
                        <span>Net Profit</span>
                    </div>
                </div>
            </div>

            <div className="relative pb-2 pt-4">
                <div className="flex h-56 items-end gap-2 overflow-x-auto pb-4 pr-2">
                    {data.map((point, index) => {
                        const revenueHeight = Math.max(
                            4,
                            (point.revenue / maxVal) * 100,
                        );
                        const cogsHeight = Math.max(4, (point.cogs / maxVal) * 100);
                        const profitHeight = Math.max(
                            4,
                            (point.net_profit / maxVal) * 100,
                        );

                        return (
                            <div
                                key={`${point.date}-${index}`}
                                tabIndex={0}
                                role="group"
                                aria-label={`${point.date}: Revenue ${formatCurrency(point.revenue)}, COGS ${formatCurrency(point.cogs)}, Net Profit ${formatCurrency(point.net_profit)}`}
                                className="group flex min-w-[36px] max-w-[64px] flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                onMouseEnter={() => setActivePoint(point)}
                                onMouseLeave={() => setActivePoint(null)}
                                onFocus={() => setActivePoint(point)}
                                onBlur={() => setActivePoint(null)}
                            >
                                <div className="flex h-44 w-full items-end justify-center gap-1 rounded-t-lg bg-slate-50 p-1 transition-colors group-hover:bg-slate-100">
                                    <div
                                        style={{ height: `${revenueHeight}%` }}
                                        className="w-1/3 rounded-t-sm bg-teal-700 transition-opacity group-hover:opacity-90"
                                    />
                                    <div
                                        style={{ height: `${cogsHeight}%` }}
                                        className="w-1/3 rounded-t-sm bg-slate-500 transition-opacity group-hover:opacity-90"
                                    />
                                    <div
                                        style={{ height: `${profitHeight}%` }}
                                        className="w-1/3 rounded-t-sm bg-emerald-600 transition-opacity group-hover:opacity-90"
                                    />
                                </div>

                                <span className="w-full truncate text-center font-mono text-[10px] text-slate-600">
                                    {point.label}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {activePoint && (
                    <div className="absolute right-2 top-2 z-10 space-y-1 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
                        <p className="border-b border-slate-100 pb-1 font-bold text-slate-900">
                            Tanggal: {activePoint.date} ({activePoint.label})
                        </p>
                        <div className="flex justify-between gap-4 font-semibold text-teal-800">
                            <span>Revenue (Omzet):</span>
                            <span className="font-mono tabular-nums">
                                {formatCurrency(activePoint.revenue)}
                            </span>
                        </div>
                        <div className="flex justify-between gap-4 text-slate-700">
                            <span>Modal HPP (COGS):</span>
                            <span className="font-mono tabular-nums">
                                {formatCurrency(activePoint.cogs)}
                            </span>
                        </div>
                        {activePoint.tax > 0 && (
                            <div className="flex justify-between gap-4 text-slate-700">
                                <span>Pajak (PPN):</span>
                                <span className="font-mono tabular-nums">
                                    +{formatCurrency(activePoint.tax)}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between gap-4 border-t border-slate-100 pt-1 font-bold text-emerald-800">
                            <span>Laba Bersih:</span>
                            <span className="font-mono tabular-nums">
                                {formatCurrency(activePoint.net_profit)}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
