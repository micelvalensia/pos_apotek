import { AlertTriangle, Layers } from 'lucide-react';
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
import type { ProductBatch } from '@/types';

interface ProductBatchesTableProps {
    batches: ProductBatch[];
    baseUnitName: string;
}

function getExpiryStatus(expiryDate: string) {
    const today = new Date();
    const exp = new Date(expiryDate);
    const diffDays = Math.ceil(
        (exp.getTime() - today.getTime()) / (1000 * 3600 * 24),
    );

    if (diffDays < 0) {
        return {
            label: 'Kedaluwarsa',
            isWarning: true,
            variant: 'destructive' as const,
            className: 'border-red-300 bg-red-50 text-red-800',
        };
    }

    if (diffDays <= 30) {
        return {
            label: `Exp ${diffDays} hari`,
            isWarning: true,
            variant: 'secondary' as const,
            className: 'border-amber-300 bg-amber-50 text-amber-900',
        };
    }

    return {
        label: 'Aman',
        isWarning: false,
        variant: 'secondary' as const,
        className: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    };
}

export function ProductBatchesTable({
    batches,
    baseUnitName,
}: ProductBatchesTableProps) {
    return (
        <>
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {batches.length > 0 ? (
                    batches.map((batch) => {
                        const status = getExpiryStatus(batch.expiry_date);
                        const batchValue =
                            batch.base_qty * Number(batch.cost_per_base_unit);

                        return (
                            <article
                                key={batch.id}
                                className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono text-sm font-bold text-slate-900">
                                            {batch.batch_number}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            {batch.supplier?.name ?? 'Tanpa supplier'}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={status.variant}
                                        className={`gap-1 text-xs font-bold ${status.className}`}
                                    >
                                        {status.isWarning && (
                                            <AlertTriangle className="size-3" aria-hidden="true" />
                                        )}
                                        <span>{status.label}</span>
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between text-xs text-slate-700">
                                    <span>Exp: {formatDate(batch.expiry_date)}</span>
                                    <span className="font-mono font-bold tabular-nums text-slate-900">
                                        {batch.base_qty.toLocaleString('id-ID')} {baseUnitName}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                                    <span className="text-slate-600">
                                        HPP: {formatCurrency(batch.cost_per_base_unit)}
                                    </span>
                                    <span className="font-mono font-bold tabular-nums text-teal-700">
                                        {formatCurrency(batchValue)}
                                    </span>
                                </div>
                            </article>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                        <Layers className="mb-2 size-8 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Belum Ada Batch Stok
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Silakan lakukan pencatatan inbound obat masuk untuk produk ini.
                        </p>
                    </div>
                )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50">
                            <TableHead className="w-[60px] text-center font-bold text-slate-800">
                                No
                            </TableHead>
                            <TableHead className="min-w-[140px] font-bold text-slate-800">
                                Nomor Batch
                            </TableHead>
                            <TableHead className="min-w-[180px] font-bold text-slate-800">
                                Supplier Asal
                            </TableHead>
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                Tgl Kedaluwarsa
                            </TableHead>
                            <TableHead className="w-[130px] text-center font-bold text-slate-800">
                                Status Exp
                            </TableHead>
                            <TableHead className="w-[120px] text-right font-bold text-slate-800">
                                Sisa Stok
                            </TableHead>
                            <TableHead className="min-w-[130px] text-right font-bold text-slate-800">
                                HPP Beli Dasar
                            </TableHead>
                            <TableHead className="min-w-[140px] text-right font-bold text-slate-800">
                                Total Nilai Batch
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {batches.length > 0 ? (
                            batches.map((batch, index) => {
                                const status = getExpiryStatus(batch.expiry_date);
                                const batchValue =
                                    batch.base_qty * Number(batch.cost_per_base_unit);

                                return (
                                    <TableRow
                                        key={batch.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="text-center font-mono text-xs tabular-nums text-slate-600">
                                            {index + 1}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="flex size-7 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                                                    <Layers className="size-3.5" aria-hidden="true" />
                                                </div>
                                                <span className="font-mono text-xs font-bold text-slate-900">
                                                    {batch.batch_number}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <span className="text-xs font-medium text-slate-800">
                                                {batch.supplier?.name ?? '—'}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <span className="font-mono text-xs tabular-nums text-slate-700">
                                                {formatDate(batch.expiry_date)}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <Badge
                                                variant={status.variant}
                                                className={`gap-1 text-xs font-bold ${status.className}`}
                                            >
                                                {status.isWarning && (
                                                    <AlertTriangle className="size-3" aria-hidden="true" />
                                                )}
                                                <span>{status.label}</span>
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-mono text-xs font-bold tabular-nums text-slate-900">
                                                {batch.base_qty.toLocaleString('id-ID')}{' '}
                                                <span className="text-xs font-normal text-slate-600">
                                                    {baseUnitName}
                                                </span>
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-mono text-xs tabular-nums text-slate-700">
                                                {formatCurrency(batch.cost_per_base_unit)}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-mono text-xs font-bold tabular-nums text-teal-700">
                                                {formatCurrency(batchValue)}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={8} className="h-36 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Layers
                                            className="mb-1.5 size-8 stroke-[1.25] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-xs font-semibold text-slate-900">
                                            Belum Ada Batch Stok
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            Silakan lakukan pencatatan inbound obat masuk untuk produk ini.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
