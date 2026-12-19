import AppLayout from '@/layouts/app-layout';
import { useSharedProps } from '@/hooks/use-shared-props';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head } from '@inertiajs/react';
import { LoaderCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

type Lowongan = { id: number; posisi: string; perusahaan: string };
type Lamaran = {
    id: number;
    lowongan_id: number;
    deskripsi_lamaran: string;
    nama_cv: string | null;
    cv_url: string | null;
    lowongan?: Lowongan;
    user?: { name: string };
};

export default function Index() {
    const { isAdmin } = useSharedProps();
    const [lamarans, setLamarans] = useState<Lamaran[]>([]);
    const [lowongans, setLowongans] = useState<Lowongan[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Lamaran | null>(null);
    const [lowonganId, setLowonganId] = useState('');
    const [deskripsi, setDeskripsi] = useState('');
    const [cv, setCv] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState('');

    const load = async () => {
        setLoading(true);
        const response = await fetch('/lamaran/data', { headers: { Accept: 'application/json' } });
        if (response.ok) {
            const data = await response.json();
            setLamarans(data.lamarans);
            setLowongans(data.lowongans);
        }
        setLoading(false);
    };

    useEffect(() => { void load(); }, []);

    const resetForm = () => {
        setEditing(null);
        setLowonganId('');
        setDeskripsi('');
        setCv(null);
        setErrors({});
    };

    const openCreate = () => {
        resetForm();
        setOpen(true);
    };

    const openEdit = async (item: Lamaran) => {
        const response = await fetch(`/lamaran/${item.id}/edit`, { headers: { Accept: 'application/json' } });
        if (response.ok) {
            const data = await response.json();
            setEditing(data);
            setLowonganId(String(data.lowongan_id));
            setDeskripsi(data.deskripsi_lamaran);
            setCv(null);
            setErrors({});
            setOpen(true);
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        const form = new FormData();
        form.append('lowongan_id', lowonganId);
        form.append('deskripsi_lamaran', deskripsi);
        if (cv) form.append('cv_file', cv);
        if (editing) form.append('_method', 'PUT');

        try {
            const response = await fetch(editing ? `/lamaran/${editing.id}` : '/lamaran', {
                method: 'POST',
                headers: { Accept: 'application/json', 'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content ?? '' },
                body: form,
            });
            const data = await response.json();
            if (response.status === 422) {
                setErrors(data.errors ?? {});
            } else if (!response.ok) {
                setMessage(data.message ?? 'Terjadi kesalahan.');
            } else {
                setMessage(data.success);
                setOpen(false);
                await load();
            }
        } catch {
            setMessage('Gagal menyimpan lamaran.');
        } finally {
            setSaving(false);
        }
    };

    const remove = async (item: Lamaran) => {
        if (!window.confirm('Hapus lamaran ini?')) return;
        const response = await fetch(`/lamaran/${item.id}`, {
            method: 'DELETE',
            headers: { Accept: 'application/json', 'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content ?? '' },
        });
        const data = await response.json();
        if (response.ok) {
            setMessage(data.success);
            await load();
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Lamaran', href: '/lamaran' }]}>
            <Head title="Lamaran" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-gradient-to-r from-card to-cyan-50/60 p-5 dark:to-cyan-950/20">
                    <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-cyan-700 dark:text-cyan-400">Berkas Lamaran</p>
                        <h1 className="text-xl font-semibold md:text-2xl">{isAdmin ? 'Semua Lamaran' : 'Lamaran Saya'}</h1>
                    </div>
                    {!isAdmin && <Button onClick={openCreate}><Plus className="mr-2 size-4" />Kirim Lamaran</Button>}
                </div>
                {message && <div className="rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm">{message}</div>}
                {loading ? (
                    <div className="py-12 text-center"><LoaderCircle className="mx-auto size-6 animate-spin" /></div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr><th className="px-4 py-3">No</th>{isAdmin && <th className="px-4 py-3">Pelamar</th>}<th className="px-4 py-3">Lowongan</th><th className="px-4 py-3">Deskripsi</th><th className="px-4 py-3">CV</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                            </thead>
                            <tbody>
                                {lamarans.map((item, index) => (
                                    <tr key={item.id} className="border-t align-top transition-colors hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20">
                                        <td className="px-4 py-3">{index + 1}</td>
                                        {isAdmin && <td className="px-4 py-3">{item.user?.name}</td>}
                                        <td className="px-4 py-3">{item.lowongan?.posisi} - {item.lowongan?.perusahaan}</td>
                                        <td className="max-w-sm px-4 py-3 whitespace-pre-line">{item.deskripsi_lamaran}</td>
                                        <td className="px-4 py-3">{item.cv_url ? <a className="text-primary underline" href={item.cv_url} target="_blank" rel="noreferrer">{item.nama_cv ?? 'Lihat CV'}</a> : '-'}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                {!isAdmin && <Button size="sm" variant="outline" onClick={() => void openEdit(item)}><Pencil className="mr-1 size-4" />Edit</Button>}
                                                <Button size="sm" variant="destructive" onClick={() => void remove(item)}><Trash2 className="mr-1 size-4" />Hapus</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {lamarans.length === 0 && <tr><td colSpan={isAdmin ? 6 : 5} className="text-muted-foreground px-4 py-8 text-center">Belum ada lamaran.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form onSubmit={submit} className="w-full max-w-xl rounded-xl border bg-card p-6 shadow-xl">
                        <h2 className="mb-4 text-lg font-semibold">{editing ? 'Edit Lamaran' : 'Kirim Lamaran'}</h2>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label>Lowongan</Label>
                                <select className="h-9 rounded-md border bg-background px-3 text-sm" value={lowonganId} onChange={(event) => setLowonganId(event.target.value)}>
                                    <option value="">-- Pilih lowongan --</option>
                                    {lowongans.map((item) => <option key={item.id} value={item.id}>{item.posisi} - {item.perusahaan}</option>)}
                                </select>
                                {errors.lowongan_id && <p className="text-sm text-red-600">{errors.lowongan_id[0]}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Deskripsi Lamaran</Label>
                                <textarea className="rounded-md border bg-transparent p-3 text-sm" rows={4} value={deskripsi} onChange={(event) => setDeskripsi(event.target.value)} />
                                {errors.deskripsi_lamaran && <p className="text-sm text-red-600">{errors.deskripsi_lamaran[0]}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label>CV (PDF/DOC/DOCX, maks. 2 MB)</Label>
                                <Input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setCv(event.target.files?.[0] ?? null)} />
                                {errors.cv_file && <p className="text-sm text-red-600">{errors.cv_file[0]}</p>}
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={saving}>Batal</Button>
                            <Button type="submit" disabled={saving}>{saving && <LoaderCircle className="mr-2 size-4 animate-spin" />}Simpan</Button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
