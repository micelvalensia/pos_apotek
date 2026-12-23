import { AlertTriangle, Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatCurrency } from '@/lib/utils';
import type { PosProduct, PosProductUnit } from '@/types';

interface PosCatalogProductCardProps {
    product: PosProduct;
    qtyInCart: number;
    isJustAdded: boolean;
    lowStockThreshold: number;
    onAddToCart: (product: PosProduct, unit?: PosProductUnit) => void;
}

function getInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'OB';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
}

export function PosCatalogProductCard({
    product,
    qtyInCart,
    isJustAdded,
    lowStockThreshold,
    onAddToCart,
}: PosCatalogProductCardProps) {
    const isOutOfStock = product.available_stock <= 0;
    const isLowStock =
        !isOutOfStock && product.available_stock <= lowStockThreshold;
    const defaultUnit = product.units[0];
    const extraUnitsCount = Math.max(0, product.units.length - 1);

    return (
        <article
            className={cn(
                'flex flex-col justify-between rounded-xl border bg-white p-3.5 transition-colors',
                isOutOfStock
                    ? 'border-red-200 border-l-4 border-l-red-600 bg-red-50/30 opacity-80'
                    : isLowStock
                      ? 'border-slate-200 border-l-4 border-l-amber-600 hover:border-teal-600'
                      : 'border-slate-200 hover:border-teal-600',
                isJustAdded && 'border-teal-700 bg-teal-50/40',
            )}
        >
            <div className="space-y-2.5">
                {product.image_url ? (
                    <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        <img
                            src={product.image_url}
                            alt={product.name}
                            loading="lazy"
                            className="h-36 w-full object-cover"
                        />
                    </div>
                ) : (
                    <div
                        aria-hidden="true"
                        className="flex h-28 w-full items-center justify-center rounded-lg border border-teal-200/80 bg-teal-50/70 font-mono text-xl font-bold tracking-wider text-teal-800"
                    >
                        {getInitials(product.name)}
                    </div>
                )}

                <div className="min-w-0">
                    <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-slate-900">
                        {product.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-slate-600">
                        {product.barcode || 'Tanpa barcode'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                    <span
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold',
                            isOutOfStock
                                ? 'border-red-200 bg-red-50 text-red-800'
                                : isLowStock
                                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                                  : 'border-emerald-300 bg-emerald-50 text-emerald-800',
                        )}
                    >
                        {isLowStock && (
                            <AlertTriangle
                                className="size-3 shrink-0"
                                aria-hidden="true"
                            />
                        )}
                        <span>
                            {isOutOfStock
                                ? 'Stok Habis'
                                : `${product.available_stock} ${product.base_unit_name}`}
                        </span>
                    </span>

                    <span>
                        <strong className="font-semibold text-slate-800">
                            {defaultUnit?.unit_name || product.base_unit_name}
                        </strong>
                    </span>

                    {extraUnitsCount > 0 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">
                            +{extraUnitsCount} satuan
                        </span>
                    )}

                    {qtyInCart > 0 && (
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-teal-800">
                            Keranjang: {qtyInCart}
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <div className="min-w-0">
                    <span className="block text-xs text-slate-600">
                        Harga {defaultUnit?.unit_name || 'satuan'}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-teal-700">
                        {formatCurrency(defaultUnit?.selling_price || 0)}
                    </span>
                </div>

                <Button
                    type="button"
                    disabled={isOutOfStock || !defaultUnit}
                    onClick={() => onAddToCart(product, defaultUnit)}
                    aria-label={`Tambah ${product.name} ke keranjang`}
                    className={cn(
                        'h-11 min-w-[96px] shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1',
                        isJustAdded
                            ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                            : 'border border-teal-700/30 bg-teal-50 text-teal-800 hover:bg-teal-700 hover:text-white active:bg-teal-800',
                    )}
                >
                    {isJustAdded ? (
                        <>
                            <Check className="size-4" aria-hidden="true" />
                            <span>Masuk</span>
                        </>
                    ) : (
                        <>
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Tambah</span>
                        </>
                    )}
                </Button>
            </div>
        </article>
    );
}
