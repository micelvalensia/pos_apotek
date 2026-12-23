import { usePage } from '@inertiajs/react';
import { AppBottomBar } from '@/components/app-bottombar';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { auth } = usePage().props;
    const isCashier = auth?.user?.role?.name === 'cashier';

    if (isCashier) {
        return (
            <div className="bg-neutral min-h-dvh w-full overflow-x-clip">
                <main className="mx-auto max-w-[1600px] p-3 sm:p-4">
                    {children}
                </main>
            </div>
        );
    }

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="bg-neutral min-w-0 overflow-x-clip pb-20 md:pb-0"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <div className="p-4">{children}</div>
            </AppContent>
            <AppBottomBar />
        </AppShell>
    );
}
