import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Barcode,
    Boxes,
    Edit2,
    Eye,
    PackagePlus,
    Trash2,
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
import { cn, formatCurrency } from '@/lib/utils';
import type { PaginatedData, Product } from '@/types';

interface ProductTableProps {
    products: PaginatedData<Product>;
    onEdit: (product: Product) => void;
    onAdjustStock: (product: Product) => void;
    onDelete: (product: Product) => void;
}

const LOW_STOCK_THRESHOLD = 10;

function StockStatusBadge({ stock }: { stock?: number }) {
    const qty = stock ?? 0;

    if (qty <= 0) {
        return (
            <Badge
                variant="destructive"
                className="gap-1 font-mono text-xs font-bold tabular-nums"
            >
                <AlertTriangle className="size-3" aria-hidden="true" />
                <span>Habis (0)</span>
            </Badge>
        );
    }

    if (qty <= LOW_STOCK_THRESHOLD) {
        return (
            <Badge
                variant="secondary"
                className="gap-1 border-amber-300 bg-amber-50 font-mono text-xs font-bold tabular-nums text-amber-900"
            >
                <AlertTriangle className="size-3" aria-hidden="true" />
                <span>Menipis ({qty})</span>
            </Badge>
        );
    }

    return (
        <Badge
            variant="secondary"
            className="border-emerald-300 bg-emerald-50 font-mono text-xs font-bold tabular-nums text-emerald-800"
        >
            Tersedia ({qty})
        </Badge>
    );
}

