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

function handleEnterScan(
    event: KeyboardEvent,
    code: string,
    interval: number,
    isEditable: boolean,
    target: HTMLElement | null,
    minBarcodeLength: number,
    maxIntervalMs: number,
    clearBuffer: () => void,
    onScan: (code: string) => void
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

function processScanKey(
    event: KeyboardEvent,
    bufferRef: React.MutableRefObject<string[]>,
    lastKeyTimeRef: React.MutableRefObject<number>,
    timeoutRef: React.MutableRefObject<NodeJS.Timeout | null>,
    minBarcodeLength: number,
    maxIntervalMs: number,
    inputRef: React.RefObject<HTMLInputElement | null> | undefined,
    clearBuffer: () => void,
    onScan: (code: string) => void
) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (document.querySelector('[role="dialog"]')) return;

    const target = event.target as HTMLElement | null;
    if (inputRef?.current && target === inputRef.current) return;

    const isEditable = isElementEditable(target);
    const now = Date.now();
    const interval = lastKeyTimeRef.current > 0 ? now - lastKeyTimeRef.current : 0;

    if (event.key === 'Enter') {
        const code = bufferRef.current.join('').trim();
        handleEnterScan(event, code, interval, isEditable, target, minBarcodeLength, maxIntervalMs, clearBuffer, onScan);
        return;
    }

    if (event.key.length !== 1) return;

    if (bufferRef.current.length > 0 && isEditable && interval > maxIntervalMs) {
        bufferRef.current = [];
    }

    bufferRef.current.push(event.key);
    lastKeyTimeRef.current = now;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(clearBuffer, 120);
}

function attachBarcodeListener(
    minBarcodeLength: number,
    maxIntervalMs: number,
    inputRef: React.RefObject<HTMLInputElement | null> | undefined,
    clearBuffer: () => void,
    onScan: (code: string) => void,
    bufferRef: React.MutableRefObject<string[]>,
    lastKeyTimeRef: React.MutableRefObject<number>,
    timeoutRef: React.MutableRefObject<NodeJS.Timeout | null>
) {
    const onBarcodeScanKey = (event: KeyboardEvent) => {
        processScanKey(event, bufferRef, lastKeyTimeRef, timeoutRef, minBarcodeLength, maxIntervalMs, inputRef, clearBuffer, onScan);
    };

    window.addEventListener('keydown', onBarcodeScanKey, true);
    return () => {
        window.removeEventListener('keydown', onBarcodeScanKey, true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
}

export function useBarcodeScanner({
    onScan,
    minBarcodeLength = 3,
    maxIntervalMs = 50,
    inputRef,
}: UseBarcodeScannerOptions) {
    const bufferRef = React.useRef<string[]>([]);
    const lastKeyTimeRef = React.useRef<number>(0);
    const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

    const clearBuffer = React.useCallback(() => {
        bufferRef.current = [];
        lastKeyTimeRef.current = 0;
        if (!timeoutRef.current) return;
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
    }, []);

    React.useEffect(() => {
        return attachBarcodeListener(minBarcodeLength, maxIntervalMs, inputRef, clearBuffer, onScan, bufferRef, lastKeyTimeRef, timeoutRef);
    }, [clearBuffer, inputRef, maxIntervalMs, minBarcodeLength, onScan]);

    return { clearBuffer };
}
