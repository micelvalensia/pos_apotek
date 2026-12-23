import { Edit2, Lock, Shield, Trash2, User as UserIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataPagination } from '@/components/ui/data-pagination';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { PaginatedData, UserItem } from '@/types';

interface UserTableProps {
    users: PaginatedData<UserItem>;
    currentAuthUserId?: number;
    onEdit: (user: UserItem) => void;
    onDelete: (user: UserItem) => void;
}

function RoleBadge({ isAdmin }: { isAdmin: boolean }) {
    if (isAdmin) {
        return (
            <Badge className="gap-1 border-teal-300 bg-teal-50 text-xs font-bold text-teal-800">
                <Shield className="size-3" aria-hidden="true" />
                <span>Administrator</span>
            </Badge>
        );
    }

    return (
        <Badge className="border-emerald-300 bg-emerald-50 text-xs font-bold text-emerald-800">
            Kasir POS
        </Badge>
    );
}

export function UserTable({
    users,
    currentAuthUserId,
    onEdit,
    onDelete,
}: UserTableProps) {
    return (
        <div className="space-y-4">
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {users.data.length > 0 ? (
                    users.data.map((user) => {
                        const isSelf = user.id === currentAuthUserId;
                        const isAdmin = user.role?.name === 'admin';

                        return (
                            <article
                                key={user.id}
                                className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                            <p className="text-sm font-bold text-slate-900">
                                                {user.name}
                                            </p>
                                            {isSelf && (
                                                <Badge
                                                    variant="outline"
                                                    className="border-slate-300 bg-slate-100 py-0 text-[10px] text-slate-700"
                                                >
                                                    Anda
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="mt-0.5 truncate font-mono text-xs text-slate-600">
                                            {user.email}
                                        </p>
                                    </div>
                                    <RoleBadge isAdmin={isAdmin} />
                                </div>

                                <div className="flex items-center justify-between text-xs text-slate-700">
                                    <span>
                                        Transaksi:{' '}
                                        <strong className="font-mono tabular-nums text-slate-900">
                                            {(user.sales_count ?? 0).toLocaleString('id-ID')} nota
                                        </strong>
                                    </span>
                                    <span className="font-mono font-bold tabular-nums text-slate-900">
                                        {formatCurrency(user.total_revenue)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                                    <span className="font-mono text-xs text-slate-600">
                                        Terdaftar: {formatDate(user.created_at)}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => onEdit(user)}
                                            aria-label={`Edit akun ${user.name}`}
                                            className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                        >
                                            <Edit2 className="size-4" aria-hidden="true" />
                                        </Button>

                                        {isSelf ? (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                disabled
                                                aria-label="Akun sendiri tidak dapat dihapus"
                                                className="size-11 rounded-lg border-slate-200 text-slate-400"
                                            >
                                                <Lock className="size-4" aria-hidden="true" />
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={() => onDelete(user)}
                                                aria-label={`Hapus akun ${user.name}`}
                                                className="size-11 rounded-lg border-slate-300 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700"
                                            >
                                                <Trash2 className="size-4" aria-hidden="true" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <UserIcon className="mb-2 size-9 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-900">
                            Tidak Ada Data Pengguna
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                            Tidak ada user yang sesuai dengan filter atau kata kunci pencarian.
                        </p>
                    </div>
                )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50">
                            <TableHead className="w-[60px] text-center font-bold text-slate-800">
                                No
                            </TableHead>
                            <TableHead className="min-w-[200px] font-bold text-slate-800">
                                Nama &amp; Identitas Akun
                            </TableHead>
                            <TableHead className="w-[140px] text-center font-bold text-slate-800">
                                Peran / Role
                            </TableHead>
                            <TableHead className="min-w-[140px] text-center font-bold text-slate-800">
                                Total Transaksi
                            </TableHead>
                            <TableHead className="min-w-[160px] text-right font-bold text-slate-800">
                                Kontribusi Penjualan
                            </TableHead>
                            <TableHead className="min-w-[130px] font-bold text-slate-800">
                                Terdaftar
                            </TableHead>
                            <TableHead className="w-[120px] text-right font-bold text-slate-800">
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {users.data.length > 0 ? (
                            users.data.map((user, index) => {
                                const rowNumber =
                                    (users.current_page - 1) * users.per_page + (index + 1);
                                const isSelf = user.id === currentAuthUserId;
                                const isAdmin = user.role?.name === 'admin';

                                return (
                                    <TableRow
                                        key={user.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        <TableCell className="text-center font-mono text-xs tabular-nums text-slate-600">
                                            {rowNumber}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg border ${
                                                        isAdmin
                                                            ? 'border-teal-200 bg-teal-50 text-teal-700'
                                                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                    }`}
                                                >
                                                    <UserIcon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-sm font-bold text-slate-900">
                                                            {user.name}
                                                        </span>
                                                        {isSelf && (
                                                            <Badge
                                                                variant="outline"
                                                                className="border-slate-300 bg-slate-100 py-0 text-[10px] text-slate-700"
                                                            >
                                                                Anda
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <span className="font-mono text-xs text-slate-600">
                                                        {user.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <RoleBadge isAdmin={isAdmin} />
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <span className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                                                {(user.sales_count ?? 0).toLocaleString('id-ID')}{' '}
                                                Nota
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-mono text-xs font-bold tabular-nums text-slate-900">
                                                {formatCurrency(user.total_revenue)}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <span className="font-mono text-xs tabular-nums text-slate-600">
                                                {formatDate(user.created_at)}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => onEdit(user)}
                                                    aria-label={`Edit akun ${user.name}`}
                                                    title="Edit Akun Pengguna"
                                                    className="size-8 rounded-lg border-slate-300 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700"
                                                >
                                                    <Edit2 className="size-4" aria-hidden="true" />
                                                </Button>

                                                {isSelf ? (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        disabled
                                                        aria-label="Akun sendiri tidak dapat dihapus"
                                                        title="Tidak dapat menghapus akun Anda sendiri"
                                                        className="size-8 rounded-lg border-slate-200 text-slate-400"
                                                    >
                                                        <Lock
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => onDelete(user)}
                                                        aria-label={`Hapus akun ${user.name}`}
                                                        title="Hapus Akun Pengguna"
                                                        className="size-8 rounded-lg border-slate-300 text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-700"
                                                    >
                                                        <Trash2
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <UserIcon
                                            className="mb-2 size-10 stroke-[1.25] text-slate-500"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Tidak Ada Data Pengguna
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600">
                                            Tidak ada user yang sesuai dengan filter atau kata kunci pencarian.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataPagination data={users} itemName="pengguna" />
        </div>
    );
}
