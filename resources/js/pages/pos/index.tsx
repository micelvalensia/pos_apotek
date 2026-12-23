import * as React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Calendar, LogOut, ShoppingCart, User as UserIcon } from 'lucide-react';
import { logout } from '@/routes';
import { toast } from 'sonner';
import {
    PosBarcodeScanner,
    type BarcodeScanFeedback,
} from '@/components/pos/pos-barcode-scanner';
import { PosCartPanel } from '@/components/pos/pos-cart-panel';
import { PosCatalogGrid } from '@/components/pos/pos-catalog-grid';
import { PosCheckoutModal } from '@/components/pos/pos-checkout-modal';
import { PosReceiptModal } from '@/components/pos/pos-receipt-modal';
import { Button } from '@/components/ui/button';
import { usePosCart } from '@/hooks/use-pos-cart';
import { cn, formatCurrency } from '@/lib/utils';
import type {
    PaginatedData,
    PosProduct,
    SaleReceipt,
    StoreSettings,
    TaxSettings,
} from '@/types';

type MobilePosTab = 'catalog' | 'cart';

interface PosIndexProps {
    catalog: PaginatedData<PosProduct>;
    store: StoreSettings;
    tax: TaxSettings & { effective_rate: number };
    filters: {
        search?: string;
        stock_filter?: string;
    };
}

