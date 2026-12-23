import { AlertTriangle, CreditCard, PackageCheck, Pill } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type {
    InventoryReportHighlights,
    PaymentMethodBreakdown,
    TopProductReport,
} from '@/types';

interface ReportInsightsGridProps {
    paymentBreakdown: PaymentMethodBreakdown[];
    topProducts: TopProductReport[];
    inventoryHighlights: InventoryReportHighlights;
}

export function ReportInsightsGrid({
    paymentBreakdown,
    topProducts,
    inventoryHighlights,
}: ReportInsightsGridProps) {
    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Rekap Metode Pembayaran + Sorotan Inventori */}
            <div className="space-y-4 lg:col-span-5">
                <section
                    aria-label="Rekap metode pembayaran"
                    className="rounded-xl border border-slate-200 bg-white p-4"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <CreditCard
                            className="size-4 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>Rekap Metode Pembayaran</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                        Rincian omzet berdasarkan metode bayar untuk rekonsiliasi kasir.
                    </p>

                    <div className="mt-3 space-y-2">
                        {paymentBreakdown.length > 0 ? (
                            paymentBreakdown.map((item) => (
                                <div
                                    key={item.payment_method}
                                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                                >
                                    <div>
                                        <span className="font-bold text-slate-900">
                                            {item.payment_method}
                                        </span>
                                        <span className="ml-2 font-mono text-slate-600">
                                            ({item.transactions_count} nota)
                                        </span>
                                    </div>
                                    <span className="font-mono font-bold tabular-nums text-teal-800">
                                        {formatCurrency(item.total_revenue)}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="py-4 text-center text-xs text-slate-600">
                                Belum ada transaksi pada periode ini.
                            </p>
                        )}
                    </div>
                </section>

                <section
                    aria-label="Sorotan inbound dan stok kedaluwarsa"
                    className="rounded-xl border border-slate-200 bg-white p-4"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <PackageCheck
                            className="size-4 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>Inbound &amp; Risiko Kedaluwarsa</span>
                    </h2>

                    <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2">
                            <dt className="text-slate-700">
                                Belanja Inbound ({inventoryHighlights.inbound_batches_count} batch)
                            </dt>
                            <dd className="font-mono font-bold tabular-nums text-slate-900">
                                {formatCurrency(inventoryHighlights.inbound_total_value)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2">
                            <dt className="flex items-center gap-1.5 text-amber-900">
                                <AlertTriangle className="size-3.5" aria-hidden="true" />
                                <span>Stok Hampir Expired (&le; 30 hari)</span>
                            </dt>
                            <dd className="font-mono font-bold tabular-nums text-amber-900">
                                {formatCurrency(inventoryHighlights.expiring_soon_value)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50/70 px-3 py-2">
                            <dt className="flex items-center gap-1.5 text-red-800">
                                <AlertTriangle className="size-3.5" aria-hidden="true" />
                                <span>Nilai Stok Sudah Expired</span>
                            </dt>
                            <dd className="font-mono font-bold tabular-nums text-red-800">
                                {formatCurrency(inventoryHighlights.expired_stock_value)}
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>

            {/* Top Produk & Kontribusi Profit */}
            <section
                aria-label="Top produk terjual"
                className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7"
            >
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Pill className="size-4 text-teal-700" aria-hidden="true" />
                    <span>Top Produk Terlaris &amp; Kontribusi Profit</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                    Akumulasi kuantitas dasar terjual, omzet, dan profit sebelum pajak per obat.
                </p>

                <div className="mt-3 space-y-2">
                    {topProducts.length > 0 ? (
                        topProducts.map((item, idx) => (
                            <div
                                key={item.product_id}
                                className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0">
                                    <p className="font-bold text-slate-900">
                                        {idx + 1}. {item.product_name}
                                    </p>
                                    <p className="mt-0.5 text-slate-600">
                                        Terjual:{' '}
                                        <strong className="font-mono tabular-nums text-slate-800">
                                            {item.total_qty_sold.toLocaleString('id-ID')}{' '}
                                            {item.base_unit_name}
                                        </strong>{' '}
                                        ({item.transactions_count} nota)
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-4 sm:text-right">
                                    <div>
                                        <span className="block text-[11px] text-slate-600">
                                            Omzet
                                        </span>
                                        <span className="font-mono font-bold tabular-nums text-slate-900">
                                            {formatCurrency(item.total_revenue)}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-[11px] text-slate-600">
                                            Profit
                                        </span>
                                        <span className="font-mono font-bold tabular-nums text-emerald-800">
                                            {formatCurrency(item.net_profit)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="py-8 text-center text-xs text-slate-600">
                            Belum ada data penjualan produk pada periode ini.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}
