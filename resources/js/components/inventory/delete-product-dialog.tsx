import * as React from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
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
import { Spinner } from '@/components/ui/spinner';
import type { Product } from '@/types';

interface DeleteProductDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: Product | null;
}

export function DeleteProductDialog({
    open,
    onOpenChange,
    product,
}: DeleteProductDialogProps) {
    const [isDeleting, setIsDeleting] = React.useState(false);

    if (!product) {
        return null;
    }

    const hasStock = Boolean((product.total_stock ?? 0) > 0);

    const handleDelete = () => {
        setIsDeleting(true);
        router.delete(`/admin/inventory/${product.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleting(false);
                onOpenChange(false);
                toast.success(`Produk obat '${product.name}' berhasil dihapus.`);
            },
            onError: (errors) => {
                setIsDeleting(false);
                const errorMessage =
                    Object.values(errors)[0] ||
                    'Gagal menghapus produk. Pastikan tidak ada stok atau riwayat transaksi terkait.';
                toast.error(errorMessage);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader className="gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-red-100 text-red-700">
                        <AlertTriangle className="size-5" aria-hidden="true" />
                    </div>
                    <DialogTitle className="text-lg font-semibold text-slate-900">
                        Hapus Master Produk
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus produk obat{' '}
                        <strong className="font-semibold text-slate-900">
                            {product.name}
                        </strong>
                        ?
                    </DialogDescription>
                </DialogHeader>

                {hasStock ? (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                        <p className="flex items-center gap-1.5 font-semibold">
                            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                            <span>Peringatan Stok Aktif</span>
                        </p>
                        <p className="mt-1">
                            Produk ini masih memiliki{' '}
                            <strong>
                                {product.total_stock} {product.base_unit_name}
                            </strong>{' '}
                            stok fisik di rak. Anda tidak dapat menghapus obat yang masih memiliki stok aktif.
                        </p>
                    </div>
                ) : (
                    <p className="text-xs text-slate-600">
                        Tindakan ini akan menghapus master obat dan seluruh satuan jual bertingkatnya secara permanen.
                    </p>
                )}

                <DialogFooter className="gap-2 pt-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                        className="h-11 sm:h-9"
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={isDeleting || hasStock}
                        className="h-11 gap-2 sm:h-9"
                    >
                        {isDeleting && <Spinner className="size-4" />}
                        <span>Hapus Produk</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
