import { ArrowDownRight, ArrowUpRight, Database } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DataPagination } from '@/components/ui/data-pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { PaginatedData, StockMutationItem } from '@/types';

interface InventoryMutationsTableProps {
    mutations: PaginatedData<StockMutationItem>;
}

function MutationTypeBadge({ type }: { type?: 'inbound' | 'outbound' }) {
    if (type === 'inbound') {
        return (
            <Badge className="gap-1 border-teal-300 bg-teal-50 text-xs font-bold text-teal-800">
                <ArrowDownRight className="size-3" aria-hidden="true" />
                <span>Masuk</span>
            </Badge>
        );
    }

    return (
        <Badge className="gap-1 border-amber-300 bg-amber-50 text-xs font-bold text-amber-900">
            <ArrowUpRight className="size-3" aria-hidden="true" />
            <span>Keluar</span>
        </Badge>
    );
}

export function InventoryMutationsTable({
    mutations,
}: InventoryMutationsTableProps) {
    return (
        <div className="space-y-4">
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {mutations.data.length > 0 ? (
                    mutations.data.map((mut) => (
                        <article
                            key={mut.id}
                            className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold text-slate-900">
                                        {mut.product_name}
                                    </p>
                                    <p className="mt-0.5 font-mono text-xs text-slate-600">
                                        {formatDate(mut.created_at)} ({mut.time_ago})
                                    </p>
                                </div>
                                <MutationTypeBadge type={mut.type} />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                                <span>
                                    Batch:{' '}
                                    <strong className="font-mono text-slate-900">
                                        {mut.batch_number}
                                    </strong>
                                </span>
                                <span>{mut.party}</span>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                                <span
                                    className={`font-mono font-bold tabular-nums ${
                                        mut.type === 'inbound'
                                            ? 'text-teal-700'
                                            : 'text-amber-800'
                                    }`}
                                >
                                    {mut.type === 'inbound' ? '+' : '-'}
                                    {mut.qty.toLocaleString('id-ID')} {mut.unit_name}
                                </span>
                                <span className="font-mono font-bold tabular-nums text-slate-900">
                                    {formatCurrency(mut.total_amount)}
                                </span>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <Database className="mb-2 size-9 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Tidak Ada Riwayat Mutasi Stok
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Belum ada pencatatan inbound obat masuk atau penjualan obat keluar.
                        </p>
                    </div>
                )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50">
                            <TableHead className="w-[110px] font-bold text-slate-800">
                                Jenis
                            </TableHead>
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                Waktu
                            </TableHead>
                            <TableHead className="min-w-[180px] font-bold text-slate-800">
                                Produk Obat
                            </TableHead>
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                No. Batch
                            </TableHead>
                            <TableHead className="min-w-[170px] font-bold text-slate-800">
                                Pihak / Referensi
                            </TableHead>
                            <TableHead className="w-[120px] text-right font-bold text-slate-800">
                                Kuantitas
                            </TableHead>
                            <TableHead className="min-w-[130px] text-right font-bold text-slate-800">
                                Nilai Transaksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {mutations.data.length > 0 ? (
                            mutations.data.map((mut) => (
                                <TableRow
                                    key={mut.id}
                                    className="transition-colors hover:bg-slate-50/80"
                                >
                                    <TableCell>
                                        <MutationTypeBadge type={mut.type} />
                                    </TableCell>

                                    <TableCell>
                                        <div>
                                            <p className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                                                {formatDate(mut.created_at)}
                                            </p>
                                            <p className="text-xs text-slate-600">
                                                {mut.time_ago}
                                            </p>
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        <p className="text-xs font-bold text-slate-900">
                                            {mut.product_name}
                                        </p>
                                    </TableCell>

                                    <TableCell>
                                        <span className="font-mono text-xs font-semibold text-slate-800">
                                            {mut.batch_number}
                                        </span>
                                    </TableCell>

                                    <TableCell>
                                        <div>
                                            <p className="text-xs font-medium text-slate-800">
                                                {mut.party}
                                            </p>
                                            {mut.invoice && (
                                                <p className="font-mono text-xs text-slate-600">
                                                    {mut.invoice}
                                                </p>
                                            )}
                                        </div>
                                    </TableCell>

                                    <TableCell className="text-right">
                                        <span
                                            className={`font-mono text-xs font-bold tabular-nums ${
                                                mut.type === 'inbound'
                                                    ? 'text-teal-700'
                                                    : 'text-amber-800'
                                            }`}
                                        >
                                            {mut.type === 'inbound' ? '+' : '-'}
                                            {mut.qty.toLocaleString('id-ID')}{' '}
                                            <span className="text-xs font-normal text-slate-600">
                                                {mut.unit_name}
                                            </span>
                                        </span>
                                    </TableCell>

                                    <TableCell className="text-right">
                                        <span className="font-mono text-xs font-bold tabular-nums text-slate-900">
                                            {formatCurrency(mut.total_amount)}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Database
                                            className="mb-2 size-10 stroke-[1.25] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Tidak Ada Riwayat Mutasi Stok
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            Belum ada pencatatan inbound obat masuk atau penjualan obat keluar.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataPagination data={mutations} itemName="mutasi stok" />
        </div>
    );
}
