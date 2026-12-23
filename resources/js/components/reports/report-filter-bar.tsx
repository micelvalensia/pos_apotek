import * as React from 'react';
import { router } from '@inertiajs/react';
import { Calendar, ChevronDown, Download, Filter, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { cn } from '@/lib/utils';
import type { ReportFilterState } from '@/types';

interface ReportFilterBarProps {
    filters: ReportFilterState;
    cashiers: Array<{ id: number; name: string }>;
    products: Array<{ id: number; name: string }>;
}

const PRESET_OPTIONS = [
    { key: 'today', label: 'Hari Ini' },
    { key: '7_days', label: '7 Hari Terakhir' },
    { key: 'this_month', label: 'Bulan Ini' },
    { key: 'last_month', label: 'Bulan Lalu' },
    { key: 'this_year', label: 'Tahun Ini' },
];

const PAYMENT_OPTIONS = [
    { value: 'all', label: 'Semua Metode Bayar' },
    { value: 'cash', label: 'Tunai (Cash)' },
    { value: 'qris', label: 'QRIS' },
    { value: 'transfer', label: 'Transfer Bank' },
    { value: 'debit', label: 'Kartu Debit' },
];

function computePresetDates(presetKey: string): { startStr: string; endStr: string } {
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today);

    if (presetKey === '7_days') {
        start.setDate(today.getDate() - 6);
    } else if (presetKey === 'this_month') {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
    } else if (presetKey === 'last_month') {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
    } else if (presetKey === 'this_year') {
        start = new Date(today.getFullYear(), 0, 1);
    }

    const formatYMD = (d: Date) => d.toISOString().split('T')[0];
    return { startStr: formatYMD(start), endStr: formatYMD(end) };
}

