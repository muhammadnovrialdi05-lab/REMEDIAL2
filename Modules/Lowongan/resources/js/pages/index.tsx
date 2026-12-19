import AppLayout from '@/layouts/app-layout';
import { useSharedProps } from '@/hooks/use-shared-props';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { LoaderCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

type Lowongan = {
    id: number;
    posisi: string;
    perusahaan: string;
    lokasi_kerja: string;
    deskripsi: string | null;
    gaji: number | null;
};

type Props = {
    lowongans: {
        data: Lowongan[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: { search: string };
};

const emptyForm = {
    posisi: '',
    perusahaan: '',
    lokasi_kerja: '',
    deskripsi: '',
    gaji: '' as string,
};

export default function Index({ lowongans, filters }: Props) {
    const { isAdmin, flash } = useSharedProps();
    const [search, setSearch] = useState(filters.search);
    const [editing, setEditing] = useState<Lowongan | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const form = useForm({ ...emptyForm });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (item: Lowongan) => {
        setEditing(item);
        form.setData({
            posisi: item.posisi,
            perusahaan: item.perusahaan,
            lokasi_kerja: item.lokasi_kerja,
            deskripsi: item.deskripsi ?? '',
            gaji: item.gaji?.toString() ?? '',
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setDialogOpen(false);
                form.reset();
            },
        };
        if (editing) {
            form.put(`/lowongan/${editing.id}`, options);
        } else {
            form.post('/lowongan', options);
        }
    };

    const remove = (item: Lowongan) => {
        if (window.confirm(`Hapus lowongan ${item.posisi}?`)) {
            router.delete(`/lowongan/${item.id}`, { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Lowongan', href: '/lowongan' }]}>
            <Head title="Lowongan" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-gradient-to-r from-card to-blue-50/60 p-5 dark:to-blue-950/20">
                    <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">Peluang Karier</p>
                        <h1 className="text-xl font-semibold md:text-2xl">Lowongan Pekerjaan</h1>
                        <p className="mt-1 text-muted-foreground text-sm">Temukan posisi yang sesuai di Kabupaten Bandung</p>
                    </div>
                    {isAdmin && (
                        <Button onClick={openCreate}><Plus className="mr-2 size-4" />Tambah Lowongan</Button>
                    )}
                </div>
                {flash.success && <div className="rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm">{flash.success}</div>}
                <form
                    className="flex max-w-xl gap-2 rounded-xl border bg-card p-2 shadow-sm"
                    onSubmit={(event) => {
                        event.preventDefault();
                        router.get('/lowongan', { search }, { preserveState: true });
                    }}
                >
                    <Input className="border-0 bg-transparent shadow-none" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari posisi, perusahaan, atau lokasi..." />
                    <Button type="submit">Cari</Button>
                </form>
                <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">Posisi</th>
                                <th className="px-4 py-3">Perusahaan</th>
                                <th className="px-4 py-3">Lokasi</th>
                                <th className="px-4 py-3">Gaji</th>
                                {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {lowongans.data.map((item, index) => (
                                <tr key={item.id} className="border-t transition-colors hover:bg-blue-50/50 dark:hover:bg-blue-950/20">
                                    <td className="px-4 py-3">{index + 1}</td>
                                    <td className="px-4 py-3 font-medium">{item.posisi}</td>
                                    <td className="px-4 py-3">{item.perusahaan}</td>
                                    <td className="px-4 py-3">{item.lokasi_kerja}</td>
                                    <td className="px-4 py-3">{item.gaji ? `Rp ${item.gaji.toLocaleString('id-ID')}` : '-'}</td>
                                    {isAdmin && (
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" variant="outline" onClick={() => openEdit(item)}><Pencil className="mr-1 size-4" />Edit</Button>
                                                <Button size="sm" variant="destructive" onClick={() => remove(item)}><Trash2 className="mr-1 size-4" />Hapus</Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {lowongans.data.length === 0 && (
                                <tr><td colSpan={isAdmin ? 6 : 5} className="text-muted-foreground px-4 py-8 text-center">Belum ada lowongan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap gap-1">
                    {lowongans.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url ?? '#'}
                            preserveState
                            className={`rounded border px-3 py-1 text-sm ${link.active ? 'bg-primary text-primary-foreground' : ''} ${link.url ? '' : 'pointer-events-none opacity-50'}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            </div>
            {dialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form onSubmit={submit} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border bg-card p-6 shadow-xl">
                        <h2 className="mb-4 text-lg font-semibold">{editing ? 'Edit Lowongan' : 'Tambah Lowongan'}</h2>
                        <div className="grid gap-4">
                            {([
                                ['posisi', 'Posisi'],
                                ['perusahaan', 'Perusahaan'],
                                ['lokasi_kerja', 'Lokasi Kerja'],
                                ['gaji', 'Gaji'],
                            ] as const).map(([name, label]) => (
                                <div className="grid gap-2" key={name}>
                                    <Label>{label}</Label>
                                    <Input type={name === 'gaji' ? 'number' : 'text'} value={form.data[name]} onChange={(event) => form.setData(name, event.target.value)} />
                                    <InputError message={form.errors[name]} />
                                </div>
                            ))}
                            <div className="grid gap-2">
                                <Label>Deskripsi</Label>
                                <textarea className="rounded-md border bg-transparent p-3 text-sm" rows={4} value={form.data.deskripsi} onChange={(event) => form.setData('deskripsi', event.target.value)} />
                                <InputError message={form.errors.deskripsi} />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} disabled={form.processing}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <LoaderCircle className="mr-2 size-4 animate-spin" />}Simpan
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
