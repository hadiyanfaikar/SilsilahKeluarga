'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Edit2, Trash2, Plus } from 'lucide-react';

interface FamilyItem {
  id: string;
  name: string;
  description: string | null;
  _count: { members: number };
}

interface FamilyListProps {
  families: FamilyItem[];
  onAdd: () => void;
  onEdit: (family: FamilyItem) => void;
  onDelete: (id: string) => void;
}

export function FamilyList({ families, onAdd, onEdit, onDelete }: FamilyListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Daftar Keluarga</h2>
        <Button onClick={onAdd} className="bg-amber-600 hover:bg-amber-700 text-white">
          <Plus className="h-4 w-4 mr-1" /> Tambah Keluarga
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {families.map((family) => (
          <Card key={family.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base truncate">{family.name}</h3>
                    {family.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{family.description}</p>
                    )}
                  </div>
                  <Badge variant="secondary" className="ml-2 shrink-0 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                    <Users className="h-3 w-3 mr-1" />
                    {family._count.members}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(family)} className="flex-1">
                    <Edit2 className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(family.id)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {families.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>Belum ada keluarga. Buat keluarga baru untuk memulai.</p>
        </div>
      )}
    </div>
  );
}
