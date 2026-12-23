import * as React from 'react';
import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Boxes,
    Database,
    PackagePlus,
    Plus,
    Search,
    ShieldAlert,
    X,
} from 'lucide-react';
import { AdjustStockModal } from '@/components/inventory/adjust-stock-modal';
import { DeleteProductDialog } from '@/components/inventory/delete-product-dialog';
import { InventoryMutationsTable } from '@/components/inventory/inventory-mutations-table';
import { ProductModal } from '@/components/inventory/product-modal';
import { ProductTable } from '@/components/inventory/product-table';
import { SummaryCard } from '@/components/summary-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useInventoryFilters } from '@/hooks/use-inventory-filters';
import { cn, formatCurrency } from '@/lib/utils';
import type {
    InventorySummary,
    PaginatedData,
    Product,
    StockMutationItem,
    Supplier,
} from '@/types';

interface InventoryIndexProps {
    products: PaginatedData<Product>;
    mutations: PaginatedData<StockMutationItem>;
    summary: InventorySummary;
    suppliers: Supplier[];
    filters: {
        search?: string;
        status?: string;
        mutation_type?: string;
        mutation_search?: string;
        active_tab?: string;
    };
}

const STATUS_OPTIONS = [
    { label: 'Semua Status Stok', value: 'all' },
    { label: 'Tersedia (> 10)', value: 'in_stock' },
    { label: 'Stok Menipis (<= 10)', value: 'low_stock' },
    { label: 'Stok Habis (0)', value: 'out_of_stock' },
];

const MUTATION_TYPE_OPTIONS = [
    { label: 'Semua Jenis Mutasi', value: 'all' },
    { label: 'Inbound (Barang Masuk)', value: 'inbound' },
    { label: 'Outbound (Penjualan Kasir)', value: 'outbound' },
];

