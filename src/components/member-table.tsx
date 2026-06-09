'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Edit2, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

interface Family {
  id: string;
  name: string;
}

interface MemberItem {
  id: string;
  fullName: string;
  gender: string;
  birthDate: string | null;
  generation: number;
  family: { name: string };
  familyId: string;
}

interface MemberTableProps {
  members: MemberItem[];
  families: Family[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSearch: (search: string) => void;
  onFilterFamily: (familyId: string) => void;
  onFilterGender: (gender: string) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  search: string;
  familyFilter: string;
  genderFilter: string;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function MemberTable({
  members,
  families,
  total,
  page,
  totalPages,
  onPageChange,
  onSearch,
  onFilterFamily,
  onFilterGender,
  onView,
  onEdit,
  onDelete,
  onAdd,
  search,
  familyFilter,
  genderFilter,
}: MemberTableProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(localSearch), 300);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [localSearch, onSearch]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari anggota..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={familyFilter} onValueChange={onFilterFamily}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Semua Keluarga" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Keluarga</SelectItem>
            {families.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={genderFilter} onValueChange={onFilterGender}>
          <SelectTrigger className="w-full sm:w-[150px]">
            <SelectValue placeholder="Semua Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Gender</SelectItem>
            <SelectItem value="LAKI-LAKI">Laki-laki</SelectItem>
            <SelectItem value="PEREMPUAN">Perempuan</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={onAdd} className="bg-amber-600 hover:bg-amber-700 text-white whitespace-nowrap">
          + Tambah Anggota
        </Button>
      </div>

      {/* Info */}
      <p className="text-sm text-muted-foreground">Menampilkan {members.length} dari {total} anggota</p>

      {/* Member Cards (mobile-friendly) */}
      <div className="grid gap-3">
        {members.map((member) => (
          <Card key={member.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      member.gender === 'LAKI-LAKI'
                        ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                        : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
                    }`}
                  >
                    {member.gender === 'LAKI-LAKI' ? '♂' : '♀'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{member.fullName}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        {member.family.name}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Gen {member.generation}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(member.birthDate)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onView(member.id)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(member.id)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(member.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {members.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>Belum ada anggota. Tambahkan anggota baru untuk memulai.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Halaman {page} dari {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
