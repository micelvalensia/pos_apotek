import * as React from 'react';
import { useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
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
import type { Supplier } from '@/types';

interface SupplierModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supplier?: Supplier | null;
}

export function SupplierModal({
    open,
    onOpenChange,
    supplier,
}: SupplierModalProps) {
    const isEdit = Boolean(supplier);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            phone: '',
            address: '',
        });

    React.useEffect(() => {
        if (open) {
            if (supplier) {
                setData({
                    name: supplier.name,
                    phone: supplier.phone ?? '',
                    address: supplier.address ?? '',
                });
            } else {
                reset();
            }
            clearErrors();
        }
    }, [open, supplier]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEdit && supplier) {
            put(`/admin/suppliers/${supplier.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Data supplier berhasil diperbarui!');
                    onOpenChange(false);
                    reset();
                },
                onError: () => {
                    toast.error(
                        'Gagal memperbarui data supplier. Periksa input Anda.',
                    );
                },
            });
        } else {
            post('/admin/suppliers', {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Supplier baru berhasil ditambahkan!');
                    onOpenChange(false);
                    reset();
                },
                onError: () => {
                    toast.error(
                        'Gagal menambahkan supplier baru. Periksa input Anda.',
                    );
                },
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold text-slate-900">
                            {isEdit
                                ? 'Edit Data Supplier'
                                : 'Tambah Supplier Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-slate-600">
                            {isEdit
                                ? 'Perbarui informasi identitas, kontak, atau alamat rekanan distributor/PBF.'
                                : 'Masukkan data rekanan distributor atau Pedagang Besar Farmasi (PBF) baru.'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3.5 py-1">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="supplier_name"
                                className="text-xs font-semibold text-slate-800"
                            >
                                Nama Supplier / Perusahaan PBF{' '}
                                <span className="text-red-600">*</span>
                            </Label>
                            <Input
                                id="supplier_name"
                                type="text"
                                placeholder="Contoh: PT Kimia Farma Trading"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                autoFocus
                                disabled={processing}
                                className="h-10 text-xs"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="supplier_phone"
                                className="text-xs font-semibold text-slate-800"
                            >
                                Nomor Telepon / WhatsApp
                            </Label>
                            <Input
                                id="supplier_phone"
                                type="text"
                                placeholder="Contoh: 0812-3456-7890 / 021-3847755"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                disabled={processing}
                                className="h-10 text-xs"
                            />
                            <InputError message={errors.phone} />
                            <p className="text-xs text-slate-600">
                                Format nomor telepon yang valid akan mempermudah komunikasi WhatsApp langsung.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="supplier_address"
                                className="text-xs font-semibold text-slate-800"
                            >
                                Alamat Distributor / PBF
                            </Label>
                            <textarea
                                id="supplier_address"
                                rows={3}
                                placeholder="Contoh: Jl. Veteran No. 12, Jakarta Pusat"
                                value={data.address}
                                onChange={(e) =>
                                    setData('address', e.target.value)
                                }
                                disabled={processing}
                                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/25 disabled:opacity-50"
                            />
                            <InputError message={errors.address} />
                        </div>
                    </div>

                    <DialogFooter className="gap-2.5 border-t border-slate-200 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="h-10"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-10 gap-2 bg-teal-700 font-semibold text-white hover:bg-teal-800"
                        >
                            {processing && <Spinner className="size-4" />}
                            <span>
                                {isEdit ? 'Simpan Perubahan' : 'Tambah Supplier'}
                            </span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
