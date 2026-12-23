import * as React from 'react';
import { useForm } from '@inertiajs/react';
import { Building2, Check, ImagePlus, Printer, QrCode, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { StoreSettings } from '@/types';

interface StoreSettingsFormProps {
    store: StoreSettings;
}

const PAPER_PRESETS = [
    { value: 58, label: '58 mm (Mini Thermal)' },
    { value: 80, label: '80 mm (Standar Kasir)' },
];

export function StoreSettingsForm({ store }: StoreSettingsFormProps) {
    const [qrisPreview, setQrisPreview] = React.useState<string | null>(
        store.qris_image_url ?? null,
    );
    const qrisInputRef = React.useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, recentlySuccessful } =
        useForm({
            name: store.name || '',
            address: store.address || '',
            phone: store.phone || '',
            receipt_footer: store.receipt_footer || '',
            receipt_paper_width: store.receipt_paper_width ?? 80,
            receipt_auto_print: Boolean(store.receipt_auto_print),
            qris_image: null as File | null,
            remove_qris_image: false,
            bank_name: store.bank_name || '',
            bank_account_number: store.bank_account_number || '',
            bank_account_holder: store.bank_account_holder || '',
        });

    const handleQrisChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (!file) return;
        setData((prev) => ({ ...prev, qris_image: file, remove_qris_image: false }));
        setQrisPreview(URL.createObjectURL(file));
    };

    const handleRemoveQris = () => {
        setData((prev) => ({ ...prev, qris_image: null, remove_qris_image: true }));
        setQrisPreview(null);
        if (qrisInputRef.current) {
            qrisInputRef.current.value = '';
        }
    };

    const paperWidth = Math.max(
        48,
        Math.min(120, Number(data.receipt_paper_width) || 80),
    );
    const paperSize =
        paperWidth <= 52
            ? 'ultra-compact'
            : paperWidth <= 58
              ? 'compact'
              : 'standard';
    const isPresetWidth = PAPER_PRESETS.some((p) => p.value === paperWidth);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/settings/store', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'Identitas apotek & format struk kasir berhasil diperbarui!',
                );
            },
            onError: () => {
                toast.error('Gagal menyimpan identitas apotek.');
            },
        });
    };

    return (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Form Input */}
            <div className="lg:col-span-7">
                <Card className="border-slate-200 bg-white shadow-xs">
                    <CardHeader className="border-b border-slate-100 pb-4">
                        <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <Building2
                                className="size-4 text-teal-700"
                                aria-hidden="true"
                            />
                            <span>Profil &amp; Format Struk Apotek</span>
                        </CardTitle>
                        <p className="text-xs text-slate-600">
                            Informasi identitas apotek dan ukuran kertas thermal yang digunakan pada struk kasir POS.
                        </p>
                    </CardHeader>

                    <CardContent className="p-5">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="store_name"
                                    className="text-xs font-semibold text-slate-800"
                                >
                                    Nama Apotek <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="store_name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Contoh: Apotek Medika Sehat"
                                    className="text-xs"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="store_phone"
                                    className="text-xs font-semibold text-slate-800"
                                >
                                    Nomor Telepon / Kontak{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <Input
                                    id="store_phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="Contoh: (021) 555-1234 / 0812-3456-7890"
                                    className="text-xs"
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="store_address"
                                    className="text-xs font-semibold text-slate-800"
                                >
                                    Alamat Lengkap Apotek{' '}
                                    <span className="text-red-600">*</span>
                                </Label>
                                <textarea
                                    id="store_address"
                                    rows={3}
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="Contoh: Jl. Kesehatan Raya No. 45, Jakarta Pusat"
                                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/25"
                                />
                                <InputError message={errors.address} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="receipt_footer"
                                    className="text-xs font-semibold text-slate-800"
                                >
                                    Catatan Kaki Struk (Footer Message)
                                </Label>
                                <Input
                                    id="receipt_footer"
                                    value={data.receipt_footer}
                                    onChange={(e) =>
                                        setData('receipt_footer', e.target.value)
                                    }
                                    placeholder="Contoh: Semoga Lekas Sembuh • Barang dibeli tidak dapat ditukar"
                                    className="text-xs"
                                />
                                <p className="text-xs text-slate-600">
                                    Pesan ucapan terima kasih atau ketentuan obat di bagian paling bawah struk.
                                </p>
                                <InputError message={errors.receipt_footer} />
                            </div>

                            <div className="space-y-2 border-t border-slate-100 pt-3">
                                <Label className="text-xs font-semibold text-slate-800">
                                    Ukuran Kertas Printer Thermal
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {PAPER_PRESETS.map((preset) => {
                                        const active = paperWidth === preset.value;
                                        return (
                                            <button
                                                key={preset.value}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() =>
                                                    setData(
                                                        'receipt_paper_width',
                                                        preset.value,
                                                    )
                                                }
                                                className={cn(
                                                    'h-10 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                                                    active
                                                        ? 'border-teal-700 bg-teal-700 text-white'
                                                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100',
                                                )}
                                            >
                                                {preset.label}
                                            </button>
                                        );
                                    })}
                                    <div className="flex items-center gap-1.5">
                                        <Label
                                            htmlFor="receipt_paper_width"
                                            className="text-xs text-slate-600"
                                        >
                                            Custom (mm):
                                        </Label>
                                        <Input
                                            id="receipt_paper_width"
                                            type="number"
                                            min={48}
                                            max={120}
                                            value={data.receipt_paper_width}
                                            onChange={(e) =>
                                                setData(
                                                    'receipt_paper_width',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={cn(
                                                'h-10 w-20 font-mono text-xs',
                                                !isPresetWidth &&
                                                    'border-teal-700 ring-1 ring-teal-700/30',
                                            )}
                                        />
                                    </div>
                                </div>
                                <InputError message={errors.receipt_paper_width} />
                            </div>

                            <label
                                htmlFor="receipt_auto_print"
                                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800"
                            >
                                <Checkbox
                                    id="receipt_auto_print"
                                    checked={data.receipt_auto_print}
                                    onCheckedChange={(checked) =>
                                        setData('receipt_auto_print', Boolean(checked))
                                    }
                                />
                                <span>
                                    <strong className="font-semibold">
                                        Auto-cetak struk setelah checkout
                                    </strong>
                                    <span className="block text-slate-600">
                                        Otomatis memunculkan dialog cetak begitu transaksi POS selesai.
                                    </span>
                                </span>
                            </label>

                            <div className="space-y-3 border-t border-slate-100 pt-3">
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                                    <QrCode
                                        className="size-4 text-teal-700"
                                        aria-hidden="true"
                                    />
                                    <span>Pembayaran Non-Tunai (QRIS &amp; Transfer Bank)</span>
                                </div>

                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="qris_image"
                                        className="text-xs font-semibold text-slate-800"
                                    >
                                        Gambar QRIS / Barcode Pembayaran Apotek
                                    </Label>
                                    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
                                        {qrisPreview ? (
                                            <img
                                                src={qrisPreview}
                                                alt="Preview QRIS Apotek"
                                                className="size-16 shrink-0 rounded-lg border border-slate-300 bg-white object-contain p-1"
                                            />
                                        ) : (
                                            <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-slate-500">
                                                <ImagePlus
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <Input
                                                id="qris_image"
                                                ref={qrisInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handleQrisChange}
                                                className="h-9 bg-white text-xs"
                                            />
                                            <p className="text-xs text-slate-600">
                                                Ditampilkan di modal checkout saat kasir memilih metode QRIS.
                                            </p>
                                        </div>
                                        {qrisPreview && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleRemoveQris}
                                                className="h-9 gap-1 border-red-200 text-xs text-red-700 hover:bg-red-50"
                                            >
                                                <X className="size-3.5" aria-hidden="true" />
                                                <span>Hapus</span>
                                            </Button>
                                        )}
                                    </div>
                                    <InputError message={errors.qris_image} />
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="bank_name"
                                            className="text-xs font-semibold text-slate-800"
                                        >
                                            Bank / Kartu
                                        </Label>
                                        <Input
                                            id="bank_name"
                                            value={data.bank_name}
                                            onChange={(e) =>
                                                setData('bank_name', e.target.value)
                                            }
                                            placeholder="Contoh: BCA / Mandiri"
                                            className="text-xs"
                                        />
                                        <InputError message={errors.bank_name} />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="bank_account_number"
                                            className="text-xs font-semibold text-slate-800"
                                        >
                                            Nomor Rekening
                                        </Label>
                                        <Input
                                            id="bank_account_number"
                                            value={data.bank_account_number}
                                            onChange={(e) =>
                                                setData(
                                                    'bank_account_number',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: 1234567890"
                                            className="font-mono text-xs"
                                        />
                                        <InputError
                                            message={errors.bank_account_number}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="bank_account_holder"
                                            className="text-xs font-semibold text-slate-800"
                                        >
                                            Atas Nama
                                        </Label>
                                        <Input
                                            id="bank_account_holder"
                                            value={data.bank_account_holder}
                                            onChange={(e) =>
                                                setData(
                                                    'bank_account_holder',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Nama pemilik rekening"
                                            className="text-xs"
                                        />
                                        <InputError
                                            message={errors.bank_account_holder}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                                {recentlySuccessful ? (
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                                        <Check className="size-3.5" aria-hidden="true" />
                                        <span>Tersimpan!</span>
                                    </span>
                                ) : (
                                    <span />
                                )}

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-10 gap-1.5 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                >
                                    {processing ? (
                                        <Spinner className="size-3.5" />
                                    ) : (
                                        <Save className="size-3.5" aria-hidden="true" />
                                    )}
                                    <span>Simpan Pengaturan</span>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* Live Receipt Preview & Test Print */}
            <div className="lg:col-span-5">
                <Card className="border-slate-200 bg-white shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <CardTitle className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Printer
                                className="size-3.5 text-teal-700"
                                aria-hidden="true"
                            />
                            <span>Preview Struk ({paperWidth}mm)</span>
                        </CardTitle>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.print()}
                            className="h-9 gap-1.5 border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                            <Printer className="size-3.5" aria-hidden="true" />
                            <span>Print Contoh Struk</span>
                        </Button>
                    </CardHeader>

                    <CardContent className="flex justify-center p-4">
                        <div
                            id="printable-receipt"
                            data-paper-size={paperSize}
                            style={
                                {
                                    '--receipt-width': `${paperWidth}mm`,
                                    width: `${Math.min(320, Math.round(paperWidth * 3.78))}px`,
                                } as React.CSSProperties
                            }
                            className={cn(
                                'space-y-2 rounded-lg border border-dashed border-slate-300 bg-amber-50/40 font-mono text-slate-900',
                                paperSize === 'ultra-compact'
                                    ? 'p-2 text-[9px] leading-tight'
                                    : paperSize === 'compact'
                                      ? 'p-2.5 text-[10px] leading-snug'
                                      : 'p-3.5 text-[11px]',
                            )}
                        >
                            <div className="space-y-0.5 text-center">
                                <p className="text-xs font-bold uppercase tracking-tight text-slate-900">
                                    {data.name || 'NAMA APOTEK'}
                                </p>
                                <p className="text-[10px] leading-tight text-slate-700">
                                    {data.address || 'Alamat Apotek'}
                                </p>
                                <p className="text-[10px] text-slate-700">
                                    Telp: {data.phone || '-'}
                                </p>
                            </div>

                            <div className="space-y-0.5 border-t border-dashed border-slate-400 pt-1.5 text-[10px] text-slate-700">
                                <div className="flex justify-between">
                                    <span>No: TRX-CONTOH-001</span>
                                    <span>23/12/2026</span>
                                </div>
                                <div>Kasir: Kasir Utama</div>
                            </div>

                            <div className="space-y-1 border-t border-dashed border-slate-400 pt-1.5 text-[10px]">
                                <div className="flex justify-between font-semibold text-slate-900">
                                    <span>Paracetamol 500mg</span>
                                    <span className="tabular-nums">Rp 15.000</span>
                                </div>
                                <div className="text-slate-700">1 Strip x Rp 15.000</div>
                                <div className="flex justify-between font-semibold text-slate-900">
                                    <span>Amoxicillin 500mg</span>
                                    <span className="tabular-nums">Rp 25.000</span>
                                </div>
                                <div className="text-slate-700">1 Strip x Rp 25.000</div>
                            </div>

                            <div className="space-y-0.5 border-t border-dashed border-slate-400 pt-1.5 text-[10px] text-slate-800">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span className="tabular-nums">Rp 40.000</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>PPN (11%):</span>
                                    <span className="tabular-nums">Rp 4.400</span>
                                </div>
                                <div className="flex justify-between border-t border-slate-300 pt-1 text-xs font-bold text-slate-900">
                                    <span>TOTAL:</span>
                                    <span className="tabular-nums">Rp 44.400</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Bayar (TUNAI):</span>
                                    <span className="tabular-nums">Rp 50.000</span>
                                </div>
                                <div className="flex justify-between font-bold">
                                    <span>Kembalian:</span>
                                    <span className="tabular-nums">Rp 5.600</span>
                                </div>
                            </div>

                            <div className="border-t border-dashed border-slate-400 pt-1.5 text-center text-[10px] italic text-slate-700">
                                {data.receipt_footer || 'Terima kasih atas kunjungan Anda'}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
