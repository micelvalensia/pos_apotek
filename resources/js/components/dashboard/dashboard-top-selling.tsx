import { Flame, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import type { TopSellingProductItem } from '@/types';

interface DashboardTopSellingProps {
    products: TopSellingProductItem[];
}

export function DashboardTopSelling({ products }: DashboardTopSellingProps) {
    return (
        <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Flame className="size-4 text-amber-600" aria-hidden="true" />
                    <span>Top 5 Obat Terlaris</span>
                </CardTitle>
                <p className="text-xs text-slate-600">
                    Produk dengan volume kuantitas penjualan tertinggi.
                </p>
            </CardHeader>

            <CardContent className="space-y-2.5 p-3.5">
                {products.length > 0 ? (
                    products.map((item, idx) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 transition-colors hover:border-teal-400"
                        >
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div
                                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                        idx === 0
                                            ? 'bg-amber-100 text-amber-900'
                                            : idx === 1
                                              ? 'bg-slate-200 text-slate-800'
                                              : 'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                    #{idx + 1}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-slate-900">
                                        {item.name}
                                    </p>
                                    <p className="font-mono text-xs tabular-nums text-slate-600">
                                        Omzet: {formatCurrency(item.total_revenue)}
                                    </p>
                                </div>
                            </div>

                            <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-teal-800">
                                {item.total_qty_sold.toLocaleString('id-ID')} Terjual
                            </span>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                        <Package
                            className="mb-1.5 size-8 stroke-[1.5] text-slate-500"
                            aria-hidden="true"
                        />
                        <p className="text-xs font-semibold text-slate-700">
                            Belum Ada Riwayat Penjualan
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
