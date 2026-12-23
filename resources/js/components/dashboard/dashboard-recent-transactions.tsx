import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    CreditCard,
    QrCode,
    Receipt,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCurrency } from '@/lib/utils';
import type { DashboardRecentSale } from '@/types';

interface DashboardRecentTransactionsProps {
    transactions: DashboardRecentSale[];
}

function PaymentBadge({ method }: { method: string }) {
    const normalized = method.toLowerCase();

    if (normalized === 'cash') {
        return (
            <Badge className="gap-1 border-emerald-300 bg-emerald-50 text-[10px] font-bold text-emerald-800">
                <Banknote className="size-3" aria-hidden="true" />
                <span>TUNAI</span>
            </Badge>
        );
    }

    if (normalized === 'qris') {
        return (
            <Badge className="gap-1 border-teal-300 bg-teal-50 text-[10px] font-bold text-teal-800">
                <QrCode className="size-3" aria-hidden="true" />
                <span>QRIS</span>
            </Badge>
        );
    }

    return (
        <Badge className="gap-1 border-slate-300 bg-slate-100 text-[10px] font-bold text-slate-800">
            <CreditCard className="size-3" aria-hidden="true" />
            <span>{method.toUpperCase()}</span>
        </Badge>
    );
}

export function DashboardRecentTransactions({
    transactions,
}: DashboardRecentTransactionsProps) {
    return (
        <Card className="overflow-hidden border-slate-200 bg-white shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Receipt
                            className="size-4 text-teal-700"
                            aria-hidden="true"
                        />
                        <span>Transaksi Penjualan Terbaru</span>
                    </CardTitle>
                    <p className="text-xs text-slate-600">
                        Aktivitas transaksi nota kasir terkini secara real-time.
                    </p>
                </div>

                <Link
                    href="/admin/reports"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                    <span>Lihat Semua</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
            </CardHeader>

            <CardContent className="p-0">
                {/* Mobile Card List */}
                <div className="divide-y divide-slate-100 md:hidden">
                    {transactions.length > 0 ? (
                        transactions.map((sale) => (
                            <div key={sale.id} className="space-y-1.5 p-3.5 text-xs">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono font-bold text-slate-900">
                                        {sale.invoice_number}
                                    </span>
                                    <PaymentBadge method={sale.payment_method} />
                                </div>
                                <p className="truncate text-slate-700">
                                    {sale.items_summary || `${sale.items_count} item`}
                                </p>
                                <div className="flex items-center justify-between text-slate-600">
                                    <span>
                                        {sale.cashier_name} • {sale.time_ago}
                                    </span>
                                    <span className="font-mono font-bold tabular-nums text-slate-900">
                                        {formatCurrency(sale.total_revenue)}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="py-10 text-center text-xs text-slate-600">
                            Belum ada transaksi penjualan yang tercatat.
                        </p>
                    )}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead className="min-w-[130px] font-bold text-slate-800">
                                    No. Nota
                                </TableHead>
                                <TableHead className="min-w-[110px] font-bold text-slate-800">
                                    Waktu
                                </TableHead>
                                <TableHead className="min-w-[100px] font-bold text-slate-800">
                                    Kasir
                                </TableHead>
                                <TableHead className="min-w-[160px] font-bold text-slate-800">
                                    Item Terjual
                                </TableHead>
                                <TableHead className="min-w-[90px] font-bold text-slate-800">
                                    Metode
                                </TableHead>
                                <TableHead className="min-w-[110px] text-right font-bold text-slate-800">
                                    Total Belanja
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {transactions.length > 0 ? (
                                transactions.map((sale) => (
                                    <TableRow
                                        key={sale.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="font-mono text-xs font-bold text-slate-900">
                                            {sale.invoice_number}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-600">
                                            {sale.time_ago}
                                        </TableCell>
                                        <TableCell className="text-xs font-medium text-slate-800">
                                            {sale.cashier_name}
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate text-xs text-slate-700">
                                            {sale.items_summary ||
                                                `${sale.items_count} item`}
                                        </TableCell>
                                        <TableCell>
                                            <PaymentBadge method={sale.payment_method} />
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-slate-900">
                                            {formatCurrency(sale.total_revenue)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-32 text-center text-xs text-slate-600"
                                    >
                                        Belum ada transaksi penjualan yang tercatat.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
