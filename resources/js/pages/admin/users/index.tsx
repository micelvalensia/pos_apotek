import * as React from 'react';
import { Head, usePage } from '@inertiajs/react';
import {
    Activity,
    Search,
    TrendingUp,
    UserCheck,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { CashierPerformanceTable } from '@/components/settings/cashier-performance-table';
import { DeleteUserDialog } from '@/components/settings/delete-user-dialog';
import { UserModal } from '@/components/settings/user-modal';
import { UserTable } from '@/components/settings/user-table';
import { SummaryCard } from '@/components/summary-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useUserManagement } from '@/hooks/use-user-management';
import { cn, formatCurrency } from '@/lib/utils';
import type {
    CashierPerformanceItem,
    PaginatedData,
    RoleItem,
    UserItem,
    UserManagementSummary,
} from '@/types';

interface UsersIndexProps {
    users: PaginatedData<UserItem>;
    cashierPerformance?: PaginatedData<CashierPerformanceItem>;
    performance?: CashierPerformanceItem[];
    summary: UserManagementSummary;
    roles: RoleItem[];
    filters: {
        search?: string;
        role?: string;
        tab?: string;
        active_tab?: string;
    };
}

export default function UsersIndex({
    users,
    cashierPerformance,
    performance,
    summary,
    roles,
    filters,
}: UsersIndexProps) {
    const cashierPerformanceList = performance || cashierPerformance?.data || [];
    const { auth } = usePage().props;
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const {
        activeTab,
        setActiveTab,
        search,
        setSearch,
        roleFilter,
        handleSearch,
        handleRoleChange,
        handleClearSearch,
        modalOpen,
        setModalOpen,
        selectedUser,
        openCreateModal,
        openEditModal,
        deleteDialogOpen,
        setDeleteDialogOpen,
        userToDelete,
        openDeleteDialog,
    } = useUserManagement({
        initialTab: filters.tab || filters.active_tab || 'users',
        initialSearch: filters.search || '',
        initialRole: filters.role || 'all',
    });

    React.useEffect(() => {
        const handleSlashShortcut = (e: KeyboardEvent) => {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
            const target = e.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable)
            ) {
                return;
            }
            if (document.querySelector('[role="dialog"]')) return;
            e.preventDefault();
            searchInputRef.current?.focus();
        };

        window.addEventListener('keydown', handleSlashShortcut);
        return () => window.removeEventListener('keydown', handleSlashShortcut);
    }, []);

    const roleOptions = [
        { label: 'Semua Peran (Role)', value: 'all' },
        ...roles.map((r) => ({
            label: r.name === 'admin' ? 'Administrator' : 'Kasir POS',
            value: r.name,
        })),
    ];

    return (
        <>
            <Head title="Manajemen Pengguna & Kasir - POS Apotek" />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
                            <Users className="size-6 text-teal-700" aria-hidden="true" />
                            <span>Manajemen Akun &amp; Performa Kasir</span>
                        </h1>
                        <p className="mt-1 text-xs text-slate-600">
                            Kelola hak akses pengguna, akun kasir POS, dan pantau produktivitas penjualan per kasir.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={openCreateModal}
                        className="h-11 gap-1.5 bg-teal-700 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:h-9"
                    >
                        <UserPlus className="size-4" aria-hidden="true" />
                        <span>Tambah Pengguna Baru</span>
                    </Button>
                </header>

                <section
                    aria-label="Ringkasan akun dan performa kasir"
                    className="grid gap-3.5 sm:grid-cols-3"
                >
                    <SummaryCard
                        title="Total Pengguna Terdaftar"
                        value={`${summary.total_users} Akun`}
                        description={`${summary.admin_count} Administrator • ${summary.cashier_count} Kasir`}
                        icon={Users}
                        variant="primary"
                    />
                    <SummaryCard
                        title="Kasir Aktif Berjualan"
                        value={`${summary.active_cashiers_count} Kasir`}
                        description="Memiliki catatan transaksi penjualan"
                        icon={UserCheck}
                        variant="secondary"
                    />
                    <SummaryCard
                        title="Rata-Rata Belanja (AOV)"
                        value={formatCurrency(summary.average_basket_size)}
                        description="Nilai rata-rata per struk belanja apotek"
                        icon={TrendingUp}
                        variant="sky"
                    />
                </section>

                <div
                    role="tablist"
                    aria-label="Bagian manajemen pengguna"
                    className="flex gap-6 border-b border-slate-200 text-sm font-semibold"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'users'}
                        onClick={() => setActiveTab('users')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeTab === 'users'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Users className="size-4" aria-hidden="true" />
                        <span>Daftar Pengguna ({users.total})</span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'performance'}
                        onClick={() => setActiveTab('performance')}
                        className={cn(
                            'flex min-h-11 items-center gap-2 border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
                            activeTab === 'performance'
                                ? 'border-teal-700 text-teal-700'
                                : 'border-transparent text-slate-600 hover:text-slate-900',
                        )}
                    >
                        <Activity className="size-4" aria-hidden="true" />
                        <span>
                            Metrik Performa Kasir ({cashierPerformanceList.length})
                        </span>
                    </button>
                </div>

                {activeTab === 'users' && (
                    <div className="space-y-4">
                        <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
                            <form
                                onSubmit={handleSearch}
                                className="flex flex-1 items-center gap-2"
                            >
                                <div className="relative flex-1">
                                    <Search
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
                                    />
                                    <Input
                                        ref={searchInputRef}
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari nama pengguna atau email (tekan /)"
                                        className="h-11 border-slate-300 bg-slate-50/70 pl-10 pr-10 text-xs text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-teal-700/25 sm:h-9"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={handleClearSearch}
                                            aria-label="Hapus pencarian pengguna"
                                            className="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-teal-700"
                                        >
                                            <X className="size-4" aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    className="h-11 shrink-0 border border-slate-300 bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200 sm:h-9"
                                >
                                    Cari
                                </Button>
                            </form>

                            <div className="w-full sm:w-[220px]">
                                <SearchableSelect
                                    options={roleOptions}
                                    value={roleFilter}
                                    onChange={handleRoleChange}
                                    placeholder="Pilih Role / Peran"
                                    className="h-11 text-xs sm:h-9"
                                />
                            </div>
                        </div>

                        <UserTable
                            users={users}
                            currentAuthUserId={auth?.user?.id}
                            onEdit={openEditModal}
                            onDelete={openDeleteDialog}
                        />
                    </div>
                )}

                {activeTab === 'performance' && (
                    <div className="space-y-4">
                        <CashierPerformanceTable performance={cashierPerformanceList} />
                    </div>
                )}
            </div>

            <UserModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                user={selectedUser}
                roles={roles}
            />

            <DeleteUserDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                user={userToDelete}
                currentUserId={auth?.user?.id}
            />
        </>
    );
}
