import { Head } from '@inertiajs/react';
import { LoaderCircle, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { AlertMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { ValidationErrors } from '@/lib/http';
import { http, HttpError } from '@/lib/http';
import type { BreadcrumbItem } from '@/types';

type LowonganKerja = {
    id: number;
    judul_pekerjaan: string;
    kategori_pekerjaan: string;
    lokasi_pekerjaan: string;
    informasi_pekerjaan: string;
};

type FormFields = Omit<LowonganKerja, 'id'>;
type Message = { type: 'success' | 'error'; text: string } | null;

const emptyForm: FormFields = {
    judul_pekerjaan: '',
    kategori_pekerjaan: '',
    lokasi_pekerjaan: '',
    informasi_pekerjaan: '',
};

const fields: { name: keyof FormFields; label: string; multiline?: boolean }[] = [
    { name: 'judul_pekerjaan', label: 'Lowongan kerja' },
    { name: 'kategori_pekerjaan', label: 'Kategori pekerjaan' },
    { name: 'lokasi_pekerjaan', label: 'Lokasi pekerjaan' },
    { name: 'informasi_pekerjaan', label: 'Informasi pekerjaan', multiline: true },
];

const urls = {
    data: '/lowongan-kerja/data',
    store: '/lowongan-kerja',
    edit: (id: number) => `/lowongan-kerja/${id}/edit`,
    update: (id: number) => `/lowongan-kerja/${id}`,
    destroy: (id: number) => `/lowongan-kerja/${id}`,
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Lowongan Kerja', href: '/lowongan-kerja' }];

export default function Index() {
    const [records, setRecords] = useState<LowonganKerja[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState('');
    const [message, setMessage] = useState<Message>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<LowonganKerja | null>(null);
    const [form, setForm] = useState<FormFields>(emptyForm);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<LowonganKerja | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const showError = useCallback((error: unknown, fallback: string) => {
        const text = error instanceof HttpError ? (error.data?.message ?? fallback) : fallback;
        setMessage({ type: 'error', text });
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);

        try {
            setRecords(await http<LowonganKerja[]>(urls.data));
        } catch (error) {
            showError(error, 'Gagal memuat data lowongan kerja.');
        } finally {
            setLoading(false);
        }
    }, [showError]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const filtered = useMemo(() => {
        const query = keyword.trim().toLowerCase();

        if (query === '') {
            return records;
        }

        return records.filter((item) =>
            [item.judul_pekerjaan, item.kategori_pekerjaan, item.lokasi_pekerjaan, item.informasi_pekerjaan].some((value) =>
                value.toLowerCase().includes(query),
            ),
        );
    }, [records, keyword]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setErrors({});
        setDialogOpen(true);
    };

    const openEdit = async (id: number) => {
        try {
            const data = await http<LowonganKerja>(urls.edit(id));
            setEditing(data);
            setForm({
                judul_pekerjaan: data.judul_pekerjaan,
                kategori_pekerjaan: data.kategori_pekerjaan,
                lokasi_pekerjaan: data.lokasi_pekerjaan,
                informasi_pekerjaan: data.informasi_pekerjaan,
            });
            setErrors({});
            setDialogOpen(true);
        } catch (error) {
            showError(error, 'Data lowongan kerja tidak ditemukan.');
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => formData.append(key, value));

        if (editing) {
            formData.append('_method', 'PUT');
        }

        try {
            const result = await http<{ success: string }>(editing ? urls.update(editing.id) : urls.store, {
                method: 'POST',
                body: formData,
            });

            setDialogOpen(false);
            setMessage({ type: 'success', text: result.success });
            await loadData();
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) {
                setErrors(error.data?.errors ?? {});
            } else {
                showError(error, 'Terjadi kesalahan, silakan coba lagi.');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) {
            return;
        }

        setProcessingDelete(true);

        try {
            const result = await http<{ success: string }>(urls.destroy(deleting.id), { method: 'DELETE' });
            setMessage({ type: 'success', text: result.success });
            await loadData();
        } catch (error) {
            showError(error, 'Lowongan kerja gagal dihapus.');
        } finally {
            setProcessingDelete(false);
            setDeleting(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Lowongan Kerja" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-semibold">
                            Portal Lowongan Kerja <Badge variant="secondary">{records.length}</Badge>
                        </h1>
                        <p className="text-muted-foreground text-sm">Kelola informasi penempatan dan lowongan tenaga kerja.</p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus /> Tambah Lowongan
                    </Button>
                </div>
                <AlertMessage type={message?.type ?? 'success'} message={message?.text} onClose={() => setMessage(null)} />
                <div className="relative max-w-sm">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                    <Input
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder="Cari lowongan, kategori, atau lokasi..."
                        className="pl-9"
                    />
                </div>
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Lowongan Kerja</th>
                                <th className="px-4 py-3 font-medium">Kategori Pekerjaan</th>
                                <th className="px-4 py-3 font-medium">Lokasi Pekerjaan</th>
                                <th className="px-4 py-3 font-medium">Informasi Pekerjaan</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        <LoaderCircle className="mx-auto size-5 animate-spin" />
                                    </td>
                                </tr>
                            )}
                            {!loading && filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        {records.length === 0 ? 'Belum ada lowongan kerja.' : 'Lowongan kerja tidak ditemukan.'}
                                    </td>
                                </tr>
                            )}
                            {!loading &&
                                filtered.map((item, index) => (
                                    <tr key={item.id} className="border-t align-top">
                                        <td className="px-4 py-3">{index + 1}</td>
                                        <td className="px-4 py-3 font-medium">{item.judul_pekerjaan}</td>
                                        <td className="px-4 py-3">
                                            <Badge variant="secondary">{item.kategori_pekerjaan}</Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="text-muted-foreground size-4 shrink-0" />
                                                {item.lokasi_pekerjaan}
                                            </span>
                                        </td>
                                        <td className="max-w-md px-4 py-3 whitespace-pre-line">{item.informasi_pekerjaan}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" variant="outline" onClick={() => void openEdit(item.id)}>
                                                    <Pencil /> Edit
                                                </Button>
                                                <Button size="sm" variant="destructive" onClick={() => setDeleting(item)}>
                                                    <Trash2 /> Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
                <DialogContent className="sm:max-w-2xl">
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Lowongan Kerja' : 'Tambah Lowongan Kerja'}</DialogTitle>
                            <DialogDescription>Isi judul, kategori, lokasi, dan informasi pekerjaan.</DialogDescription>
                        </DialogHeader>
                        {fields.map((field) => (
                            <div key={field.name} className="grid gap-2">
                                <Label htmlFor={field.name}>
                                    {field.label} <span className="text-red-500">*</span>
                                </Label>
                                {field.multiline ? (
                                    <textarea
                                        id={field.name}
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        rows={5}
                                        maxLength={10000}
                                        className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                                        aria-invalid={Boolean(errors[field.name])}
                                    />
                                ) : (
                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        aria-invalid={Boolean(errors[field.name])}
                                    />
                                )}
                                <InputError message={errors[field.name]?.[0]} />
                            </div>
                        ))}
                        <DialogFooter className="gap-2">
                            <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} disabled={saving}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving && <LoaderCircle className="animate-spin" />}
                                {saving ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <ConfirmDialog
                open={deleting !== null}
                description={`Yakin ingin menghapus lowongan ${deleting?.judul_pekerjaan}?`}
                processing={processingDelete}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}
