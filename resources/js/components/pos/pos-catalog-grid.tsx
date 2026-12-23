import * as React from 'react';
import { Link } from '@inertiajs/react';
import { Package, Search, X } from 'lucide-react';
import { PosCatalogProductCard } from '@/components/pos/pos-catalog-product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { PosProduct, PosProductUnit } from '@/types';

type StockFilter = 'all' | 'available' | 'low';

interface PosCatalogGridProps {
    catalog: PosProduct[];
    cartQtyByProduct: Record<number, number>;
    canManageInventory?: boolean;
    onAddToCart: (product: PosProduct, unit?: PosProductUnit) => void;
}

const LOW_STOCK_THRESHOLD = 10;

const STOCK_FILTERS: Array<{ value: StockFilter; label: string }> = [
    { value: 'all', label: 'Semua' },
    { value: 'available', label: 'Stok Aman' },
    { value: 'low', label: 'Stok Tipis' },
];

export function PosCatalogGrid({
    catalog,
    cartQtyByProduct,
    canManageInventory = false,
    onAddToCart,
}: PosCatalogGridProps) {
    const [search, setSearch] = React.useState('');
    const [stockFilter, setStockFilter] = React.useState<StockFilter>('all');
    const [addedId, setAddedId] = React.useState<number | null>(null);
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleAddToCart = (product: PosProduct, unit?: PosProductUnit) => {
        onAddToCart(product, unit);
        setAddedId(product.id);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setAddedId((curr) => (curr === product.id ? null : curr));
        }, 700);
    };

    React.useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    React.useEffect(() => {
        const handleSlashShortcut = (e: KeyboardEvent) => {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
            const target = e.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable)
            ) {
                return;
            }
            if (document.querySelector('[role="dialog"]')) return;
            e.preventDefault();
            searchInputRef.current?.focus();
        };

        window.addEventListener('keydown', handleSlashShortcut);
        return () => window.removeEventListener('keydown', handleSlashShortcut);
    }, []);

    const filteredCatalog = React.useMemo(() => {
        const query = search.trim().toLowerCase();
        return catalog.filter((product) => {
            const matchesQuery =
                !query ||
                product.name.toLowerCase().includes(query) ||
                Boolean(product.barcode && product.barcode.toLowerCase().includes(query));

            if (!matchesQuery) return false;
            if (stockFilter === 'low') {
                return (
                    product.available_stock > 0 &&
                    product.available_stock <= LOW_STOCK_THRESHOLD
                );
            }
            if (stockFilter === 'available') {
                return product.available_stock > LOW_STOCK_THRESHOLD;
            }
            return true;
        });
    }, [catalog, search, stockFilter]);

    const hasActiveFilter = Boolean(search.trim()) || stockFilter !== 'all';

    return (
        <section
            aria-label="Katalog produk obat"
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
            <div className="space-y-3 border-b border-slate-200 pb-3.5 dark:border-neutral-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                        htmlFor="pos-catalog-search"
                        className="text-sm font-semibold text-slate-900 dark:text-white"
                    >
                        Katalog Obat
                    </label>
                    <p
                        aria-live="polite"
                        className="text-xs font-medium text-slate-600 dark:text-neutral-400"
                    >
                        Menampilkan {filteredCatalog.length} dari {catalog.length} obat
                    </p>
                </div>

                <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
                    <div className="relative flex-1">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500 dark:text-neutral-400"
                        />
                        <Input
                            id="pos-catalog-search"
                            ref={searchInputRef}
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama obat atau barcode (tekan /)"
                            className="h-11 rounded-lg border-slate-300 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-400 dark:focus-visible:border-teal-400"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus kata kunci pencarian"
                                className="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                                <X className="size-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div
                        role="group"
                        aria-label="Filter status stok katalog"
                        className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0"
                    >
                        {STOCK_FILTERS.map((filter) => {
                            const isActive = stockFilter === filter.value;
                            return (
                                <button
                                    key={filter.value}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setStockFilter(filter.value)}
                                    className={cn(
                                        'min-h-11 shrink-0 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1',
                                        isActive
                                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-500 dark:text-slate-950'
                                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-800',
                                    )}
                                >
                                    {filter.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-4 lg:max-h-[calc(100dvh-310px)] lg:overflow-y-auto lg:pr-1">
                {catalog.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-neutral-700 dark:bg-neutral-950/60">
                        <Package
                            aria-hidden="true"
                            className="mb-3 size-9 text-slate-500 dark:text-neutral-400"
                        />
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Belum Ada Obat Siap Jual
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                            Katalog kasir hanya menampilkan produk yang memiliki batch aktif dengan stok lebih dari nol dan belum kedaluwarsa.
                        </p>
                        {canManageInventory && (
                            <Button
                                asChild
                                className="mt-4 h-11 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                            >
                                <Link href="/admin/inventory">Kelola Stok di Inventori</Link>
                            </Button>
                        )}
                    </div>
                ) : filteredCatalog.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-neutral-700 dark:bg-neutral-950/60">
                        <Search
                            aria-hidden="true"
                            className="mb-3 size-8 text-slate-500 dark:text-neutral-400"
                        />
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Obat Tidak Ditemukan
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                            Tidak ada produk yang cocok dengan pencarian atau filter stok yang sedang aktif.
                        </p>
                        {hasActiveFilter && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setSearch('');
                                    setStockFilter('all');
                                }}
                                className="mt-4 h-11 rounded-lg border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                            >
                                Reset Pencarian dan Filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                        {filteredCatalog.map((product) => (
                            <PosCatalogProductCard
                                key={product.id}
                                product={product}
                                qtyInCart={cartQtyByProduct[product.id] ?? 0}
                                isJustAdded={addedId === product.id}
                                lowStockThreshold={LOW_STOCK_THRESHOLD}
                                onAddToCart={handleAddToCart}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
