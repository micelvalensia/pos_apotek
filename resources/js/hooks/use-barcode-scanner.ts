import * as React from 'react';

interface UseBarcodeScannerOptions {
    onScan: (barcode: string) => void;
    minBarcodeLength?: number;
    maxIntervalMs?: number;
    inputRef?: React.RefObject<HTMLInputElement | null>;
}

function isElementEditable(element: HTMLElement | null): boolean {
    if (!element) return false;
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') return true;
    return element.isContentEditable;
}

function resetEditableInput(target: HTMLElement | null) {
    if (!(target instanceof HTMLInputElement)) return;
    target.value = '';
    target.dispatchEvent(new Event('input', { bubbles: true }));
}

function handleTerminatorScan(
    event: KeyboardEvent,
    code: string,
    interval: number,
    isEditable: boolean,
    target: HTMLElement | null,
    minBarcodeLength: number,
    maxIntervalMs: number,
    clearBuffer: () => void,
    onScan: (code: string) => void,
) {
    clearBuffer();
    const isValidLength = code.length >= minBarcodeLength;
    const isFastScan = interval <= maxIntervalMs * 2;
    if (!isValidLength || (!isFastScan && isEditable)) return;

    event.preventDefault();
    event.stopPropagation();
    if (isEditable) resetEditableInput(target);
    onScan(code);
}

export function useBarcodeScanner({
    onScan,
    minBarcodeLength = 3,
    maxIntervalMs = 50,
    inputRef,
}: UseBarcodeScannerOptions) {
    const bufferRef = React.useRef<string[]>([]);
    const lastKeyTimeRef = React.useRef<number>(0);
    const isFastSequenceRef = React.useRef<boolean>(false);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearBuffer = React.useCallback(() => {
        bufferRef.current = [];
        lastKeyTimeRef.current = 0;
        isFastSequenceRef.current = false;
        if (!timeoutRef.current) return;
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
    }, []);

    React.useEffect(() => {
        const onBarcodeScanKey = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.altKey || event.metaKey) return;
            if (document.querySelector('[role="dialog"]')) return;

            const target = event.target as HTMLElement | null;
            if (inputRef?.current && target === inputRef.current) return;

            const isEditable = isElementEditable(target);
            const now = Date.now();
            const interval =
                lastKeyTimeRef.current > 0 ? now - lastKeyTimeRef.current : 0;

            if (event.key === 'Enter' || event.key === 'Tab') {
                const code = bufferRef.current.join('').trim();
                handleTerminatorScan(
                    event,
                    code,
                    interval,
                    isEditable,
                    target,
                    minBarcodeLength,
                    maxIntervalMs,
                    clearBuffer,
                    onScan,
                );
                return;
            }

            if (event.key.length !== 1) return;

            if (bufferRef.current.length > 0 && interval <= maxIntervalMs) {
                isFastSequenceRef.current = true;
            } else if (
                bufferRef.current.length > 0 &&
                isEditable &&
                interval > maxIntervalMs
            ) {
                bufferRef.current = [];
                isFastSequenceRef.current = false;
            }

            bufferRef.current.push(event.key);
            lastKeyTimeRef.current = now;

            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
                const code = bufferRef.current.join('').trim();
                const shouldAutoTrigger =
                    !isEditable &&
                    isFastSequenceRef.current &&
                    code.length >= minBarcodeLength;
                clearBuffer();
                if (shouldAutoTrigger) {
                    onScan(code);
                }
            }, 150);
        };

        window.addEventListener('keydown', onBarcodeScanKey, true);
        return () => {
            window.removeEventListener('keydown', onBarcodeScanKey, true);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [clearBuffer, inputRef, maxIntervalMs, minBarcodeLength, onScan]);

    return { clearBuffer };
}
