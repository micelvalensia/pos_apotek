import * as React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Barcode,
    Coins,
    Database,
    Edit2,
    Layers,
    PackagePlus,
} from 'lucide-react';
import { AdjustStockModal } from '@/components/inventory/adjust-stock-modal';
import { ProductBatchesTable } from '@/components/inventory/product-batches-table';
import { ProductModal } from '@/components/inventory/product-modal';
import {
    ProductMutationsTable,
    type ProductMutationDetail,
} from '@/components/inventory/product-mutations-table';
import { SummaryCard } from '@/components/summary-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatCurrency } from '@/lib/utils';
import type { Product, ProductBatch, Supplier } from '@/types';

interface ProductShowProps {
    product: Product;
    metrics: {
        total_stock: number;
        total_stock_value: number;
        active_batches_count: number;
    };
    batches: ProductBatch[];
    mutations: ProductMutationDetail[];
    suppliers: Supplier[];
}

export default function ProductShow({
    product,
    metrics,
    batches,
    mutations,
    suppliers,
}: ProductShowProps) {
    const [adjustModalOpen, setAdjustModalOpen] = React.useState(false);
    const [editModalOpen, setEditModalOpen] = React.useState(false);
    const [activeSection, setActiveSection] = React.useState<
        'batches' | 'mutations'
    >('batches');

    return (
        <>
            <Head title={`Detail Obat: ${product.name} - POS Apotek`} />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/admin/inventory"
                            aria-label="Kembali ke katalog inventori"
                            title="Kembali ke Katalog"
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:size-9"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                        </Link>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                    {product.name}
                                </h1>
                                <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800">
                                    {product.base_unit_name}
                                </span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-600">
                                <Barcode className="size-3.5" aria-hidden="true" />
                                <span className="font-mono">
                                    Barcode: {product.barcode || 'Non-Barcode'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            onClick={() => setAdjustModalOpen(true)}
                            className="h-11 gap-1.5 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                        >
                            <PackagePlus className="size-4" aria-hidden="true" />
                            <span>Inbound Masuk (Terima Batch)</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditModalOpen(true)}
                            className="h-11 gap-1.5 border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                        >
                            <Edit2 className="size-3.5" aria-hidden="true" />
                            <span>Edit Obat &amp; Satuan</span>
                        </Button>
                    </div>
                </header>

                <section
                    aria-label="Ringkasan stok produk"
                    className="grid gap-3.5 sm:grid-cols-3"
                >
                    <SummaryCard
                        title="Total Stok Fisik Tersedia"
                        value={`${metrics.total_stock.toLocaleString('id-ID')} ${product.base_unit_name}`}
                        description="Stok dasar dari batch aktif non-expired"
                        icon={Layers}
                        variant="primary"
                    />
                    <SummaryCard
                        title="Estimasi Total Modal HPP"
                        value={formatCurrency(metrics.total_stock_value)}
                        description="Akumulasi modal beli seluruh batch"
                        icon={Coins}
                        variant="secondary"
                    />
                    <SummaryCard
                        title="Total Batch Aktif"
                        value={`${metrics.active_batches_count} Batch`}
                        description="Batch obat dengan sisa stok > 0"
                        icon={Database}
                        variant="sky"
                    />
                </section>

                <section
                    aria-label="Konfigurasi satuan jual"
                    className="rounded-xl border border-slate-200 bg-white p-4"
                >
                    <h2 className="mb-3 text-xs font-bold text-slate-900">
                        Konfigurasi Satuan Jual &amp; Multiplier
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {product.units &&
                            product.units.map((unit) => (
                                <div
                                    key={unit.id}
                                    className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-900">
                                            {unit.unit_name}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="border-slate-300 font-mono text-xs text-slate-700"
                                        >
                                            {unit.multiplier}x {product.base_unit_name}
                                        </Badge>
                                    </div>
                                    <p className="font-mono text-sm font-bold tabular-nums text-teal-700">
                                        {formatCurrency(unit.selling_price)}
                                    </p>
                                </div>
                            ))}
                    </div>
                </section>

                <div
                    role="tablist"
                    aria-label="Detail batch dan mutasi"
                    className="flex gap-6 border-b border-slate-200 text-sm font-semibold"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'batches'}
                        onClick={() => setActiveSection('batches')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeSection === 'batches'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Layers className="size-4" aria-hidden="true" />
                        <span>Daftar Batch Stok ({batches.length})</span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'mutations'}
                        onClick={() => setActiveSection('mutations')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeSection === 'mutations'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Database className="size-4" aria-hidden="true" />
                        <span>Riwayat Mutasi Obat Ini ({mutations.length})</span>
                    </button>
                </div>

                {activeSection === 'batches' && (
                    <ProductBatchesTable
                        batches={batches}
                        baseUnitName={product.base_unit_name}
                    />
                )}

                {activeSection === 'mutations' && (
                    <ProductMutationsTable mutations={mutations} />
                )}
            </div>

            <AdjustStockModal
                open={adjustModalOpen}
                onOpenChange={setAdjustModalOpen}
                product={product}
                suppliers={suppliers}
            />

            <ProductModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
                product={product}
                suppliers={suppliers}
            />
        </>
    );
}
