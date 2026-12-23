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
                'flex flex-col justify-between rounded-xl border bg-white p-3.5 transition-colors dark:bg-neutral-950',
                isOutOfStock
                    ? 'border-red-200 border-l-4 border-l-red-600 bg-red-50/30 opacity-80 dark:border-red-900 dark:border-l-red-400 dark:bg-red-950/15'
                    : isLowStock
                      ? 'border-slate-200 border-l-4 border-l-amber-600 hover:border-teal-600 dark:border-neutral-800 dark:border-l-amber-400 dark:hover:border-teal-500'
                      : 'border-slate-200 hover:border-teal-600 dark:border-neutral-800 dark:hover:border-teal-500',
                isJustAdded &&
                    'border-teal-700 bg-teal-50/40 dark:border-teal-400 dark:bg-teal-950/30',
            )}
        >
            <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                            {product.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-neutral-400">
                            {product.barcode || 'Tanpa barcode'}
                        </p>
                    </div>

                    <span
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold',
                            isOutOfStock
                                ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
                                : isLowStock
                                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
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
                                ? 'Habis'
                                : `${product.available_stock} ${product.base_unit_name}`}
                        </span>
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-neutral-400">
                    <span>
                        Satuan default:{' '}
                        <strong className="font-semibold text-slate-800 dark:text-neutral-200">
                            {defaultUnit?.unit_name || product.base_unit_name}
                        </strong>
                    </span>
                    {extraUnitsCount > 0 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-neutral-800 dark:text-neutral-300">
                            +{extraUnitsCount} satuan
                        </span>
                    )}
                    {qtyInCart > 0 && (
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                            Di keranjang: {qtyInCart}
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-neutral-800">
                <div className="min-w-0">
                    <span className="block text-[11px] text-slate-600 dark:text-neutral-400">
                        Harga {defaultUnit?.unit_name || 'satuan'}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-teal-700 dark:text-teal-300">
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
                            ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950'
                            : 'border border-teal-700/30 bg-teal-50 text-teal-800 hover:bg-teal-700 hover:text-white active:bg-teal-800 dark:border-teal-700 dark:bg-teal-950 dark:text-teal-200 dark:hover:bg-teal-500 dark:hover:text-slate-950',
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