export default function PosIndex({ catalog, store, tax, filters }: PosIndexProps) {
    const { auth } = usePage().props;
    const [checkoutModalOpen, setCheckoutModalOpen] = React.useState(false);
    const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);
    const [activeReceipt, setActiveReceipt] = React.useState<SaleReceipt | null>(null);
    const [mobileTab, setMobileTab] = React.useState<MobilePosTab>('catalog');
    const [isScanningBarcode, setIsScanningBarcode] = React.useState(false);
    const [scanFeedback, setScanFeedback] = React.useState<BarcodeScanFeedback | null>(null);
    const feedbackTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    const isAdmin = auth?.user?.role?.name === 'admin';
    const isTaxEnabled = Boolean(tax.tax_is_active ?? tax.is_active);
    const taxRate = Number(tax.tax_percentage ?? tax.percentage ?? 0);

    const {
        cart,
        addToCart,
        updateQty,
        changeUnit,
        removeFromCart,
        clearCart,
        subtotal,
        taxAmount,
        effectiveTaxRate,
        grandTotal,
        baseQtyNeededByProduct,
        cartQtyByProduct,
        isAnyItemOutOfStock,
        totalItemsCount,
    } = usePosCart({
        taxPercentage: taxRate,
        isTaxActive: isTaxEnabled,
    });

    const showScanFeedback = React.useCallback((next: BarcodeScanFeedback) => {
        setScanFeedback(next);
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = setTimeout(() => {
            setScanFeedback(null);
        }, 4000);
    }, []);

    React.useEffect(() => {
        return () => {
            if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        };
    }, []);

    React.useEffect(() => {
        const handleCheckoutShortcut = (e: KeyboardEvent) => {
            if (e.key !== 'F8') return;
            if (document.querySelector('[role="dialog"]')) return;
            if (cart.length === 0 || isAnyItemOutOfStock) return;
            e.preventDefault();
            setCheckoutModalOpen(true);
        };

        window.addEventListener('keydown', handleCheckoutShortcut);
        return () => window.removeEventListener('keydown', handleCheckoutShortcut);
    }, [cart.length, isAnyItemOutOfStock]);

    const handleScanBarcode = React.useCallback(
        async (code: string) => {
            setIsScanningBarcode(true);
            try {
                const res = await fetch(
                    `/pos/barcode-lookup?barcode=${encodeURIComponent(code)}`,
                );
                if (!res.ok) {
                    throw new Error('Barcode lookup failed');
                }
                const data = await res.json();
                if (data.found && data.product) {
                    addToCart(data.product);
                    const message = `${data.product.name} masuk ke keranjang.`;
                    showScanFeedback({ type: 'success', message });
                    toast.success(message);
                } else {
                    const message = `Obat dengan barcode ${code} tidak ditemukan.`;
                    showScanFeedback({ type: 'error', message });
                    toast.error(message);
                }
            } catch {
                const message = 'Gagal menghubungi server untuk pencarian barcode.';
                showScanFeedback({ type: 'error', message });
                toast.error(message);
            } finally {
                setIsScanningBarcode(false);
            }
        },
        [addToCart, showScanFeedback],
    );

    const handleCheckoutSuccess = (receipt: SaleReceipt) => {
        setActiveReceipt(receipt);
        setCheckoutModalOpen(false);
        setReceiptModalOpen(true);
        clearCart();
        setMobileTab('catalog');
        // Refresh available_stock from server batches right after FEFO deduction.
        router.reload({ only: ['catalog'] });
    };

    const handleNewTransaction = () => {
        setReceiptModalOpen(false);
        setActiveReceipt(null);
    };

    const todayFormatted = React.useMemo(
        () =>
            new Date().toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }),
        [],
    );

    const showMobileCartBar = totalItemsCount > 0 && mobileTab === 'catalog';

    return (
        <>
            <Head title="POS Kasir - POS Apotek" />

            <div className={cn('space-y-4 lg:pb-6', showMobileCartBar && 'pb-24 lg:pb-6')}>
                <header className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-900 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950">
                            <ShoppingCart className="size-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
                                POS Kasir: {store.name || 'Apotek Medika Sehat'}
                            </h1>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-neutral-300">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                                    <span>{todayFormatted}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <UserIcon className="size-3.5 shrink-0" aria-hidden="true" />
                                    <span>Petugas: {auth?.user?.name || 'Kasir'}</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                        {isTaxEnabled ? (
                            <span className="rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 font-mono text-xs font-semibold text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200">
                                PPN Aktif: {taxRate}%
                            </span>
                        ) : (
                            <span className="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                PPN Non-Aktif (0%)
                            </span>
                        )}

                        {!isAdmin && (
                            <Link
                                href={logout()}
                                method="post"
                                as="button"
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:h-8"
                            >
                                <LogOut className="size-3.5" aria-hidden="true" />
                                <span>Keluar</span>
                            </Link>
                        )}
                    </div>
                </header>

                <div
                    role="tablist"
                    aria-label="Tampilan kasir seluler"
                    className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-neutral-800 dark:bg-neutral-900 lg:hidden"
                >
                    <button
                        type="button"
                        role="tab"
                        id="pos-tab-catalog"
                        aria-selected={mobileTab === 'catalog'}
                        aria-controls="pos-panel-catalog"
                        onClick={() => setMobileTab('catalog')}
                        className={cn(
                            'min-h-11 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-700',
                            mobileTab === 'catalog'
                                ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-neutral-200 dark:hover:bg-neutral-800',
                        )}
                    >
                        Katalog Obat ({catalog.total})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        id="pos-tab-cart"
                        aria-selected={mobileTab === 'cart'}
                        aria-controls="pos-panel-cart"
                        onClick={() => setMobileTab('cart')}
                        className={cn(
                            'min-h-11 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-700',
                            mobileTab === 'cart'
                                ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-neutral-200 dark:hover:bg-neutral-800',
                        )}
                    >
                        Keranjang ({totalItemsCount})
                    </button>
                </div>

                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
                    <div
                        id="pos-panel-catalog"
                        role="tabpanel"
                        aria-labelledby="pos-tab-catalog"
                        className={cn(
                            'space-y-4 lg:col-span-7',
                            mobileTab !== 'catalog' && 'hidden lg:block',
                        )}
                    >
                        <PosBarcodeScanner
                            onScan={handleScanBarcode}
                            isLoading={isScanningBarcode}
                            feedback={scanFeedback}
                            onClearFeedback={() => setScanFeedback(null)}
                        />
                        <PosCatalogGrid
                            catalog={catalog}
                            filters={filters}
                            cartQtyByProduct={cartQtyByProduct}
                            canManageInventory={isAdmin}
                            onAddToCart={addToCart}
                        />
                    </div>

                    <div
                        id="pos-panel-cart"
                        role="tabpanel"
                        aria-labelledby="pos-tab-cart"
                        className={cn(
                            'lg:sticky lg:top-4 lg:col-span-5',
                            mobileTab !== 'cart' && 'hidden lg:block',
                        )}
                    >
                        <PosCartPanel
                            cart={cart}
                            baseQtyNeededByProduct={baseQtyNeededByProduct}
                            subtotal={subtotal}
                            taxAmount={taxAmount}
                            effectiveTaxRate={effectiveTaxRate}
                            grandTotal={grandTotal}
                            isAnyItemOutOfStock={isAnyItemOutOfStock}
                            totalItemsCount={totalItemsCount}
                            onUpdateQty={updateQty}
                            onChangeUnit={changeUnit}
                            onRemove={removeFromCart}
                            onClearCart={clearCart}
                            onOpenCheckout={() => setCheckoutModalOpen(true)}
                        />
                    </div>
                </div>

                {showMobileCartBar && (
                    <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 md:bottom-4 lg:hidden">
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-teal-800 bg-slate-900 px-3.5 py-2.5 text-white shadow-md dark:border-neutral-700 dark:bg-neutral-800">
                            <div className="min-w-0">
                                <p className="text-xs text-slate-300">
                                    Keranjang ({totalItemsCount} item)
                                </p>
                                <p className="truncate font-mono text-sm font-bold tabular-nums text-white">
                                    {formatCurrency(grandTotal)}
                                </p>
                            </div>

                            <Button
                                type="button"
                                onClick={() => setMobileTab('cart')}
                                className="h-11 shrink-0 rounded-lg bg-teal-500 px-4 text-xs font-bold text-slate-950 hover:bg-teal-400 active:bg-teal-300 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                            >
                                Buka Keranjang
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <PosCheckoutModal
                open={checkoutModalOpen}
                onOpenChange={setCheckoutModalOpen}
                cart={cart}
                store={store}
                subtotal={subtotal}
                taxPercentage={taxRate}
                isTaxActive={isTaxEnabled}
                onCheckoutSuccess={handleCheckoutSuccess}
            />

            <PosReceiptModal
                open={receiptModalOpen}
                onOpenChange={setReceiptModalOpen}
                receipt={activeReceipt}
                onNewTransaction={handleNewTransaction}
            />
        </>
    );
}
