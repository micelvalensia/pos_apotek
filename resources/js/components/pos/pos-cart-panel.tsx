import * as React from 'react';
import {
    AlertTriangle,
    CreditCard,
    RotateCcw,
    ShoppingCart,
} from 'lucide-react';
import { PosCartItemRow } from '@/components/pos/pos-cart-item-row';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import type { CartItem, PosProductUnit } from '@/types';

interface PosCartPanelProps {
    cart: CartItem[];
    baseQtyNeededByProduct: Record<number, number>;
    subtotal: number;
    taxAmount: number;
    effectiveTaxRate: number;
    grandTotal: number;
    isAnyItemOutOfStock: boolean;
    totalItemsCount: number;
    onUpdateQty: (itemId: string, newQty: number) => void;
    onChangeUnit: (itemId: string, newUnit: PosProductUnit) => void;
    onRemove: (itemId: string) => void;
    onClearCart: () => void;
    onOpenCheckout: () => void;
}

export function PosCartPanel({
    cart,
    baseQtyNeededByProduct,
    subtotal,
    taxAmount,
    effectiveTaxRate,
    grandTotal,
    isAnyItemOutOfStock,
    totalItemsCount,
    onUpdateQty,
    onChangeUnit,
    onRemove,
    onClearCart,
    onOpenCheckout,
}: PosCartPanelProps) {
    return (
        <section
            aria-label="Keranjang transaksi kasir"
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
        >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                    <ShoppingCart
                        aria-hidden="true"
                        className="size-4 text-teal-700 dark:text-teal-300"
                    />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Keranjang Kasir
                    </h2>
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                        {totalItemsCount} item
                    </span>
                </div>

                {cart.length > 0 && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClearCart}
                        className="h-11 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 hover:text-red-800 focus-visible:ring-2 focus-visible:ring-red-700 dark:text-red-300 dark:hover:bg-red-950/50 dark:hover:text-red-200 sm:h-9"
                    >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        <span>Kosongkan</span>
                    </Button>
                )}
            </div>

            <div className="flex-1 lg:max-h-[calc(100dvh-410px)] lg:overflow-y-auto">
                {cart.length > 0 ? (
                    <ul className="divide-y divide-slate-200 dark:divide-neutral-800">
                        {cart.map((item) => (
                            <PosCartItemRow
                                key={item.id}
                                item={item}
                                totalProductBaseQtyNeeded={
                                    baseQtyNeededByProduct[item.product_id] ??
                                    item.qty * item.multiplier
                                }
                                onUpdateQty={onUpdateQty}
                                onChangeUnit={onChangeUnit}
                                onRemove={onRemove}
                            />
                        ))}
                    </ul>
                ) : (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <ShoppingCart
                            aria-hidden="true"
                            className="mb-3 size-9 text-slate-400 dark:text-neutral-500"
                        />
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Keranjang Masih Kosong
                        </p>
                        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                            Pindai barcode obat dengan tombol F2 atau pilih obat dari katalog untuk memulai transaksi.
                        </p>
                    </div>
                )}
            </div>

            <div className="space-y-3 border-t border-slate-200 bg-slate-50/90 p-4 dark:border-neutral-800 dark:bg-neutral-950">
                <dl className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-700 dark:text-neutral-300">
                        <dt>Subtotal</dt>
                        <dd className="font-mono font-semibold tabular-nums">
                            {formatCurrency(subtotal)}
                        </dd>
                    </div>

                    {effectiveTaxRate > 0 && (
                        <div className="flex items-center justify-between text-teal-800 dark:text-teal-300">
                            <dt>PPN ({effectiveTaxRate}%)</dt>
                            <dd className="font-mono font-semibold tabular-nums">
                                +{formatCurrency(taxAmount)}
                            </dd>
                        </div>
                    )}

                    <div className="flex items-baseline justify-between border-t border-slate-200 pt-2.5 dark:border-neutral-800">
                        <dt className="text-sm font-bold text-slate-900 dark:text-white">
                            Total Tagihan
                        </dt>
                        <dd className="font-mono text-xl font-bold tabular-nums text-teal-800 dark:text-teal-300">
                            {formatCurrency(grandTotal)}
                        </dd>
                    </div>
                </dl>

                {isAnyItemOutOfStock && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
                    >
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        <span>
                            Stok tidak mencukupi untuk salah satu item. Kurangi jumlah atau ganti satuan terlebih dahulu.
                        </span>
                    </div>
                )}

                <Button
                    type="button"
                    disabled={isAnyItemOutOfStock || cart.length === 0}
                    onClick={onOpenCheckout}
                    className="h-12 w-full rounded-lg bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 active:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 dark:active:bg-teal-300"
                >
                    <CreditCard className="size-4" aria-hidden="true" />
                    <span>Proses Pembayaran</span>
                    <kbd className="ml-auto hidden rounded bg-teal-800/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-teal-100 dark:bg-teal-700 dark:text-teal-50 sm:inline-block">
                        F8
                    </kbd>
                </Button>
            </div>
        </section>
    );
}
