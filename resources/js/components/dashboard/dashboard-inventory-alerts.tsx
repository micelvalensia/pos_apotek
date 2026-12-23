import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    PackageX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { InventoryAlertItem } from '@/types';

interface DashboardInventoryAlertsProps {
    alerts: InventoryAlertItem[];
}

export function DashboardInventoryAlerts({
    alerts,
}: DashboardInventoryAlertsProps) {
    return (
        <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                    <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <AlertTriangle
                            className="size-4 text-amber-600"
                            aria-hidden="true"
                        />
                        <span>Peringatan Stok &amp; Kedaluwarsa</span>
                    </CardTitle>
                    <p className="text-xs text-slate-600">
                        Batch mendekati masa kedaluwarsa &amp; stok obat menipis.
                    </p>
                </div>

                <Link
                    href="/admin/inventory"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                    <span>Kelola Stok</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
            </CardHeader>

            <CardContent className="space-y-2.5 p-3.5">
                {alerts.length > 0 ? (
                    alerts.map((alert, idx) => (
                        <div
                            key={idx}
                            className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 ${
                                alert.severity === 'critical'
                                    ? 'border-red-200 bg-red-50/70'
                                    : 'border-amber-200 bg-amber-50/60'
                            }`}
                        >
                            <div className="flex min-w-0 items-start gap-2.5">
                                <div
                                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${
                                        alert.severity === 'critical'
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}
                                >
                                    {alert.type === 'expiring' ? (
                                        <Clock className="size-3.5" aria-hidden="true" />
                                    ) : (
                                        <PackageX
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-slate-900">
                                        {alert.title}
                                    </p>
                                    <p className="truncate text-xs text-slate-600">
                                        {alert.subtitle}
                                    </p>
                                </div>
                            </div>

                            <Badge
                                className={`shrink-0 text-[10px] font-bold ${
                                    alert.severity === 'critical'
                                        ? 'bg-red-700 text-white'
                                        : 'border border-amber-300 bg-amber-100 text-amber-900'
                                }`}
                            >
                                {alert.badge_text}
                            </Badge>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                        <CheckCircle2
                            className="mb-1.5 size-8 stroke-[1.5] text-emerald-700"
                            aria-hidden="true"
                        />
                        <p className="text-xs font-semibold text-slate-900">
                            Stok &amp; Batch Obat Aman
                        </p>
                        <p className="text-xs text-slate-600">
                            Tidak ada batch kedaluwarsa dalam 30 hari ke depan.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
