import { Link } from '@inertiajs/react';
import {
    Edit2,
    Eye,
    MessageCircle,
    PackageCheck,
    Trash2,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataPagination } from '@/components/ui/data-pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { PaginatedData, Supplier } from '@/types';

interface SupplierTableProps {
    suppliers: PaginatedData<Supplier>;
    onEdit: (supplier: Supplier) => void;
    onDelete: (supplier: Supplier) => void;
}

function formatWhatsAppUrl(phone?: string | null) {
    if (!phone) return null;
    const cleaned = phone.replace(/\D/g, '');
    const formatted = cleaned.startsWith('0')
        ? `62${cleaned.substring(1)}`
        : cleaned;
    return `https://wa.me/${formatted}`;
}

export function SupplierTable({
    suppliers,
    onEdit,
    onDelete,
}: SupplierTableProps) {
    return (
        <div className="space-y-4">
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {suppliers.data.length > 0 ? (
                    suppliers.data.map((supplier) => {
                        const waUrl = formatWhatsAppUrl(supplier.phone);

                        return (
                            <article
                                key={supplier.id}
                                className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/admin/suppliers/${supplier.id}`}
                                            className="text-sm font-bold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                        >
                                            {supplier.name}
                                        </Link>
                                        <p className="mt-0.5 font-mono text-xs text-slate-600">
                                            SUP-{supplier.id.toString().padStart(4, '0')}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="gap-1 border-slate-300 bg-slate-100 font-mono text-xs font-semibold text-slate-800"
                                    >
                                        <PackageCheck
                                            className="size-3 text-teal-700"
                                            aria-hidden="true"
                                        />
                                        <span>{supplier.batches_count ?? 0} Batch</span>
                                    </Badge>
                                </div>

                                <div className="space-y-1 text-xs text-slate-700">
                                    <p className="font-mono">
                                        Telp: {supplier.phone || 'Tidak ada kontak'}
                                    </p>
                                    <p className="line-clamp-2 text-slate-600">
                                        {supplier.address || 'Alamat belum dicatat'}
                                    </p>
                                </div>

                                <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
                                    {waUrl && (
                                        <a
                                            href={waUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Chat WhatsApp ${supplier.name}`}
                                            className="inline-flex size-11 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                                        >
                                            <MessageCircle
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </a>
                                    )}
                                    <Link
                                        href={`/admin/suppliers/${supplier.id}`}
                                        aria-label={`Lihat detail ${supplier.name}`}
                                        className="inline-flex size-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        <Eye className="size-4" aria-hidden="true" />
                                    </Link>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => onEdit(supplier)}
                                        aria-label={`Edit ${supplier.name}`}
                                        className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        <Edit2 className="size-4" aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => onDelete(supplier)}
                                        aria-label={`Hapus ${supplier.name}`}
                                        className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700"
                                    >
                                        <Trash2 className="size-4" aria-hidden="true" />
                                    </Button>
                                </div>
                            </article>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <Truck className="mb-2 size-9 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Tidak Ada Data Supplier
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Belum ada supplier terdaftar atau tidak ditemukan dalam pencarian.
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
                            <TableHead className="min-w-[200px] font-bold text-slate-800">
                                Nama Supplier / PBF
                            </TableHead>
                            <TableHead className="min-w-[150px] font-bold text-slate-800">
                                Kontak Telepon
                            </TableHead>
                            <TableHead className="min-w-[220px] font-bold text-slate-800">
                                Alamat Distributor
                            </TableHead>
                            <TableHead className="w-[140px] text-center font-bold text-slate-800">
                                Total Pasokan
                            </TableHead>
                            <TableHead className="w-[130px] text-right font-bold text-slate-800">
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {suppliers.data.length > 0 ? (
                            suppliers.data.map((supplier, index) => {
                                const rowNumber =
                                    (suppliers.current_page - 1) * suppliers.per_page +
                                    (index + 1);
                                const waUrl = formatWhatsAppUrl(supplier.phone);

                                return (
                                    <TableRow
                                        key={supplier.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="text-center font-mono text-xs tabular-nums text-slate-600">
                                            {rowNumber}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700">
                                                    <Truck
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                                <div>
                                                    <Link
                                                        href={`/admin/suppliers/${supplier.id}`}
                                                        className="line-clamp-1 text-sm font-bold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                                    >
                                                        {supplier.name}
                                                    </Link>
                                                    <span className="font-mono text-xs text-slate-600">
                                                        ID: SUP-
                                                        {supplier.id.toString().padStart(4, '0')}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            {supplier.phone ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs text-slate-800">
                                                        {supplier.phone}
                                                    </span>
                                                    {waUrl && (
                                                        <a
                                                            href={waUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`Chat WhatsApp ${supplier.name}`}
                                                            title="Chat WhatsApp"
                                                            className="flex size-7 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                                                        >
                                                            <MessageCircle
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </a>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-xs italic text-slate-600">
                                                    Tidak ada kontak
                                                </span>
                                            )}
                                        </TableCell>

                                        <TableCell>
                                            <p className="line-clamp-2 max-w-[280px] text-xs text-slate-700">
                                                {supplier.address || (
                                                    <span className="italic text-slate-600">
                                                        Alamat belum dicatat
                                                    </span>
                                                )}
                                            </p>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <div className="inline-flex flex-col items-center">
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1 border-slate-300 bg-slate-100 font-mono text-xs font-semibold tabular-nums text-slate-800"
                                                >
                                                    <PackageCheck
                                                        className="size-3 text-teal-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {supplier.batches_count ?? 0} Batch
                                                    </span>
                                                </Badge>
                                                {(supplier.total_stock_received ?? 0) > 0 && (
                                                    <span className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                                                        {(
                                                            supplier.total_stock_received ?? 0
                                                        ).toLocaleString('id-ID')}{' '}
                                                        unit
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/admin/suppliers/${supplier.id}`}
                                                    aria-label={`Lihat detail ${supplier.name}`}
                                                    title="Lihat Detail Riwayat"
                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:bg-slate-100 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <Eye className="size-4" aria-hidden="true" />
                                                </Link>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onEdit(supplier)}
                                                    aria-label={`Edit ${supplier.name}`}
                                                    title="Edit Data Supplier"
                                                    className="size-8 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <Edit2 className="size-4" aria-hidden="true" />
                                                </Button>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onDelete(supplier)}
                                                    aria-label={`Hapus ${supplier.name}`}
                                                    title="Hapus Supplier"
                                                    className="size-8 rounded-lg border-slate-300 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700"
                                                >
                                                    <Trash2 className="size-4" aria-hidden="true" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Truck
                                            className="mb-2 size-10 stroke-[1.25] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Tidak Ada Data Supplier
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            Belum ada supplier terdaftar atau tidak ditemukan dalam pencarian.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataPagination data={suppliers} itemName="supplier" />
        </div>
    );
}
