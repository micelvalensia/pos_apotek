import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { Package, Search, X } from 'lucide-react';
import { PosCatalogProductCard } from '@/components/pos/pos-catalog-product-card';
import { Button } from '@/components/ui/button';
import { DataPagination } from '@/components/ui/data-pagination';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { PaginatedData, PosProduct, PosProductUnit } from '@/types';

type StockFilter = 'all' | 'available' | 'low';

interface PosCatalogGridProps {
    catalog: PaginatedData<PosProduct>;
    filters: {
        search?: string;
        stock_filter?: string;
    };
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
    filters,
    cartQtyByProduct,
    canManageInventory = false,
    onAddToCart,
}: PosCatalogGridProps) {
    const [search, setSearch] = React.useState(filters.search || '');
    const [stockFilter, setStockFilter] = React.useState<StockFilter>(
        (filters.stock_filter as StockFilter) || 'all',
    );
    const [addedId, setAddedId] = React.useState<number | null>(null);
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const isInitialMount = React.useRef(true);

    const fetchCatalog = React.useCallback(
        (nextSearch: string, nextStockFilter: StockFilter) => {
            router.get(
                '/pos',
                {
                    search: nextSearch.trim() || undefined,
                    stock_filter:
                        nextStockFilter !== 'all' ? nextStockFilter : undefined,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['catalog', 'filters'],
                },
            );
        },
        [],
    );

    React.useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        const timer = setTimeout(() => {
            fetchCatalog(search, stockFilter);
        }, 300);
        return () => clearTimeout(timer);
    }, [search, stockFilter, fetchCatalog]);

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

    const hasActiveFilter = Boolean(search.trim()) || stockFilter !== 'all';

    return (
        <section
            aria-label="Katalog produk obat"
            className="rounded-xl border border-slate-200 bg-white p-4"
        >
            <div className="space-y-3 border-b border-slate-200 pb-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                        htmlFor="pos-catalog-search"
                        className="text-sm font-semibold text-slate-900"
                    >
                        Katalog Obat
                    </label>
                    <p
                        aria-live="polite"
                        className="text-xs font-medium text-slate-600"
                    >
                        Menampilkan {catalog.data.length} dari {catalog.total} obat
                    </p>
                </div>

                <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
                    <div className="relative flex-1">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
                        />
                        <Input
                            id="pos-catalog-search"
                            ref={searchInputRef}
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama obat atau barcode (tekan /)"
                            className="h-11 rounded-lg border-slate-300 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus kata kunci pencarian"
                                className="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-700"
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
                                            ? 'border-teal-700 bg-teal-700 text-white'
                                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100',
                                    )}
                                >
                                    {filter.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-4 lg:max-h-[calc(100dvh-410px)] lg:overflow-y-auto lg:pb-3 lg:pr-1">
                {catalog.data.length === 0 ? (
                    hasActiveFilter ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
                            <Search
                                aria-hidden="true"
                                className="mb-3 size-8 text-slate-500"
                            />
                            <h2 className="text-sm font-semibold text-slate-900">
                                Obat Tidak Ditemukan
                            </h2>
                            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">
                                Tidak ada produk yang cocok dengan pencarian atau filter stok yang sedang aktif.
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setSearch('');
                                    setStockFilter('all');
                                }}
                                className="mt-4 h-11 rounded-lg border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                            >
                                Reset Pencarian dan Filter
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
                            <Package
                                aria-hidden="true"
                                className="mb-3 size-9 text-slate-500"
                            />
                            <h2 className="text-sm font-semibold text-slate-900">
                                Belum Ada Obat Siap Jual
                            </h2>
                            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">
                                Katalog kasir hanya menampilkan produk yang memiliki batch aktif dengan stok lebih dari nol dan belum kedaluwarsa.
                            </p>
                            {canManageInventory && (
                                <Button
                                    asChild
                                    className="mt-4 h-11 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800"
                                >
                                    <Link href="/admin/inventory">
                                        Kelola Stok di Inventori
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                        {catalog.data.map((product) => (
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

            {catalog.last_page > 1 && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                    <DataPagination data={catalog} itemName="obat" />
                </div>
            )}
        </section>
    );
}
