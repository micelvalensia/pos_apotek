import * as React from 'react';
import { Head } from '@inertiajs/react';
import {
    Calendar,
    Coins,
    PackageCheck,
    Plus,
    Search,
    Truck,
    X,
} from 'lucide-react';
import { SummaryCard } from '@/components/summary-card';
import { DeleteSupplierDialog } from '@/components/suppliers/delete-supplier-dialog';
import { SupplierModal } from '@/components/suppliers/supplier-modal';
import { SupplierTable } from '@/components/suppliers/supplier-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSupplierFilters } from '@/hooks/use-supplier-filters';
import type { PaginatedData, Supplier, SupplierMetrics } from '@/types';

interface SuppliersIndexProps {
    suppliers: PaginatedData<Supplier>;
    metrics: SupplierMetrics;
    filters: {
        search?: string;
    };
}

export default function SuppliersIndex({
    suppliers,
    metrics,
    filters,
}: SuppliersIndexProps) {
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const {
        search,
        setSearch,
        handleSearch,
        handleClearSearch,
        modalOpen,
        setModalOpen,
        selectedSupplier,
        openCreateModal,
        openEditModal,
        deleteDialogOpen,
        setDeleteDialogOpen,
        supplierToDelete,
        openDeleteDialog,
    } = useSupplierFilters({ initialSearch: filters.search || '' });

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

    return (
        <>
            <Head title="Manajemen Supplier & PBF - POS Apotek" />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
                            <Truck className="size-6 text-teal-700" aria-hidden="true" />
                            <span>Data Rekanan Supplier &amp; PBF</span>
                        </h1>
                        <p className="mt-1 text-xs text-slate-600">
                            Kelola distributor resmi obat, Pedagang Besar Farmasi (PBF), riwayat pasokan batch, dan kontak distributor.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={openCreateModal}
                        className="h-11 gap-1.5 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        <span>Tambah Supplier Baru</span>
                    </Button>
                </header>

                <section
                    aria-label="Ringkasan supplier"
                    className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <SummaryCard
                        title="Total Supplier Terdaftar"
                        value={`${metrics.total_suppliers} PBF`}
                        description="Distributor resmi aktif"
                        icon={Truck}
                        variant="primary"
                    />
                    <SummaryCard
                        title="Total Pasokan Batch"
                        value={`${metrics.total_batches_received} Batch`}
                        description="Batch stok masuk dari supplier"
                        icon={PackageCheck}
                        variant="secondary"
                    />
                    <SummaryCard
                        title="Supplier Aktif (30 Hari)"
                        value={`${metrics.active_suppliers_last_30_days} PBF`}
                        description="Mengirim pasokan bulan ini"
                        icon={Calendar}
                        variant="sky"
                    />
                    <SummaryCard
                        title="Supplier Baru Bulan Ini"
                        value={`${metrics.new_suppliers_this_month} PBF`}
                        description="Registrasi supplier baru"
                        icon={Coins}
                        variant="amber"
                    />
                </section>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <form
                        onSubmit={handleSearch}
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
                                placeholder="Cari nama supplier, no. telepon, atau alamat (tekan /)"
                                className="h-11 border-slate-300 bg-slate-50/70 pl-10 pr-10 text-xs text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25 sm:h-9"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    aria-label="Hapus pencarian supplier"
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
                </div>

                <SupplierTable
                    suppliers={suppliers}
                    onEdit={openEditModal}
                    onDelete={openDeleteDialog}
                />
            </div>

            <SupplierModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                supplier={selectedSupplier}
            />

            <DeleteSupplierDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                supplier={supplierToDelete}
            />
        </>
    );
}
