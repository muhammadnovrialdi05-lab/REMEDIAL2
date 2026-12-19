import { useSharedProps } from '@/hooks/use-shared-props';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { BriefcaseBusiness, FileText, ShieldCheck, Users } from 'lucide-react';

type DashboardProps = {
    totalLowongan: number;
    totalLamaran: number;
    totalUsers: number | null;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({ totalLowongan, totalLamaran, totalUsers }: DashboardProps) {
    const { user, isAdmin } = useSharedProps();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-600 p-6 text-white shadow-sm md:p-8">
                    <div className="relative z-10">
                        <p className="text-sm text-blue-100">Dashboard JobFinder</p>
                        <h1 className="mt-2 text-2xl font-semibold md:text-3xl">Selamat datang, {user?.name}!</h1>
                        <p className="mt-3 flex items-center gap-2 text-sm text-blue-50">
                            <ShieldCheck className="size-4" />
                            Anda login sebagai {isAdmin ? 'Admin' : 'Pelamar'}.
                        </p>
                    </div>
                    <BriefcaseBusiness className="absolute -right-5 -bottom-8 size-36 text-white/10" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Link
                        href="/lowongan"
                        className="group rounded-xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                    >
                        <div className="flex size-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <BriefcaseBusiness className="size-5" />
                        </div>
                        <p className="mt-4 text-3xl font-bold">{totalLowongan}</p>
                        <p className="text-muted-foreground text-sm">Jumlah lowongan kerja</p>
                    </Link>
                    <Link
                        href="/lamaran"
                        className="group rounded-xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-md"
                    >
                        <div className="flex size-11 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
                            <FileText className="size-5" />
                        </div>
                        <p className="mt-4 text-3xl font-bold">{totalLamaran}</p>
                        <p className="text-muted-foreground text-sm">{isAdmin ? 'Jumlah seluruh lamaran' : 'Lamaran saya'}</p>
                    </Link>
                    {isAdmin && totalUsers !== null && (
                        <Link
                            href="/admin/users"
                            className="group rounded-xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-md"
                        >
                            <div className="flex size-11 items-center justify-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                                <Users className="size-5" />
                            </div>
                            <p className="mt-4 text-3xl font-bold">{totalUsers}</p>
                            <p className="text-muted-foreground text-sm">Jumlah user</p>
                        </Link>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
