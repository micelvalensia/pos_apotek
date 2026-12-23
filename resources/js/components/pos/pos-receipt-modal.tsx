import * as React from 'react';
import { CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/utils';
import type { SaleReceipt } from '@/types';

interface PosReceiptModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    receipt: SaleReceipt | null;
    onNewTransaction: () => void;
}

export function PosReceiptModal({
    open,
    onOpenChange,
    receipt,
    onNewTransaction,
}: PosReceiptModalProps) {
    const lastAutoPrintedInvoiceRef = React.useRef<string | null>(null);

    React.useEffect(() => {
        if (!open || !receipt?.store.receipt_auto_print) return;
        if (lastAutoPrintedInvoiceRef.current === receipt.invoice_number) return;
        lastAutoPrintedInvoiceRef.current = receipt.invoice_number;

        const timer = setTimeout(() => window.print(), 250);
        return () => clearTimeout(timer);
    }, [open, receipt]);

    if (!receipt) return null;

    const paperWidth = receipt.store.receipt_paper_width ?? 80;
    const paperSize =
        paperWidth <= 52
            ? 'ultra-compact'
            : paperWidth <= 58
              ? 'compact'
              : 'standard';

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[420px]">
                <DialogHeader className="text-center sm:text-center">
                    <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                        <CheckCircle2 className="size-6" aria-hidden="true" />
                    </div>
                    <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                        Transaksi Berhasil
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400">
                        Struk pembayaran siap dicetak untuk pelanggan.
                    </DialogDescription>
                </DialogHeader>

                <div
                    id="printable-receipt"
                    data-paper-size={paperSize}
                    style={
                        {
                            '--receipt-width': `${paperWidth}mm`,
                        } as React.CSSProperties
                    }
                    className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                >
                    <div className="space-y-0.5 text-center">
                        <p className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                            {receipt.store.name}
                        </p>
                        <p className="text-[11px] leading-snug text-slate-600 dark:text-neutral-300">
                            {receipt.store.address}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-300">
                            Telp: {receipt.store.phone}
                        </p>
                    </div>

                    <div className="my-2 border-t border-dashed border-slate-300 dark:border-neutral-700" />

                    <dl className="space-y-1 text-[11px] text-slate-700 dark:text-neutral-300">
                        <div className="flex justify-between gap-2">
                            <dt>No. Nota</dt>
                            <dd className="font-bold text-slate-900 dark:text-white">
                                {receipt.invoice_number}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt>Waktu</dt>
                            <dd>{receipt.date}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt>Kasir</dt>
                            <dd>{receipt.cashier_name}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt>Metode</dt>
                            <dd className="font-bold uppercase">{receipt.payment_method}</dd>
                        </div>
                    </dl>

                    <div className="my-2 border-t border-dashed border-slate-300 dark:border-neutral-700" />

                    <ul className="space-y-2 py-0.5">
                        {receipt.items.map((item, idx) => (
                            <li key={`${item.product_id}-${item.unit_id}-${idx}`} className="space-y-0.5">
                                <p className="font-bold text-slate-900 dark:text-white">
                                    {item.product_name}
                                </p>
                                <div className="flex justify-between gap-2 text-[11px] text-slate-700 dark:text-neutral-300">
                                    <span>
                                        {item.qty} {item.unit_name} x {formatCurrency(item.unit_price)}
                                    </span>
                                    <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                                        {formatCurrency(item.total_price)}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="my-2 border-t border-dashed border-slate-300 dark:border-neutral-700" />

                    <dl className="space-y-1 text-[11px]">
                        <div className="flex justify-between gap-2 text-slate-700 dark:text-neutral-300">
                            <dt>Subtotal</dt>
                            <dd className="tabular-nums">{formatCurrency(receipt.subtotal)}</dd>
                        </div>

                        {receipt.tax_percentage > 0 && (
                            <div className="flex justify-between gap-2 text-slate-700 dark:text-neutral-300">
                                <dt>PPN ({receipt.tax_percentage}%)</dt>
                                <dd className="tabular-nums">+{formatCurrency(receipt.tax_amount)}</dd>
                            </div>
                        )}

                        <div className="flex justify-between gap-2 border-t border-slate-300 pt-1.5 text-xs font-bold text-slate-900 dark:border-neutral-700 dark:text-white">
                            <dt>TOTAL</dt>
                            <dd className="tabular-nums">{formatCurrency(receipt.grand_total)}</dd>
                        </div>

                        <div className="flex justify-between gap-2 pt-0.5 text-slate-700 dark:text-neutral-300">
                            <dt>Bayar ({receipt.payment_method})</dt>
                            <dd className="tabular-nums">{formatCurrency(receipt.paid_amount)}</dd>
                        </div>

                        <div className="flex justify-between gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                            <dt>Kembalian</dt>
                            <dd className="tabular-nums">{formatCurrency(receipt.change_amount)}</dd>
                        </div>
                    </dl>

                    <div className="my-2 border-t border-dashed border-slate-300 dark:border-neutral-700" />

                    <p className="pt-1 text-center text-[11px] italic text-slate-600 dark:text-neutral-300">
                        &ldquo;{receipt.store.receipt_footer}&rdquo;
                    </p>
                </div>

                <DialogFooter className="flex-row gap-2 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrint}
                        className="h-11 flex-1 rounded-lg border-slate-300 text-xs font-semibold text-slate-800 dark:border-neutral-700 dark:text-neutral-200"
                    >
                        <Printer className="size-4" aria-hidden="true" />
                        <span>Cetak Struk</span>
                    </Button>
                    <Button
                        type="button"
                        onClick={() => {
                            onOpenChange(false);
                            onNewTransaction();
                        }}
                        className="h-11 flex-1 rounded-lg bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                    >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        <span>Transaksi Baru</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
