'use client';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Calendar, FileText, Users, Heart } from 'lucide-react';

interface MemberDetailProps {
  member: {
    id: string;
    fullName: string;
    gender: string;
    birthDate: string | null;
    deathDate: string | null;
    birthPlace: string | null;
    notes: string | null;
    generation: number;
    family: { id: string; name: string };
    father: { id: string; fullName: string; gender: string } | null;
    mother: { id: string; fullName: string; gender: string } | null;
    spouse: { id: string; fullName: string; gender: string } | null;
    allChildren?: { id: string; fullName: string; gender: string; generation: number }[];
  };
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function MemberDetail({ member }: MemberDetailProps) {
  const isMale = member.gender === 'LAKI-LAKI';
  const isDeceased = !!member.deathDate;
  const children = member.allChildren || [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
            isMale
              ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
              : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
          }`}
        >
          {isMale ? '♂' : '♀'}
        </div>
        <div>
          <h3 className="text-lg font-bold">{member.fullName}</h3>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={
                isMale
                  ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                  : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
              }
            >
              {isMale ? 'Laki-laki' : 'Perempuan'}
            </Badge>
            {isDeceased && (
              <Badge variant="outline" className="text-muted-foreground">
                ✝ Alm{isMale ? '' : 'h'}
              </Badge>
            )}
            <Badge variant="secondary" className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
              Gen {member.generation}
            </Badge>
          </div>
        </div>
      </div>

      <Separator />

      {/* Info Grid */}
      <div className="grid grid-cols-1 gap-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-muted-foreground">Tanggal Lahir:</span>
          <span className="font-medium">{formatDate(member.birthDate)}</span>
        </div>

        {isDeceased && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">Tanggal Wafat:</span>
            <span className="font-medium">{formatDate(member.deathDate)}</span>
          </div>
        )}

        {member.birthPlace && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">Tempat Lahir:</span>
            <span className="font-medium">{member.birthPlace}</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          <Users className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-muted-foreground">Keluarga:</span>
          <span className="font-medium">{member.family.name}</span>
        </div>
      </div>

      <Separator />

      {/* Family Relations */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm flex items-center gap-2">
          <Heart className="h-4 w-4 text-amber-500" />
          Hubungan Keluarga
        </h4>

        {member.father && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground w-16">Ayah:</span>
            <span className="font-medium">{member.father.fullName}</span>
          </div>
        )}

        {member.mother && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground w-16">Ibu:</span>
            <span className="font-medium">{member.mother.fullName}</span>
          </div>
        )}

        {member.spouse && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground w-16">Pasangan:</span>
            <span className="font-medium">{member.spouse.fullName}</span>
          </div>
        )}

        {children.length > 0 && (
          <div className="text-sm">
            <span className="text-muted-foreground">Anak ({children.length}):</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {children.map((child) => (
                <Badge key={child.id} variant="outline" className="text-xs">
                  {child.gender === 'LAKI-LAKI' ? '♂' : '♀'} {child.fullName}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {member.notes && (
        <>
          <Separator />
          <div className="space-y-2">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-500" />
              Catatan
            </h4>
            <p className="text-sm text-muted-foreground">{member.notes}</p>
          </div>
        </>
      )}
    </div>
  );
}