export function ReportFilterBar({
    filters,
    cashiers,
    products,
}: ReportFilterBarProps) {
    const [startDate, setStartDate] = React.useState(filters.start_date || '');
    const [endDate, setEndDate] = React.useState(filters.end_date || '');
    const [userId, setUserId] = React.useState(filters.user_id || 'all');
    const [productId, setProductId] = React.useState(filters.product_id || 'all');
    const [paymentMethod, setPaymentMethod] = React.useState(
        filters.payment_method || 'all',
    );
    const [search, setSearch] = React.useState(filters.search || '');
    const [preset, setPreset] = React.useState(filters.preset || 'this_month');

    const applyPreset = (presetKey: string) => {
        setPreset(presetKey);
        const { startStr, endStr } = computePresetDates(presetKey);
        setStartDate(startStr);
        setEndDate(endStr);

        router.get(
            '/admin/reports',
            {
                start_date: startStr,
                end_date: endStr,
                user_id: userId !== 'all' ? userId : undefined,
                product_id: productId !== 'all' ? productId : undefined,
                payment_method: paymentMethod !== 'all' ? paymentMethod : undefined,
                search: search.trim() ? search.trim() : undefined,
                preset: presetKey,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleApplyFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/reports',
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
                user_id: userId !== 'all' ? userId : undefined,
                product_id: productId !== 'all' ? productId : undefined,
                payment_method: paymentMethod !== 'all' ? paymentMethod : undefined,
                search: search.trim() ? search.trim() : undefined,
                preset: 'custom',
            },
            { preserveState: true, replace: true },
        );
    };

    const handleReset = () => {
        setUserId('all');
        setProductId('all');
        setPaymentMethod('all');
        setSearch('');
        setPreset('this_month');
        const { startStr, endStr } = computePresetDates('this_month');
        setStartDate(startStr);
        setEndDate(endStr);

        router.get(
            '/admin/reports',
            {
                start_date: startStr,
                end_date: endStr,
                preset: 'this_month',
            },
            { preserveState: true, replace: true },
        );
    };

    const handleExport = (scope: 'all' | 'summary' | 'transactions') => {
        const params = new URLSearchParams();
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);
        if (userId !== 'all') params.append('user_id', userId);
        if (productId !== 'all') params.append('product_id', productId);
        if (paymentMethod !== 'all') params.append('payment_method', paymentMethod);
        if (search.trim()) params.append('search', search.trim());
        params.append('scope', scope);

        window.open(`/admin/reports/export?${params.toString()}`, '_blank');
    };

    return (
        <section
            aria-label="Filter laporan penjualan"
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
        >
            <div className="flex flex-col gap-2.5 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 flex items-center gap-1 text-xs font-bold text-slate-800">
                        <Calendar className="size-3.5 text-teal-700" aria-hidden="true" />
                        <span>Periode:</span>
                    </span>
                    {PRESET_OPTIONS.map((p) => {
                        const isActive = preset === p.key;
                        return (
                            <button
                                key={p.key}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => applyPreset(p.key)}
                                className={cn(
                                    'min-h-10 rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:min-h-8',
                                    isActive
                                        ? 'border-teal-700 bg-teal-700 text-white'
                                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100',
                                )}
                            >
                                {p.label}
                            </button>
                        );
                    })}
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11 shrink-0 gap-1.5 border-slate-300 text-xs font-semibold text-slate-800 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-8"
                        >
                            <Download className="size-3.5 text-teal-700" aria-hidden="true" />
                            <span>Ekspor Excel (.xlsx)</span>
                            <ChevronDown className="size-3.5 text-slate-600" aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem
                            onClick={() => handleExport('all')}
                            className="cursor-pointer text-xs font-medium"
                        >
                            Lengkap (Summary + Transaksi)
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleExport('summary')}
                            className="cursor-pointer text-xs font-medium"
                        >
                            Summary &amp; Grafik Saja
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleExport('transactions')}
                            className="cursor-pointer text-xs font-medium"
                        >
                            Rincian Transaksi Saja
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <form
                onSubmit={handleApplyFilter}
                className="grid grid-cols-1 items-end gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-7"
            >
                <div className="space-y-1">
                    <Label
                        htmlFor="report_invoice_search"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Cari No. Nota
                    </Label>
                    <div className="relative">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-500"
                        />
                        <Input
                            id="report_invoice_search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="TRX-..."
                            className="h-11 pl-8 font-mono text-xs sm:h-9"
                        />
                    </div>
                </div>
                <div className="space-y-1">
                    <Label
                        htmlFor="report_start_date"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Dari Tanggal
                    </Label>
                    <Input
                        id="report_start_date"
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                            setStartDate(e.target.value);
                            setPreset('custom');
                        }}
                        className="h-11 font-mono text-xs sm:h-9"
                    />
                </div>

                <div className="space-y-1">
                    <Label
                        htmlFor="report_end_date"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Sampai Tanggal
                    </Label>
                    <Input
                        id="report_end_date"
                        type="date"
                        value={endDate}
                        onChange={(e) => {
                            setEndDate(e.target.value);
                            setPreset('custom');
                        }}
                        className="h-11 font-mono text-xs sm:h-9"
                    />
                </div>

                <div className="space-y-1">
                    <Label
                        htmlFor="report_cashier"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Pilih Kasir
                    </Label>
                    <SearchableSelect
                        id="report_cashier"
                        placeholder="Semua Kasir"
                        searchPlaceholder="Cari nama kasir..."
                        options={[
                            { value: 'all', label: 'Semua Kasir' },
                            ...cashiers.map((c) => ({
                                value: c.id,
                                label: c.name,
                            })),
                        ]}
                        value={userId}
                        onChange={(val) => setUserId(val)}
                        className="h-11 text-xs sm:h-9"
                    />
                </div>

                <div className="space-y-1">
                    <Label
                        htmlFor="report_product"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Filter Obat
                    </Label>
                    <SearchableSelect
                        id="report_product"
                        placeholder="Semua Produk"
                        searchPlaceholder="Cari nama obat..."
                        options={[
                            { value: 'all', label: 'Semua Produk Obat' },
                            ...products.map((p) => ({
                                value: p.id,
                                label: p.name,
                            })),
                        ]}
                        value={productId}
                        onChange={(val) => setProductId(val)}
                        className="h-11 text-xs sm:h-9"
                    />
                </div>

                <div className="space-y-1">
                    <Label
                        htmlFor="report_payment"
                        className="text-xs font-semibold text-slate-700"
                    >
                        Metode Bayar
                    </Label>
                    <SearchableSelect
                        id="report_payment"
                        placeholder="Semua Metode"
                        searchPlaceholder="Cari metode..."
                        options={PAYMENT_OPTIONS}
                        value={paymentMethod}
                        onChange={(val) => setPaymentMethod(val)}
                        className="h-11 text-xs sm:h-9"
                    />
                </div>

                <div className="flex items-center gap-1.5">
                    <Button
                        type="submit"
                        className="h-11 flex-1 gap-1 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                    >
                        <Filter className="size-3.5" aria-hidden="true" />
                        <span>Terapkan</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleReset}
                        aria-label="Reset filter laporan"
                        title="Reset Filter"
                        className="h-11 px-3 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9 sm:px-2.5"
                    >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                    </Button>
                </div>
            </form>
        </section>
    );
}
