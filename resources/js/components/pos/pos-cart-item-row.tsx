import * as React from 'react';
import { AlertCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import type { CartItem, PosProductUnit } from '@/types';

interface PosCartItemRowProps {
    item: CartItem;
    totalProductBaseQtyNeeded: number;
    onUpdateQty: (itemId: string, newQty: number) => void;
    onChangeUnit: (itemId: string, newUnit: PosProductUnit) => void;
    onRemove: (itemId: string) => void;
}

export function PosCartItemRow({
    item,
    totalProductBaseQtyNeeded,
    onUpdateQty,
    onChangeUnit,
    onRemove,
}: PosCartItemRowProps) {
    const isOutOfStock = totalProductBaseQtyNeeded > item.available_stock;
    const lineSubtotal = item.qty * item.selling_price;
    const availableUnits = item.units || item.all_units || [];

    return (
        <li
            className={cn(
                'space-y-3 px-4 py-3.5 transition-colors',
                isOutOfStock
                    ? 'border-l-4 border-l-red-600 bg-red-50/70 dark:border-l-red-400 dark:bg-red-950/25'
                    : 'bg-white dark:bg-neutral-900',
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                        {item.product_name}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-neutral-400">
                        {item.barcode && <span className="font-mono">{item.barcode}</span>}
                        {item.barcode && <span aria-hidden="true">/</span>}
                        <span>
                            Stok:{' '}
                            <strong className="font-semibold text-slate-800 dark:text-neutral-200">
                                {item.available_stock} {item.base_unit_name}
                            </strong>
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Hapus ${item.product_name} dari keranjang`}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700 dark:text-neutral-400 dark:hover:bg-red-950/50 dark:hover:text-red-300 sm:size-9"
                >
                    <Trash2 className="size-4" aria-hidden="true" />
                </button>
            </div>

            {isOutOfStock && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
                >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>
                        Stok kurang: butuh {totalProductBaseQtyNeeded} {item.base_unit_name}, tersedia{' '}
                        {item.available_stock} {item.base_unit_name}.
                    </span>
                </div>
            )}

            {availableUnits.length > 0 && (
                <div
                    role="group"
                    aria-label={`Satuan jual untuk ${item.product_name}`}
                    className="flex flex-wrap items-center gap-1.5"
                >
                    {availableUnits.map((unit) => {
                        const isSelected = unit.id === item.unit_id;
                        return (
                            <button
                                key={unit.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => onChangeUnit(item.id, unit)}
                                className={cn(
                                    'min-h-10 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1 sm:min-h-8',
                                    isSelected
                                        ? 'border-teal-700 bg-teal-700 font-semibold text-white dark:border-teal-400 dark:bg-teal-500 dark:text-slate-950'
                                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700',
                                )}
                            >
                                {unit.unit_name} (x{unit.multiplier})
                            </button>
                        );
                    })}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50 dark:border-neutral-700 dark:bg-neutral-950">
                    <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                        aria-label={`Kurangi jumlah ${item.product_name}`}
                        className="inline-flex size-11 items-center justify-center rounded-l-lg text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 dark:text-neutral-200 dark:hover:bg-neutral-800 sm:size-9"
                    >
                        <Minus className="size-4" aria-hidden="true" />
                    </button>

                    <input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        aria-label={`Jumlah ${item.product_name}`}
                        value={item.qty}
                        onChange={(e) => {
                            const parsed = parseInt(e.target.value, 10);
                            if (!Number.isNaN(parsed)) {
                                onUpdateQty(item.id, parsed);
                            }
                        }}
                        className="h-11 w-12 border-x border-slate-300 bg-white text-center font-mono text-sm font-bold tabular-nums text-slate-900 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white sm:h-9"
                    />

                    <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                        aria-label={`Tambah jumlah ${item.product_name}`}
                        className="inline-flex size-11 items-center justify-center rounded-r-lg text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 dark:text-neutral-200 dark:hover:bg-neutral-800 sm:size-9"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="ml-auto text-right">
                    <p className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(lineSubtotal)}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-slate-600 dark:text-neutral-400">
                        {item.qty} x {formatCurrency(item.selling_price)}
                    </p>
                </div>
            </div>
        </li>
    );
}