export function ProductTable({
    products,
    onEdit,
    onAdjustStock,
    onDelete,
}: ProductTableProps) {
    return (
        <div className="space-y-4">
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {products.data.length > 0 ? (
                    products.data.map((product) => (
                        <article
                            key={product.id}
                            className={cn(
                                'space-y-3 rounded-xl border border-slate-200 bg-white p-4',
                                (product.total_stock ?? 0) <= 0 &&
                                    'border-l-4 border-l-red-600',
                                (product.total_stock ?? 0) > 0 &&
                                    (product.total_stock ?? 0) <= LOW_STOCK_THRESHOLD &&
                                    'border-l-4 border-l-amber-600',
                            )}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <Link
                                        href={`/admin/inventory/${product.id}`}
                                        className="text-sm font-bold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        {product.name}
                                    </Link>
                                    <p className="mt-0.5 flex items-center gap-1 font-mono text-xs text-slate-600">
                                        <Barcode className="size-3.5" aria-hidden="true" />
                                        <span>{product.barcode || 'Non-Barcode'}</span>
                                    </p>
                                </div>
                                <StockStatusBadge stock={product.total_stock} />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {product.units && product.units.length > 0 ? (
                                    product.units.map((unit) => (
                                        <Badge
                                            key={unit.id}
                                            variant="outline"
                                            className="border-slate-300 py-0.5 text-xs font-normal text-slate-800"
                                        >
                                            <span className="mr-1 font-semibold">
                                                {unit.unit_name}:
                                            </span>
                                            <span className="font-mono font-bold tabular-nums text-teal-700">
                                                {formatCurrency(unit.selling_price)}
                                            </span>
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="text-xs italic text-slate-600">
                                        Satuan jual belum diatur
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                                <div className="text-xs text-slate-600">
                                    <span>Nilai HPP: </span>
                                    <strong className="font-mono tabular-nums text-slate-900">
                                        {formatCurrency(product.total_stock_value)}
                                    </strong>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => onAdjustStock(product)}
                                        aria-label={`Inbound stok ${product.name}`}
                                        className="size-11 rounded-lg border-teal-300 text-teal-800 hover:bg-teal-50 focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        <PackagePlus className="size-4" aria-hidden="true" />
                                    </Button>
                                    <Link
                                        href={`/admin/inventory/${product.id}`}
                                        aria-label={`Lihat detail ${product.name}`}
                                        className="inline-flex size-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        <Eye className="size-4" aria-hidden="true" />
                                    </Link>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => onEdit(product)}
                                        aria-label={`Edit ${product.name}`}
                                        className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                    >
                                        <Edit2 className="size-4" aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => onDelete(product)}
                                        aria-label={`Hapus ${product.name}`}
                                        className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700"
                                    >
                                        <Trash2 className="size-4" aria-hidden="true" />
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <Boxes className="mb-2 size-9 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Tidak Ada Data Produk Obat
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Belum ada produk terdaftar atau tidak sesuai dengan filter pencarian.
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
                            <TableHead className="min-w-[220px] font-bold text-slate-800">
                                Nama Obat &amp; Barcode
                            </TableHead>
                            <TableHead className="w-[120px] text-center font-bold text-slate-800">
                                Satuan Dasar
                            </TableHead>
                            <TableHead className="min-w-[200px] font-bold text-slate-800">
                                Satuan Jual &amp; Harga
                            </TableHead>
                            <TableHead className="w-[140px] text-center font-bold text-slate-800">
                                Status Stok
                            </TableHead>
                            <TableHead className="min-w-[140px] text-right font-bold text-slate-800">
                                Estimasi Nilai HPP
                            </TableHead>
                            <TableHead className="w-[160px] text-right font-bold text-slate-800">
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {products.data.length > 0 ? (
                            products.data.map((product, index) => {
                                const rowNumber =
                                    (products.current_page - 1) * products.per_page +
                                    (index + 1);

                                return (
                                    <TableRow
                                        key={product.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="text-center font-mono text-xs tabular-nums text-slate-600">
                                            {rowNumber}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        className="size-9 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700">
                                                        <Boxes className="size-4" aria-hidden="true" />
                                                    </div>
                                                )}
                                                <div>
                                                    <Link
                                                        href={`/admin/inventory/${product.id}`}
                                                        className="line-clamp-1 text-sm font-bold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                                    >
                                                        {product.name}
                                                    </Link>
                                                    <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                                                        <Barcode className="size-3.5" aria-hidden="true" />
                                                        <span className="font-mono">
                                                            {product.barcode || 'Non-Barcode'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                                                {product.base_unit_name}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex max-w-[260px] flex-wrap gap-1.5">
                                                {product.units && product.units.length > 0 ? (
                                                    product.units.map((unit) => (
                                                        <Badge
                                                            key={unit.id}
                                                            variant="outline"
                                                            className="border-slate-300 py-0.5 text-xs font-normal text-slate-800"
                                                        >
                                                            <span className="mr-1 font-semibold">
                                                                {unit.unit_name}:
                                                            </span>
                                                            <span className="font-mono font-bold tabular-nums text-teal-700">
                                                                {formatCurrency(unit.selling_price)}
                                                            </span>
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-xs italic text-slate-600">
                                                        Belum diatur
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <StockStatusBadge stock={product.total_stock} />
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-mono text-xs font-bold tabular-nums text-slate-900">
                                                {formatCurrency(product.total_stock_value)}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onAdjustStock(product)}
                                                    aria-label={`Inbound stok ${product.name}`}
                                                    title="Inbound Stok / Terima Batch"
                                                    className="size-8 rounded-lg border-teal-300 text-teal-800 hover:bg-teal-50 focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <PackagePlus className="size-4" aria-hidden="true" />
                                                </Button>

                                                <Link
                                                    href={`/admin/inventory/${product.id}`}
                                                    aria-label={`Lihat detail ${product.name}`}
                                                    title="Lihat Detail & Batch"
                                                    className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:bg-slate-100 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <Eye className="size-4" aria-hidden="true" />
                                                </Link>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onEdit(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    title="Edit Data Produk"
                                                    className="size-8 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <Edit2 className="size-4" aria-hidden="true" />
                                                </Button>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onDelete(product)}
                                                    aria-label={`Hapus ${product.name}`}
                                                    title="Hapus Produk"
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
                                <TableCell colSpan={7} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Boxes
                                            className="mb-2 size-10 stroke-[1.25] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Tidak Ada Data Produk Obat
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            Belum ada produk terdaftar atau tidak sesuai dengan kriteria pencarian/filter.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataPagination data={products} itemName="obat" />
        </div>
    );
}
