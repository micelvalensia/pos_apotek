import * as React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Coins,
    Edit2,
    Layers,
    MessageCircle,
    PackageCheck,
    Phone,
    Truck,
} from 'lucide-react';
import { SummaryCard } from '@/components/summary-card';
import { SupplierBatchTable } from '@/components/suppliers/supplier-batch-table';
import { SupplierModal } from '@/components/suppliers/supplier-modal';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type {
    PaginatedData,
    Supplier,
    SupplierBatch,
    SupplierDetailMetrics,
} from '@/types';

interface SupplierShowProps {
    supplier: Supplier;
    metrics: SupplierDetailMetrics;
    batches: PaginatedData<SupplierBatch>;
}

function formatWhatsAppUrl(phone?: string | null) {
    if (!phone) return null;
    const cleaned = phone.replace(/\D/g, '');
    const formatted = cleaned.startsWith('0')
        ? `62${cleaned.substring(1)}`
        : cleaned;
    return `https://wa.me/${formatted}`;
}

export default function SupplierShow({
    supplier,
    metrics,
    batches,
}: SupplierShowProps) {
    const [editModalOpen, setEditModalOpen] = React.useState(false);
    const waUrl = formatWhatsAppUrl(supplier.phone);

    return (
        <>
            <Head title={`Detail Supplier: ${supplier.name} - POS Apotek`} />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/admin/suppliers"
                            aria-label="Kembali ke daftar supplier"
                            title="Kembali ke Daftar Supplier"
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:size-9"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                        </Link>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                    {supplier.name}
                                </h1>
                                <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800">
                                    SUP-{supplier.id.toString().padStart(4, '0')}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Riwayat transaksi pasokan obat dan informasi kontak rekanan distributor.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {waUrl && (
                            <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 sm:h-9"
                            >
                                <MessageCircle className="size-4" aria-hidden="true" />
                                <span>Chat WhatsApp</span>
                            </a>
                        )}

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditModalOpen(true)}
                            className="h-11 gap-1.5 border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                        >
                            <Edit2 className="size-3.5" aria-hidden="true" />
                            <span>Edit Profil</span>
                        </Button>
                    </div>
                </header>

                <section
                    aria-label="Profil dan ringkasan supplier"
                    className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
                >
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
                        <div className="space-y-3.5">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                                    <Truck className="size-6" aria-hidden="true" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900">
                                        {supplier.name}
                                    </h2>
                                    <span className="text-xs text-slate-600">
                                        Terdaftar: {formatDate(supplier.created_at)}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2.5 text-xs">
                                <div>
                                    <span className="block font-medium text-slate-600">
                                        Nomor Telepon:
                                    </span>
                                    <div className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold text-slate-900">
                                        <Phone
                                            className="size-3.5 text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <span>{supplier.phone || '—'}</span>
                                    </div>
                                </div>

                                <div>
                                    <span className="block font-medium text-slate-600">
                                        Alamat Distributor / PBF:
                                    </span>
                                    <p className="mt-0.5 leading-relaxed text-slate-800">
                                        {supplier.address || '—'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-8">
                        <SummaryCard
                            title="Total Pasokan Batch"
                            value={`${metrics.total_batches_supplied} Batch`}
                            description="Penerimaan stok dari supplier ini"
                            icon={Layers}
                            variant="primary"
                        />
                        <SummaryCard
                            title="Total Unit Diterima"
                            value={`${metrics.total_base_units_supplied.toLocaleString('id-ID')} Unit`}
                            description="Akumulasi kuantitas stok dasar"
                            icon={PackageCheck}
                            variant="secondary"
                        />
                        <SummaryCard
                            title="Estimasi Total Pengadaan"
                            value={formatCurrency(metrics.total_procurement_value)}
                            description="Nilai modal pembelian stok"
                            icon={Coins}
                            variant="sky"
                        />
                    </div>
                </section>

                <section aria-label="Riwayat pasokan batch" className="space-y-3">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Layers className="size-4 text-teal-700" aria-hidden="true" />
                        <span>Riwayat Pasokan Batch Obat dari Supplier Ini</span>
                    </h2>

                    <SupplierBatchTable batches={batches} />
                </section>
            </div>

            <SupplierModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
                supplier={supplier}
            />
        </>
    );
}
