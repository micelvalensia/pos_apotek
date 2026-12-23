import * as React from 'react';
import { usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Banknote,
    Check,
    CheckCircle2,
    Copy,
    CreditCard,
    Info,
    QrCode,
    Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn, formatCurrency } from '@/lib/utils';
import type { CartItem, SaleReceipt, StoreSettings } from '@/types';

type PaymentMethod = 'cash' | 'qris' | 'transfer';

interface PosCheckoutModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cart: CartItem[];
    store: StoreSettings;
    subtotal: number;
    taxPercentage: number;
    isTaxActive: boolean;
    onCheckoutSuccess: (receipt: SaleReceipt) => void;
}

const PAYMENT_METHODS: Array<{
    id: PaymentMethod;
    label: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
    { id: 'cash', label: 'Tunai', icon: Banknote },
    { id: 'qris', label: 'QRIS', icon: QrCode },
    { id: 'transfer', label: 'Transfer / Debit', icon: CreditCard },
];

export function PosCheckoutModal({
    open,
    onOpenChange,
    cart,
    store,
    subtotal,
    taxPercentage,
    isTaxActive,
    onCheckoutSuccess,
}: PosCheckoutModalProps) {
    const page = usePage();
    const pageCsrfToken = (page?.props as Record<string, unknown>)?.csrf_token as
        | string
        | undefined;
    const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('cash');
    const [cashTendered, setCashTendered] = React.useState<string>('');
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [submitError, setSubmitError] = React.useState<string | null>(null);

    const effectiveRate = isTaxActive ? Number(taxPercentage || 0) : 0;
    const taxAmount = (subtotal * effectiveRate) / 100;
    const grandTotal = subtotal + taxAmount;
    const totalQty = React.useMemo(
        () => cart.reduce((acc, item) => acc + item.qty, 0),
        [cart],
    );

    React.useEffect(() => {
        if (!open) return;
        setCashTendered(String(grandTotal));
        setPaymentMethod('cash');
        setSubmitError(null);
    }, [open, grandTotal]);

    const cashValue = Number(cashTendered || 0);
    const changeAmount = paymentMethod === 'cash' ? Math.max(0, cashValue - grandTotal) : 0;
    const isCashInsufficient = paymentMethod === 'cash' && cashValue < grandTotal;

    const quickCashOptions = React.useMemo(() => {
        const exact = grandTotal;
        const roundToNext10k = Math.ceil(grandTotal / 10000) * 10000;
        const roundToNext50k = Math.ceil(grandTotal / 50000) * 50000;
        const roundToNext100k = Math.ceil(grandTotal / 100000) * 100000;

        const options = [exact];
        if (roundToNext10k > exact && !options.includes(roundToNext10k)) {
            options.push(roundToNext10k);
        }
        if (roundToNext50k > exact && !options.includes(roundToNext50k)) {
            options.push(roundToNext50k);
        }
        if (roundToNext100k > exact && !options.includes(roundToNext100k)) {
            options.push(roundToNext100k);
        }
        if (!options.includes(50000) && exact < 50000) options.push(50000);
        if (!options.includes(100000) && exact < 100000) options.push(100000);

        return options.sort((a, b) => a - b).slice(0, 5);
    }, [grandTotal]);

    const handleSubmitCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (cart.length === 0) {
            setSubmitError('Keranjang belanja masih kosong.');
            return;
        }

        if (isCashInsufficient) {
            setSubmitError('Uang tunai yang diterima kurang dari total tagihan.');
            return;
        }

        setIsProcessing(true);

        const metaCsrf =
            typeof document !== 'undefined'
                ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                : null;

        const rawCsrf = pageCsrfToken || metaCsrf || '';

        let xsrfCookieToken = '';
        if (typeof document !== 'undefined') {
            const xsrfMatch = document.cookie
                .split('; ')
                .find((row) => row.startsWith('XSRF-TOKEN='))
                ?.split('=')[1];
            if (xsrfMatch) {
                xsrfCookieToken = decodeURIComponent(xsrfMatch);
            }
        }

        const payload = {
            _token: rawCsrf,
            items: cart.map((item) => ({
                product_id: item.product_id,
                unit_id: item.unit_id,
                qty: item.qty,
            })),
            payment_method: paymentMethod,
            paid_amount: paymentMethod === 'cash' ? cashValue : grandTotal,
        };

        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };

            if (rawCsrf) headers['X-CSRF-TOKEN'] = rawCsrf;
            if (xsrfCookieToken) headers['X-XSRF-TOKEN'] = xsrfCookieToken;

            const response = await fetch('/pos/checkout', {
                method: 'POST',
                credentials: 'same-origin',
                headers,
                body: JSON.stringify(payload),
            });

            if (response.status === 419) {
                const expiredMessage = 'Sesi transaksi kedaluwarsa. Halaman akan dimuat ulang.';
                setSubmitError(expiredMessage);
                toast.error(expiredMessage);
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
                return;
            }

            const result = await response.json();

            if (response.ok && result.success) {
                toast.success('Transaksi penjualan berhasil diproses.');
                onOpenChange(false);
                onCheckoutSuccess(result.receipt);
            } else {
                const message = result.message || 'Gagal memproses checkout transaksi.';
                setSubmitError(message);
                toast.error(message);
            }
        } catch {
            const networkError = 'Terjadi kesalahan koneksi server saat memproses pembayaran.';
            setSubmitError(networkError);
            toast.error(networkError);
        } finally {
            setIsProcessing(false);
        }
    };

    const storeDisplayName = store.name || 'Apotek';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[520px]">
                <form onSubmit={handleSubmitCheckout} className="space-y-4">
                    <DialogHeader>
                        <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
                            <Wallet className="size-5" aria-hidden="true" />
                            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                                Pembayaran Transaksi POS
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400">
                            Pilih metode pembayaran dan pastikan nominal diterima sesuai total tagihan.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="rounded-xl border border-teal-200 bg-teal-50/75 p-4 dark:border-teal-900 dark:bg-teal-950/40">
                        <dl className="space-y-1.5 text-xs">
                            <div className="flex items-center justify-between text-slate-700 dark:text-neutral-200">
                                <dt>Subtotal ({totalQty} item)</dt>
                                <dd className="font-mono font-semibold tabular-nums">
                                    {formatCurrency(subtotal)}
                                </dd>
                            </div>

                            {effectiveRate > 0 && (
                                <div className="flex items-center justify-between text-teal-800 dark:text-teal-300">
                                    <dt>PPN ({effectiveRate}%)</dt>
                                    <dd className="font-mono font-semibold tabular-nums">
                                        +{formatCurrency(taxAmount)}
                                    </dd>
                                </div>
                            )}

                            <div className="flex items-baseline justify-between border-t border-teal-200 pt-2.5 dark:border-teal-800">
                                <dt className="text-xs font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                                    Total Tagihan
                                </dt>
                                <dd className="font-mono text-xl font-bold tabular-nums text-teal-800 dark:text-teal-200">
                                    {formatCurrency(grandTotal)}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <fieldset className="space-y-2">
                        <legend className="text-xs font-semibold text-slate-800 dark:text-neutral-200">
                            Metode Pembayaran
                        </legend>
                        <div
                            role="radiogroup"
                            aria-label="Metode pembayaran"
                            className="grid grid-cols-3 gap-2"
                        >
                            {PAYMENT_METHODS.map((method) => {
                                const Icon = method.icon;
                                const isSelected = paymentMethod === method.id;
                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => {
                                            setPaymentMethod(method.id);
                                            setSubmitError(null);
                                        }}
                                        className={cn(
                                            'relative flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1',
                                            isSelected
                                                ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950 dark:text-teal-200'
                                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800',
                                        )}
                                    >
                                        {isSelected && (
                                            <Check
                                                aria-hidden="true"
                                                className="absolute top-1.5 right-1.5 size-3.5 text-teal-700 dark:text-teal-300"
                                            />
                                        )}
                                        <Icon className="size-4" aria-hidden={true} />
                                        <span>{method.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    {paymentMethod === 'cash' && (
                        <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-neutral-800">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="pos-cash-input"
                                    className="text-xs font-semibold text-slate-800 dark:text-neutral-200"
                                >
                                    Uang Diterima (Rp)
                                </Label>
                                <Input
                                    id="pos-cash-input"
                                    type="number"
                                    min={0}
                                    step={1000}
                                    inputMode="numeric"
                                    value={cashTendered}
                                    onChange={(e) => {
                                        setCashTendered(e.target.value);
                                        if (submitError) setSubmitError(null);
                                    }}
                                    aria-invalid={isCashInsufficient}
                                    aria-describedby="pos-cash-change-status"
                                    className="h-11 bg-white font-mono text-base font-bold tabular-nums text-slate-900 dark:bg-neutral-950 dark:text-white"
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <span className="block text-xs font-medium text-slate-600 dark:text-neutral-400">
                                    Nominal Cepat
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {quickCashOptions.map((opt) => {
                                        const isSelected = cashValue === opt;
                                        return (
                                            <button
                                                key={opt}
                                                type="button"
                                                aria-pressed={isSelected}
                                                onClick={() => setCashTendered(String(opt))}
                                                className={cn(
                                                    'min-h-10 rounded-lg border px-3 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1 sm:min-h-9',
                                                    isSelected
                                                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-500 dark:text-slate-950'
                                                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800',
                                                )}
                                            >
                                                {opt === grandTotal ? 'Uang Pas' : formatCurrency(opt)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div
                                id="pos-cash-change-status"
                                role={isCashInsufficient ? 'alert' : 'status'}
                                aria-live="polite"
                                className={cn(
                                    'flex items-center justify-between gap-2 rounded-lg border px-3.5 py-3 text-xs',
                                    isCashInsufficient
                                        ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200',
                                )}
                            >
                                <span className="flex items-center gap-1.5 font-semibold">
                                    {isCashInsufficient ? (
                                        <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                                    ) : (
                                        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                                    )}
                                    <span>
                                        {isCashInsufficient ? 'Uang Kurang' : 'Kembalian Pelanggan'}
                                    </span>
                                </span>
                                <span className="font-mono text-base font-bold tabular-nums">
                                    {isCashInsufficient
                                        ? formatCurrency(grandTotal - cashValue)
                                        : formatCurrency(changeAmount)}
                                </span>
                            </div>
                        </div>
                    )}

                    {paymentMethod === 'qris' && (
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                            <div className="flex items-center justify-between gap-2 font-semibold text-slate-900">
                                <span className="flex items-center gap-2">
                                    <QrCode
                                        className="size-4 text-teal-700"
                                        aria-hidden="true"
                                    />
                                    <span>Pembayaran QRIS</span>
                                </span>
                                <span className="font-mono font-bold tabular-nums text-teal-800">
                                    {formatCurrency(grandTotal)}
                                </span>
                            </div>

                            {store.qris_image_url ? (
                                <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white p-3">
                                    <img
                                        src={store.qris_image_url}
                                        alt={`QRIS ${storeDisplayName}`}
                                        className="max-h-56 w-auto rounded-md object-contain"
                                    />
                                    <p className="text-center text-xs text-slate-600">
                                        Pindai QRIS <strong>{storeDisplayName}</strong>, lalu selesaikan transaksi setelah pembayaran masuk.
                                    </p>
                                </div>
                            ) : (
                                <p className="leading-relaxed text-slate-700">
                                    Arahkan pelanggan memindai kode QRIS fisik milik{' '}
                                    <strong className="font-semibold">{storeDisplayName}</strong> sebesar{' '}
                                    <strong className="font-mono font-semibold tabular-nums">
                                        {formatCurrency(grandTotal)}
                                    </strong>
                                    . (Anda juga dapat mengunggah gambar QRIS di Pengaturan Apotek.)
                                </p>
                            )}
                        </div>
                    )}

                    {paymentMethod === 'transfer' && (
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                            <div className="flex items-center justify-between gap-2 font-semibold text-slate-900">
                                <span className="flex items-center gap-2">
                                    <Info
                                        className="size-4 text-teal-700"
                                        aria-hidden="true"
                                    />
                                    <span>Transfer Bank / EDC Debit</span>
                                </span>
                                <span className="font-mono font-bold tabular-nums text-teal-800">
                                    {formatCurrency(grandTotal)}
                                </span>
                            </div>

                            {store.bank_name || store.bank_account_number ? (
                                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3">
                                    {store.bank_name && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600">Bank / Kartu</span>
                                            <strong className="font-bold text-slate-900">
                                                {store.bank_name}
                                            </strong>
                                        </div>
                                    )}
                                    {store.bank_account_number && (
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-slate-600">No. Rekening</span>
                                            <div className="flex items-center gap-1.5">
                                                <strong className="font-mono text-sm font-bold text-slate-900">
                                                    {store.bank_account_number}
                                                </strong>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigator.clipboard?.writeText(
                                                            store.bank_account_number || '',
                                                        );
                                                        toast.success('Nomor rekening disalin!');
                                                    }}
                                                    aria-label="Salin nomor rekening"
                                                    className="inline-flex size-7 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <Copy className="size-3.5" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    {store.bank_account_holder && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600">Atas Nama</span>
                                            <strong className="font-semibold text-slate-900">
                                                {store.bank_account_holder}
                                            </strong>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="leading-relaxed text-slate-700">
                                    Pastikan struk mesin EDC Debit atau bukti transfer ke rekening resmi{' '}
                                    <strong className="font-semibold">{storeDisplayName}</strong> sebesar{' '}
                                    <strong className="font-mono font-semibold tabular-nums">
                                        {formatCurrency(grandTotal)}
                                    </strong>{' '}
                                    sudah terverifikasi sebelum menyelesaikan transaksi.
                                </p>
                            )}
                        </div>
                    )}

                    {submitError && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                            <span>{submitError}</span>
                        </div>
                    )}

                    <DialogFooter className="gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isProcessing}
                            className="h-11 rounded-lg border-slate-300 text-xs font-semibold text-slate-800 dark:border-neutral-700 dark:text-neutral-200"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={isProcessing || isCashInsufficient}
                            className="h-11 rounded-lg bg-teal-700 px-5 text-xs font-semibold text-white hover:bg-teal-800 active:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                        >
                            {isProcessing ? (
                                <>
                                    <Spinner className="size-4" aria-hidden="true" />
                                    <span>Memproses transaksi...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="size-4" aria-hidden="true" />
                                    <span>Selesaikan Transaksi ({formatCurrency(grandTotal)})</span>
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
