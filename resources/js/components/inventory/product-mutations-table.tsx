import { ArrowDownRight, ArrowUpRight, Database } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';

export interface ProductMutationDetail {
    type: 'inbound' | 'outbound';
    date: string;
    raw_date: string;
    party: string;
    invoice?: string;
    batch_number: string;
    expiry_date: string;
    qty: number;
    unit_name: string;
    package_info?: string;
    cost: number;
    total_amount: number;
}

interface ProductMutationsTableProps {
    mutations: ProductMutationDetail[];
}

function MutationBadge({ type }: { type: 'inbound' | 'outbound' }) {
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

export function ProductMutationsTable({
    mutations,
}: ProductMutationsTableProps) {
    return (
        <>
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {mutations.length > 0 ? (
                    mutations.map((mut, idx) => (
                        <article
                            key={`${mut.raw_date}-${mut.batch_number}-${idx}`}
                            className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                                    {formatDate(mut.raw_date)}
                                </span>
                                <MutationBadge type={mut.type} />
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-700">
                                <span className="font-mono font-semibold text-slate-900">
                                    {mut.batch_number}
                                </span>
                                <span>{mut.party}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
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
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                        <Database className="mb-2 size-8 text-slate-500" aria-hidden="true" />
                        <p className="text-xs font-semibold text-slate-900">
                            Belum ada riwayat mutasi untuk produk obat ini.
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
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                No. Batch
                            </TableHead>
                            <TableHead className="min-w-[160px] font-bold text-slate-800">
                                Pihak / Referensi
                            </TableHead>
                            <TableHead className="w-[120px] text-right font-bold text-slate-800">
                                Kuantitas
                            </TableHead>
                            <TableHead className="min-w-[130px] text-right font-bold text-slate-800">
                                Total Nilai
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {mutations.length > 0 ? (
                            mutations.map((mut, idx) => (
                                <TableRow
                                    key={`${mut.raw_date}-${mut.batch_number}-${idx}`}
                                    className="transition-colors hover:bg-slate-50/80"
                                >
                                    <TableCell>
                                        <MutationBadge type={mut.type} />
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-mono text-xs tabular-nums text-slate-700">
                                            {formatDate(mut.raw_date)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-mono text-xs font-semibold text-slate-900">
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
                                <TableCell
                                    colSpan={6}
                                    className="h-36 text-center text-xs text-slate-600"
                                >
                                    Belum ada riwayat mutasi untuk produk obat ini.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
