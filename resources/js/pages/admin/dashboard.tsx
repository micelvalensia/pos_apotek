import { Head, usePage } from '@inertiajs/react';
import { Calendar, LayoutDashboard } from 'lucide-react';
import { DashboardInventoryAlerts } from '@/components/dashboard/dashboard-inventory-alerts';
import { DashboardMetricsGrid } from '@/components/dashboard/dashboard-metrics-grid';
import { DashboardQuickActions } from '@/components/dashboard/dashboard-quick-actions';
import { DashboardRecentTransactions } from '@/components/dashboard/dashboard-recent-transactions';
import { DashboardRevenueChart } from '@/components/dashboard/dashboard-revenue-chart';
import { DashboardTopSelling } from '@/components/dashboard/dashboard-top-selling';
import type {
    DashboardChartPoint,
    DashboardMetrics,
    DashboardRecentSale,
    InventoryAlertItem,
    TopSellingProductItem,
} from '@/types';

interface DashboardProps {
    metrics: DashboardMetrics;
    chart: DashboardChartPoint[];
    recentTransactions: DashboardRecentSale[];
    inventoryAlerts: InventoryAlertItem[];
    topSelling: TopSellingProductItem[];
    period: string;
}

export default function Dashboard({
    metrics,
    chart,
    recentTransactions,
    inventoryAlerts,
    topSelling,
    period,
}: DashboardProps) {
    const { auth } = usePage().props;

    const todayFormatted = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <>
            <Head title="Dashboard Eksekutif Apotek - POS Apotek" />

            <div className="space-y-6">
                <header className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
                            <LayoutDashboard className="size-5" aria-hidden="true" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                Selamat Datang, {auth?.user?.name || 'Administrator'}
                            </h1>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Pusat kontrol operasional &amp; analitik performa POS Apotek.
                            </p>
                        </div>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 sm:self-center">
                        <Calendar
                            className="size-4 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>{todayFormatted}</span>
                    </div>
                </header>

                <DashboardMetricsGrid metrics={metrics} />

                <DashboardQuickActions />

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <DashboardRevenueChart data={chart} period={period} />
                        <DashboardRecentTransactions
                            transactions={recentTransactions}
                        />
                    </div>

                    <div className="space-y-6 lg:col-span-5">
                        <DashboardInventoryAlerts alerts={inventoryAlerts} />
                        <DashboardTopSelling products={topSelling} />
                    </div>
                </div>
            </div>
        </>
    );
}
