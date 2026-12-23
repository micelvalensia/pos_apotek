import { Head } from '@inertiajs/react';
import { BarChart3, Coins, Layers, TrendingUp, Wallet } from 'lucide-react';
import { ReportFilterBar } from '@/components/reports/report-filter-bar';
import { ReportInsightsGrid } from '@/components/reports/report-insights-grid';
import { ReportTransactionsTable } from '@/components/reports/report-transactions-table';
import { RevenueCogsChart } from '@/components/reports/revenue-cogs-chart';
import { SummaryCard } from '@/components/summary-card';
import { formatCurrency } from '@/lib/utils';
import type {
    ChartDataPoint,
    FinancialSummary,
    InventoryReportHighlights,
    PaginatedData,
    PaymentMethodBreakdown,
    ReportFilterState,
    ReportTransactionItem,
    TopProductReport,
} from '@/types';

interface ReportsIndexProps {
    summary: FinancialSummary;
    chart: ChartDataPoint[];
    transactions: PaginatedData<ReportTransactionItem>;
    paymentBreakdown: PaymentMethodBreakdown[];
    topProducts: TopProductReport[];
    inventoryHighlights: InventoryReportHighlights;
    cashiers: Array<{ id: number; name: string }>;
    products: Array<{ id: number; name: string }>;
    filters: ReportFilterState;
}

export default function ReportsIndex({
    summary,
    chart,
    transactions,
    paymentBreakdown,
    topProducts,
    inventoryHighlights,
    cashiers,
    products,
    filters,
}: ReportsIndexProps) {
    return (
        <>
            <Head title="Laporan Penjualan & Finansial - POS Apotek" />

            <div className="space-y-6">
                <header>
                    <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
                        <BarChart3
                            className="size-6 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>Laporan Penjualan &amp; Finansial</span>
                    </h1>
                    <p className="mt-1 text-xs text-slate-600">
                        Pantau omzet penjualan, modal HPP (COGS), laba kotor/bersih, metode bayar, top produk, dan ekspor Excel dengan grafik.
                    </p>
                </header>

                <section
                    aria-label="Ringkasan finansial"
                    className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <SummaryCard
                        title="Total Pendapatan (Revenue)"
                        value={formatCurrency(summary.total_revenue)}
                        description={`${summary.total_transactions} nota • Rata-rata ${formatCurrency(summary.avg_transaction_value)}`}
                        icon={TrendingUp}
                        variant="primary"
                    />
                    <SummaryCard
                        title="Total Modal HPP (COGS)"
                        value={formatCurrency(summary.total_cogs)}
                        description="Akumulasi modal obat yang terjual"
                        icon={Layers}
                        variant="secondary"
                    />
                    <SummaryCard
                        title="Laba Kotor (Gross Profit)"
                        value={formatCurrency(summary.gross_profit)}
                        description="Revenue dikurangi modal HPP"
                        icon={Coins}
                        variant="amber"
                    />
                    <SummaryCard
                        title="Laba Bersih (Net Profit)"
                        value={formatCurrency(summary.net_profit)}
                        description={`Margin: ${summary.profit_margin}% (Pajak: ${formatCurrency(summary.total_tax)})`}
                        icon={Wallet}
                        variant="sky"
                    />
                </section>

                <ReportFilterBar
                    filters={filters}
                    cashiers={cashiers}
                    products={products}
                />

                <RevenueCogsChart data={chart} />

                <ReportInsightsGrid
                    paymentBreakdown={paymentBreakdown}
                    topProducts={topProducts}
                    inventoryHighlights={inventoryHighlights}
                />

                <ReportTransactionsTable transactions={transactions} />
            </div>
        </>
    );
}
