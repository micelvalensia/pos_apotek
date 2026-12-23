import * as React from 'react';
import { router } from '@inertiajs/react';
import { TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import type { DashboardChartPoint } from '@/types';

interface DashboardRevenueChartProps {
    data: DashboardChartPoint[];
    period: string;
}

export function DashboardRevenueChart({
    data,
    period,
}: DashboardRevenueChartProps) {
    const [activePoint, setActivePoint] =
        React.useState<DashboardChartPoint | null>(null);

    const maxVal = React.useMemo(() => {
        if (data.length === 0) return 100000;
        const highest = Math.max(...data.map((d) => d.revenue));
        return highest > 0 ? highest * 1.15 : 100000;
    }, [data]);

    const handlePeriodChange = (newPeriod: string) => {
        router.get(
            '/admin/dashboard',
            { period: newPeriod },
            { preserveState: true, replace: true },
        );
    };

    return (
        <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                        <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <TrendingUp
                                className="size-4 text-teal-700"
                                aria-hidden="true"
                            />
                            <span>Grafik Pendapatan Penjualan</span>
                        </CardTitle>
                        <p className="text-xs text-slate-600">
                            Tren omzet kasir per hari pada periode yang dipilih.
                        </p>
                    </div>

                    <div
                        role="group"
                        aria-label="Periode grafik pendapatan"
                        className="flex items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold"
                    >
                        <button
                            type="button"
                            aria-pressed={period === '7_days'}
                            onClick={() => handlePeriodChange('7_days')}
                            className={cn(
                                'min-h-9 rounded-md px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:min-h-7',
                                period === '7_days'
                                    ? 'bg-white text-teal-800 shadow-xs'
                                    : 'text-slate-700 hover:text-slate-900',
                            )}
                        >
                            7 Hari Terakhir
                        </button>
                        <button
                            type="button"
                            aria-pressed={period === '30_days'}
                            onClick={() => handlePeriodChange('30_days')}
                            className={cn(
                                'min-h-9 rounded-md px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:min-h-7',
                                period === '30_days'
                                    ? 'bg-white text-teal-800 shadow-xs'
                                    : 'text-slate-700 hover:text-slate-900',
                            )}
                        >
                            30 Hari Terakhir
                        </button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-4">
                <div className="relative pb-1 pt-2">
                    <div className="flex h-48 items-end gap-2 overflow-x-auto pb-3 pr-2">
                        {data.map((point, index) => {
                            const barHeight = Math.max(
                                6,
                                (point.revenue / maxVal) * 100,
                            );

                            return (
                                <div
                                    key={`${point.date}-${index}`}
                                    tabIndex={0}
                                    role="group"
                                    aria-label={`${point.label} (${point.date}): Omzet ${formatCurrency(point.revenue)}, ${point.transactions} nota`}
                                    className="group flex min-w-[28px] max-w-[56px] flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                    onMouseEnter={() => setActivePoint(point)}
                                    onMouseLeave={() => setActivePoint(null)}
                                    onFocus={() => setActivePoint(point)}
                                    onBlur={() => setActivePoint(null)}
                                >
                                    <div className="flex h-36 w-full items-end justify-center rounded-t-lg bg-slate-50 p-1 transition-colors group-hover:bg-slate-100">
                                        <div
                                            style={{ height: `${barHeight}%` }}
                                            className="w-full max-w-[24px] rounded-t-sm bg-teal-700 transition-opacity group-hover:opacity-90"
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
                        <div className="absolute right-2 top-1 z-10 space-y-0.5 rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                            <p className="font-bold text-slate-900">
                                {activePoint.label} ({activePoint.date})
                            </p>
                            <p className="font-mono font-bold tabular-nums text-teal-800">
                                Omzet: {formatCurrency(activePoint.revenue)}
                            </p>
                            <p className="font-medium text-slate-700">
                                Transaksi: {activePoint.transactions} Nota
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
