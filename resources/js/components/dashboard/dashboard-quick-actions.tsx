import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Layers2,
    PackagePlus,
    ShoppingCart,
    Truck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const QUICK_ACTIONS = [
    {
        title: 'Buka POS Kasir',
        description: 'Transaksi cepat & scan barcode',
        href: '/pos',
        icon: ShoppingCart,
        iconBg: 'bg-teal-700 text-white',
    },
    {
        title: 'Penerimaan Inbound',
        description: 'Terima batch stok dari supplier',
        href: '/admin/inventory',
        icon: Layers2,
        iconBg: 'bg-emerald-700 text-white',
    },
    {
        title: 'Tambah Master Obat',
        description: 'Daftarkan obat & multi-satuan baru',
        href: '/admin/inventory',
        icon: PackagePlus,
        iconBg: 'bg-teal-700 text-white',
    },
    {
        title: 'Kelola Supplier PBF',
        description: 'Registrasi distributor/PBF obat',
        href: '/admin/suppliers',
        icon: Truck,
        iconBg: 'bg-slate-700 text-white',
    },
];

export function DashboardQuickActions() {
    return (
        <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-bold text-slate-900">
                    Aksi Cepat Operasional
                </CardTitle>
                <p className="text-xs text-slate-600">
                    Pintasan menu untuk mempercepat alur kerja kasir dan apoteker.
                </p>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                {QUICK_ACTIONS.map((act) => {
                    const Icon = act.icon;
                    return (
                        <Link
                            key={act.title}
                            href={act.href}
                            className="group flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 transition-colors hover:border-teal-600 hover:bg-teal-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                            <div
                                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${act.iconBg}`}
                            >
                                <Icon className="size-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="flex items-center justify-between text-xs font-bold text-slate-900 transition-colors group-hover:text-teal-700">
                                    <span>{act.title}</span>
                                    <ArrowRight
                                        className="size-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                                        aria-hidden="true"
                                    />
                                </p>
                                <p className="mt-0.5 truncate text-xs text-slate-600">
                                    {act.description}
                                </p>
                            </div>
                        </Link>
                    );
                })}
            </CardContent>
        </Card>
    );
}
