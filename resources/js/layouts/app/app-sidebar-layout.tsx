import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <main className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col">
                    {children}
                    <footer className="mt-auto border-t px-6 py-4 text-center text-xs text-muted-foreground">
                        © 2025 JobFinder Bandung
                    </footer>
                </main>
            </AppContent>
        </AppShell>
    );
}
