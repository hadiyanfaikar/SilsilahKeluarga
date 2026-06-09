'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Family {
  id: string;
  name: string;
  description: string | null;
}

interface FamilyFormProps {
  family?: Family | null;
  onSubmit: (data: { name: string; description: string }) => void;
  onCancel: () => void;
}

export function FamilyForm({ family, onSubmit, onCancel }: FamilyFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      description: description?.trim() || '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="familyName">Nama Keluarga *</Label>
        <Input
          id="familyName"
          name="name"
          defaultValue={family?.name || ''}
          placeholder="Contoh: Keluarga Wijaya"
          required
        />
      </div>
      <div>
        <Label htmlFor="familyDesc">Deskripsi</Label>
        <Textarea
          id="familyDesc"
          name="description"
          defaultValue={family?.description || ''}
          placeholder="Deskripsi singkat tentang keluarga ini"
          rows={3}
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white">
          {family ? 'Simpan Perubahan' : 'Tambah Keluarga'}
        </Button>
      </div>
    </form>
  );
}
