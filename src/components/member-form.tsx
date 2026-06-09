'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Family {
  id: string;
  name: string;
}

interface Member {
  id: string;
  familyId: string;
  fullName: string;
  gender: string;
  birthDate: string | null;
  deathDate: string | null;
  birthPlace: string | null;
  photoUrl: string | null;
  notes: string | null;
  generation: number;
  fatherId: string | null;
  motherId: string | null;
  spouseId: string | null;
}

interface MemberFormProps {
  member?: Member | null;
  families: Family[];
  allMembers: { id: string; fullName: string; gender: string; familyId: string }[];
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export function MemberForm({ member, families, allMembers, onSubmit, onCancel }: MemberFormProps) {
  const [familyId, setFamilyId] = useState(member?.familyId || '');
  const [gender, setGender] = useState(member?.gender || 'LAKI-LAKI');
  const [fatherId, setFatherId] = useState(member?.fatherId || 'none');
  const [motherId, setMotherId] = useState(member?.motherId || 'none');
  const [spouseId, setSpouseId] = useState(member?.spouseId || 'none');

  const familyMembers = allMembers.filter(m => m.familyId === familyId);
  const maleMembers = familyMembers.filter(m => m.gender === 'LAKI-LAKI');
  const femaleMembers = familyMembers.filter(m => m.gender === 'PEREMPUAN');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);

    const data: Record<string, unknown> = {
      fullName: (fd.get('fullName') as string).trim(),
      gender,
      familyId,
      birthDate: (fd.get('birthDate') as string) || null,
      deathDate: (fd.get('deathDate') as string) || null,
      birthPlace: (fd.get('birthPlace') as string)?.trim() || null,
      photoUrl: null,
      notes: (fd.get('notes') as string)?.trim() || null,
      generation: parseInt(fd.get('generation') as string) || 1,
      fatherId: fatherId === 'none' ? null : fatherId,
      motherId: motherId === 'none' ? null : motherId,
      spouseId: spouseId === 'none' ? null : spouseId,
    };

    if (!data.fullName || !data.familyId) return;
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div className="sm:col-span-2">
          <Label htmlFor="fullName">Nama Lengkap *</Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={member?.fullName || ''}
            placeholder="Masukkan nama lengkap"
            required
          />
        </div>

        {/* Gender */}
        <div>
          <Label htmlFor="gender">Jenis Kelamin *</Label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger id="gender">
              <SelectValue placeholder="Pilih jenis kelamin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LAKI-LAKI">Laki-laki</SelectItem>
              <SelectItem value="PEREMPUAN">Perempuan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Family */}
        <div>
          <Label htmlFor="familyId">Keluarga *</Label>
          <Select value={familyId} onValueChange={(v) => { setFamilyId(v); setFatherId('none'); setMotherId('none'); setSpouseId('none'); }}>
            <SelectTrigger id="familyId">
              <SelectValue placeholder="Pilih keluarga" />
            </SelectTrigger>
            <SelectContent>
              {families.map((f) => (
                <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Birth Date */}
        <div>
          <Label htmlFor="birthDate">Tanggal Lahir</Label>
          <Input
            id="birthDate"
            name="birthDate"
            type="date"
            defaultValue={member?.birthDate || ''}
          />
        </div>

        {/* Death Date */}
        <div>
          <Label htmlFor="deathDate">Tanggal Wafat</Label>
          <Input
            id="deathDate"
            name="deathDate"
            type="date"
            defaultValue={member?.deathDate || ''}
          />
        </div>

        {/* Birth Place */}
        <div className="sm:col-span-2">
          <Label htmlFor="birthPlace">Tempat Lahir</Label>
          <Input
            id="birthPlace"
            name="birthPlace"
            defaultValue={member?.birthPlace || ''}
            placeholder="Contoh: Solo, Jawa Tengah"
          />
        </div>

        {/* Generation */}
        <div>
          <Label htmlFor="generation">Generasi</Label>
          <Input
            id="generation"
            name="generation"
            type="number"
            min={1}
            max={20}
            defaultValue={member?.generation || 1}
          />
        </div>

        {/* Father */}
        <div>
          <Label htmlFor="fatherId">Ayah</Label>
          <Select value={fatherId} onValueChange={setFatherId}>
            <SelectTrigger id="fatherId">
              <SelectValue placeholder="Pilih ayah" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">-- Tidak ada --</SelectItem>
              {maleMembers
                .filter(m => m.id !== member?.id)
                .map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.fullName}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Mother */}
        <div>
          <Label htmlFor="motherId">Ibu</Label>
          <Select value={motherId} onValueChange={setMotherId}>
            <SelectTrigger id="motherId">
              <SelectValue placeholder="Pilih ibu" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">-- Tidak ada --</SelectItem>
              {femaleMembers
                .filter(m => m.id !== member?.id)
                .map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.fullName}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Spouse */}
        <div>
          <Label htmlFor="spouseId">Pasangan</Label>
          <Select value={spouseId} onValueChange={setSpouseId}>
            <SelectTrigger id="spouseId">
              <SelectValue placeholder="Pilih pasangan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">-- Tidak ada --</SelectItem>
              {familyMembers
                .filter(m => m.id !== member?.id)
                .map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.fullName} ({m.gender === 'LAKI-LAKI' ? 'L' : 'P'})</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Notes */}
        <div className="sm:col-span-2">
          <Label htmlFor="notes">Catatan</Label>
          <Textarea
            id="notes"
            name="notes"
            defaultValue={member?.notes || ''}
            placeholder="Catatan tambahan tentang anggota ini"
            rows={3}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white">
          {member ? 'Simpan Perubahan' : 'Tambah Anggota'}
        </Button>
      </div>
    </form>
  );
}
