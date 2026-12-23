import * as React from 'react';
import { Banknote, CreditCard, FileText, QrCode, Receipt } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DataPagination } from '@/components/ui/data-pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedData, ReportTransactionItem } from '@/types';

interface ReportTransactionsTableProps {
    transactions: PaginatedData<ReportTransactionItem>;
}

function PaymentBadge({ method }: { method: string }) {
    const normalized = method.toLowerCase();

    if (normalized === 'cash') {
        return (
            <Badge className="gap-1 border-emerald-300 bg-emerald-50 text-xs font-bold text-emerald-800">
                <Banknote className="size-3" aria-hidden="true" />
                <span>TUNAI</span>
            </Badge>
        );
    }

    if (normalized === 'qris') {
        return (
            <Badge className="gap-1 border-teal-300 bg-teal-50 text-xs font-bold text-teal-800">
                <QrCode className="size-3" aria-hidden="true" />
                <span>QRIS</span>
            </Badge>
        );
    }

    return (
        <Badge className="gap-1 border-slate-300 bg-slate-100 text-xs font-bold text-slate-800">
            <CreditCard className="size-3" aria-hidden="true" />
            <span>{method.toUpperCase()}</span>
        </Badge>
    );
}

function formatDateTime(value: string) {
    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function ReportTransactionsTable({
    transactions,
}: ReportTransactionsTableProps) {
    const pageTotals = React.useMemo(() => {
        return transactions.data.reduce(
            (acc, sale) => {
                const net = sale.total_revenue - sale.total_cogs - sale.tax_amount;
                return {
                    revenue: acc.revenue + (sale.total_revenue || 0),
                    cogs: acc.cogs + (sale.total_cogs || 0),
                    tax: acc.tax + (sale.tax_amount || 0),
                    netProfit: acc.netProfit + net,
                };
            },
            { revenue: 0, cogs: 0, tax: 0, netProfit: 0 },
        );
    }, [transactions.data]);

    return (
        <section
            aria-label="Rincian transaksi penjualan"
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 p-4">
                <div className="space-y-0.5">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Receipt className="size-4 text-teal-700" aria-hidden="true" />
                        <span>Rincian Transaksi Penjualan &amp; Laba Rugi</span>
                    </h2>
                    <p className="text-xs text-slate-600">
                        Daftar nota transaksi kasir, rincian obat terjual, dan kalkulasi profitabilitas per nota.
                    </p>
                </div>
                <Badge
                    variant="secondary"
                    className="border-slate-300 bg-slate-100 font-mono text-xs font-bold text-slate-800"
                >
                    Total {transactions.total} Nota
                </Badge>
            </div>

            {/* Mobile Card List */}
            <div className="space-y-3 p-4 md:hidden">
                {transactions.data.length > 0 ? (
                    <>
                        {transactions.data.map((sale) => {
                            const netProfit =
                                sale.total_revenue - sale.total_cogs - sale.tax_amount;

                            return (
                                <article
                                    key={sale.id}
                                    className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-mono text-xs font-bold text-slate-900">
                                                {sale.invoice_number}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-600">
                                                {formatDateTime(sale.created_at)} •{' '}
                                                {sale.user?.name || 'Kasir'}
                                            </p>
                                        </div>
                                        <PaymentBadge method={sale.payment_method} />
                                    </div>

                                    {sale.items && sale.items.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {sale.items.map((item, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-800"
                                                >
                                                    {item.product?.name || 'Obat'} ({item.qty}{' '}
                                                    {item.product_unit?.unit_name || 'Unit'})
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 text-xs">
                                        <div>
                                            <span className="text-slate-600">Revenue: </span>
                                            <strong className="font-mono tabular-nums text-slate-900">
                                                {formatCurrency(sale.total_revenue)}
                                            </strong>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-600">Profit: </span>
                                            <strong className="font-mono tabular-nums text-emerald-800">
                                                {formatCurrency(netProfit)}
                                            </strong>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}

                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                            <p className="font-bold text-slate-900">
                                Total Halaman Ini ({transactions.data.length} Nota)
                            </p>
                            <div className="mt-1 flex justify-between text-slate-700">
                                <span>Revenue: {formatCurrency(pageTotals.revenue)}</span>
                                <span className="font-bold text-emerald-800">
                                    Profit: {formatCurrency(pageTotals.netProfit)}
                                </span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-center">
                        <FileText className="size-8 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Tidak ada transaksi ditemukan.
                        </p>
                        <p className="text-xs text-slate-600">
                            Sesuaikan rentang tanggal atau kriteria filter di atas.
                        </p>
                    </div>
                )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50">
                            <TableHead className="min-w-[140px] font-bold text-slate-800">
                                No. Nota
                            </TableHead>
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                Waktu
                            </TableHead>
                            <TableHead className="min-w-[120px] font-bold text-slate-800">
                                Kasir
                            </TableHead>
                            <TableHead className="min-w-[200px] font-bold text-slate-800">
                                Item Obat
                            </TableHead>
                            <TableHead className="min-w-[100px] font-bold text-slate-800">
                                Metode
                            </TableHead>
                            <TableHead className="min-w-[110px] text-right font-bold text-slate-800">
                                Revenue (Rp)
                            </TableHead>
                            <TableHead className="min-w-[110px] text-right font-bold text-slate-800">
                                COGS (Rp)
                            </TableHead>
                            <TableHead className="min-w-[90px] text-right font-bold text-slate-800">
                                Pajak (Rp)
                            </TableHead>
                            <TableHead className="min-w-[120px] text-right font-bold text-slate-800">
                                Net Profit (Rp)
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {transactions.data.length > 0 ? (
                            transactions.data.map((sale) => {
                                const netProfit =
                                    sale.total_revenue - sale.total_cogs - sale.tax_amount;

                                return (
                                    <TableRow
                                        key={sale.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="font-mono text-xs font-bold text-slate-900">
                                            {sale.invoice_number}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-700">
                                            {formatDateTime(sale.created_at)}
                                        </TableCell>
                                        <TableCell className="text-xs font-medium text-slate-800">
                                            {sale.user?.name || 'Kasir'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex max-w-[280px] flex-wrap gap-1">
                                                {sale.items && sale.items.length > 0 ? (
                                                    sale.items.map((item, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-800"
                                                        >
                                                            {item.product?.name || 'Obat'} ({item.qty}{' '}
                                                            {item.product_unit?.unit_name || 'Unit'})
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-600">
                                                        —
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <PaymentBadge method={sale.payment_method} />
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-slate-900">
                                            {formatCurrency(sale.total_revenue)}
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs font-medium tabular-nums text-slate-700">
                                            {formatCurrency(sale.total_cogs)}
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs tabular-nums text-slate-700">
                                            {sale.tax_amount > 0
                                                ? formatCurrency(sale.tax_amount)
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-emerald-800">
                                            {formatCurrency(netProfit)}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={9} className="h-40 text-center">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <FileText
                                            className="size-8 stroke-[1.5] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Tidak ada transaksi ditemukan.
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            Sesuaikan rentang tanggal atau kriteria filter di atas.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>

                    {transactions.data.length > 0 && (
                        <TableFooter className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                            <TableRow>
                                <TableCell colSpan={5} className="text-xs text-slate-800">
                                    Total Halaman Ini ({transactions.data.length} Nota):
                                </TableCell>
                                <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-slate-900">
                                    {formatCurrency(pageTotals.revenue)}
                                </TableCell>
                                <TableCell className="text-right font-mono text-xs tabular-nums text-slate-700">
                                    {formatCurrency(pageTotals.cogs)}
                                </TableCell>
                                <TableCell className="text-right font-mono text-xs tabular-nums text-slate-700">
                                    {formatCurrency(pageTotals.tax)}
                                </TableCell>
                                <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-emerald-800">
                                    {formatCurrency(pageTotals.netProfit)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    )}
                </Table>
            </div>

            <div className="border-t border-slate-100 p-4">
                <DataPagination data={transactions} itemName="transaksi penjualan" />
            </div>
        </section>
    );
}