export default function InventoryIndex({
    products,
    mutations,
    summary,
    suppliers,
    filters,
}: InventoryIndexProps) {
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const {
        activeTab,
        setActiveTab,
        search,
        setSearch,
        statusFilter,
        handleProductSearch,
        handleStatusChange,
        handleClearProductSearch,
        productModalOpen,
        setProductModalOpen,
        selectedProduct,
        openCreateModal,
        openEditModal,
        adjustModalOpen,
        setAdjustModalOpen,
        adjustProduct,
        openAdjustModal,
        deleteDialogOpen,
        setDeleteDialogOpen,
        productToDelete,
        openDeleteDialog,
        mutationType,
        mutationSearch,
        setMutationSearch,
        handleMutationTypeChange,
        handleMutationSearchSubmit,
    } = useInventoryFilters({
        initialTab: filters.active_tab || 'products',
        initialSearch: filters.search || '',
        initialStatus: filters.status || 'all',
        initialMutationType: filters.mutation_type || 'all',
        initialMutationSearch: filters.mutation_search || '',
    });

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

    const firstProduct = products.data[0] ?? null;

    return (
        <>
            <Head title="Manajemen Inventori & Stok Obat - POS Apotek" />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
                            <Boxes className="size-6 text-teal-700" aria-hidden="true" />
                            <span>Katalog Obat &amp; Inventori Stok</span>
                        </h1>
                        <p className="mt-1 text-xs text-slate-600">
                            Kelola master data obat, multi-satuan harga jual, pencatatan inbound supplier, dan mutasi stok apotek.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!firstProduct}
                            onClick={() => openAdjustModal(firstProduct)}
                            className="h-11 gap-1.5 border-teal-300 text-xs font-semibold text-teal-800 hover:bg-teal-50 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                        >
                            <PackagePlus className="size-4 text-teal-700" aria-hidden="true" />
                            <span>Inbound Masuk</span>
                        </Button>

                        <Button
                            type="button"
                            onClick={openCreateModal}
                            className="h-11 gap-1.5 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Tambah Master Obat</span>
                        </Button>
                    </div>
                </header>

                <section
                    aria-label="Ringkasan inventori"
                    className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <SummaryCard
                        title="Total Produk Terdaftar"
                        value={`${summary.total_products} Obat`}
                        description="Katalog aktif apotek"
                        icon={Boxes}
                        variant="primary"
                    />
                    <SummaryCard
                        title="Total Nilai Aset Stok"
                        value={formatCurrency(summary.total_inventory_value)}
                        description="Estimasi total modal HPP"
                        icon={Database}
                        variant="secondary"
                    />
                    <SummaryCard
                        title="Obat Stok Menipis"
                        value={`${summary.low_stock_count} Obat`}
                        description="Sisa stok dasar <= 10"
                        icon={AlertCircle}
                        variant="amber"
                    />
                    <SummaryCard
                        title="Batch Mendekati Expired"
                        value={`${summary.expiring_batches_count} Batch`}
                        description="Kedaluwarsa < 60 hari"
                        icon={ShieldAlert}
                        variant="amber"
                    />
                </section>

                <div
                    role="tablist"
                    aria-label="Bagian inventori"
                    className="flex gap-6 border-b border-slate-200 text-sm font-semibold"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'products'}
                        onClick={() => setActiveTab('products')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeTab === 'products'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Boxes className="size-4" aria-hidden="true" />
                        <span>Katalog Obat ({products.total})</span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'mutations'}
                        onClick={() => setActiveTab('mutations')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeTab === 'mutations'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Database className="size-4" aria-hidden="true" />
                        <span>Riwayat Mutasi Stok ({mutations.total})</span>
                    </button>
                </div>

                {activeTab === 'products' && (
                    <div className="space-y-4">
                        <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
                            <form
                                onSubmit={handleProductSearch}
                                className="flex flex-1 items-center gap-2"
                            >
                                <div className="relative flex-1">
                                    <Search
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
                                    />
                                    <Input
                                        ref={searchInputRef}
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari nama obat, barcode, atau satuan (tekan /)"
                                        className="h-11 border-slate-300 bg-slate-50/70 pl-10 pr-10 text-xs text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25 sm:h-9"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={handleClearProductSearch}
                                            aria-label="Hapus pencarian obat"
                                            className="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-700"
                                        >
                                            <X className="size-4" aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    className="h-11 shrink-0 border border-slate-300 bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200 sm:h-9"
                                >
                                    Cari
                                </Button>
                            </form>

                            <div className="w-full sm:w-[220px]">
                                <SearchableSelect
                                    options={STATUS_OPTIONS}
                                    value={statusFilter}
                                    onChange={handleStatusChange}
                                    placeholder="Pilih Status Stok"
                                    className="h-11 text-xs sm:h-9"
                                />
                            </div>
                        </div>

                        <ProductTable
                            products={products}
                            onEdit={openEditModal}
                            onAdjustStock={openAdjustModal}
                            onDelete={openDeleteDialog}
                        />
                    </div>
                )}

                {activeTab === 'mutations' && (
                    <div className="space-y-4">
                        <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
                            <form
                                onSubmit={handleMutationSearchSubmit}
                                className="flex flex-1 items-center gap-2"
                            >
                                <div className="relative flex-1">
                                    <Search
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
                                    />
                                    <Input
                                        ref={searchInputRef}
                                        value={mutationSearch}
                                        onChange={(e) => setMutationSearch(e.target.value)}
                                        placeholder="Cari obat, no. batch, no. invoice, atau supplier (tekan /)"
                                        className="h-11 border-slate-300 bg-slate-50/70 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25 sm:h-9"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    className="h-11 shrink-0 border border-slate-300 bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200 sm:h-9"
                                >
                                    Cari
                                </Button>
                            </form>

                            <div className="w-full sm:w-[240px]">
                                <SearchableSelect
                                    options={MUTATION_TYPE_OPTIONS}
                                    value={mutationType}
                                    onChange={handleMutationTypeChange}
                                    placeholder="Pilih Jenis Mutasi"
                                    className="h-11 text-xs sm:h-9"
                                />
                            </div>
                        </div>

                        <InventoryMutationsTable mutations={mutations} />
                    </div>
                )}
            </div>

            <ProductModal
                open={productModalOpen}
                onOpenChange={setProductModalOpen}
                product={selectedProduct}
                suppliers={suppliers}
            />

            <AdjustStockModal
                open={adjustModalOpen}
                onOpenChange={setAdjustModalOpen}
                product={adjustProduct}
                suppliers={suppliers}
            />

            <DeleteProductDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                product={productToDelete}
            />
        </>
    );
}
