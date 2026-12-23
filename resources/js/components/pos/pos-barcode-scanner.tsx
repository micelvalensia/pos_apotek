import * as React from 'react';
import { AlertCircle, Barcode, Check, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useBarcodeScanner } from '@/hooks/use-barcode-scanner';

export interface BarcodeScanFeedback {
    type: 'success' | 'error';
    message: string;
}

interface PosBarcodeScannerProps {
    onScan: (barcode: string) => void | Promise<void>;
    isLoading?: boolean;
    feedback?: BarcodeScanFeedback | null;
    onClearFeedback?: () => void;
    placeholder?: string;
    className?: string;
}

export function PosBarcodeScanner({
    onScan,
    isLoading = false,
    feedback = null,
    onClearFeedback,
    placeholder = 'Pindai barcode atau ketik kode (otomatis mencari)',
    className,
}: PosBarcodeScannerProps) {
    const [barcode, setBarcode] = React.useState('');
    const inputRef = React.useRef<HTMLInputElement>(null);
    const autoScanTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const triggerScan = React.useCallback(
        (rawCode: string) => {
            if (autoScanTimerRef.current) {
                clearTimeout(autoScanTimerRef.current);
                autoScanTimerRef.current = null;
            }
            const code = rawCode.trim();
            if (!code || isLoading) return;
            void onScan(code);
            setBarcode('');
        },
        [isLoading, onScan],
    );

    React.useEffect(() => {
        const trimmed = barcode.trim();
        if (trimmed.length < 3 || isLoading) return;

        autoScanTimerRef.current = setTimeout(() => {
            triggerScan(trimmed);
        }, 350);

        return () => {
            if (autoScanTimerRef.current) {
                clearTimeout(autoScanTimerRef.current);
                autoScanTimerRef.current = null;
            }
        };
    }, [barcode, isLoading, triggerScan]);

    useBarcodeScanner({
        onScan: triggerScan,
        inputRef,
    });

    // Keep desktop cashiers ready for USB barcode guns without triggering mobile soft keyboards.
    React.useEffect(() => {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        inputRef.current?.focus();
    }, []);

    React.useEffect(() => {
        const onBarcodeF2KeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'F2') return;
            e.preventDefault();
            inputRef.current?.focus();
            inputRef.current?.select();
        };

        window.addEventListener('keydown', onBarcodeF2KeyDown);
        return () => window.removeEventListener('keydown', onBarcodeF2KeyDown);
    }, []);

    const onBarcodeFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        triggerScan(barcode);
    };

    const borderClass =
        feedback?.type === 'error'
            ? 'border-red-500 focus-visible:border-red-600 focus-visible:ring-red-600/25 dark:border-red-400'
            : feedback?.type === 'success'
              ? 'border-emerald-600 focus-visible:border-emerald-700 focus-visible:ring-emerald-600/25 dark:border-emerald-400'
              : 'border-slate-300 focus-visible:border-teal-700 focus-visible:ring-teal-700/25 dark:border-neutral-700 dark:focus-visible:border-teal-400 dark:focus-visible:ring-teal-400/25';

    return (
        <section
            aria-label="Pemindai barcode obat"
            className={`rounded-xl border border-slate-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900 ${className || ''}`}
        >
            <form onSubmit={onBarcodeFormSubmit} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                        htmlFor="pos-barcode-input"
                        className="text-xs font-semibold text-slate-800 dark:text-neutral-200"
                    >
                        Scan Barcode Obat
                    </label>
                    <span className="hidden items-center gap-1.5 text-xs text-slate-600 dark:text-neutral-400 sm:inline-flex">
                        <span>Pintasan fokus:</span>
                        <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                            F2
                        </kbd>
                    </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                        <Barcode
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-500 dark:text-neutral-400"
                        />
                        <Input
                            id="pos-barcode-input"
                            ref={inputRef}
                            type="text"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder={placeholder}
                            value={barcode}
                            disabled={isLoading}
                            onChange={(e) => {
                                setBarcode(e.target.value);
                                if (feedback && onClearFeedback) onClearFeedback();
                            }}
                            aria-invalid={feedback?.type === 'error'}
                            aria-describedby={feedback ? 'pos-barcode-feedback' : undefined}
                            className={`h-11 w-full rounded-lg border bg-white pl-11 pr-3 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-500 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-400 ${borderClass}`}
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading || !barcode.trim()}
                        className="h-11 min-w-[132px] shrink-0 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 active:bg-teal-900 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 dark:active:bg-teal-300"
                    >
                        {isLoading ? (
                            <>
                                <Spinner className="size-4" aria-hidden="true" />
                                <span>Mencari...</span>
                            </>
                        ) : (
                            <>
                                <Search className="size-4" aria-hidden="true" />
                                <span>Cari Barcode</span>
                            </>
                        )}
                    </Button>
                </div>

                {feedback && (
                    <div
                        id="pos-barcode-feedback"
                        role={feedback.type === 'error' ? 'alert' : 'status'}
                        aria-live="polite"
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                            feedback.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        }`}
                    >
                        {feedback.type === 'error' ? (
                            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                        ) : (
                            <Check className="size-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{feedback.message}</span>
                    </div>
                )}
            </form>
        </section>
    );
}
