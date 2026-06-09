'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface TreeNodeData {
  id: string;
  fullName: string;
  gender: string;
  birthDate: string | null;
  deathDate: string | null;
  birthPlace: string | null;
  notes: string | null;
  generation: number;
  spouse: TreeNodeData | null;
  children: TreeNodeData[];
}

interface TreeNodeProps {
  person: TreeNodeData;
  isSpouse?: boolean;
  onClick?: (person: TreeNodeData) => void;
}

function formatYear(dateStr: string | null): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.getFullYear().toString();
  } catch {
    return '';
  }
}

export function TreeNode({ person, isSpouse = false, onClick }: TreeNodeProps) {
  const isMale = person.gender === 'LAKI-LAKI';
  const isDeceased = !!person.deathDate;
  const birthYear = formatYear(person.birthDate);
  const deathYear = formatYear(person.deathDate);

  const yearStr = isDeceased
    ? `${birthYear ? birthYear : '?'} - ${deathYear ? deathYear : '?'}`
    : birthYear
    ? `Lahir ${birthYear}`
    : '';

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 select-none ${
        isSpouse ? 'ml-1' : ''
      } ${
        isMale
          ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800 hover:border-teal-400'
          : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 hover:border-rose-400'
      } ${isDeceased ? 'opacity-80' : ''}`}
      onClick={() => onClick?.(person)}
    >
      <div className="p-2 sm:p-3 min-w-[100px] sm:min-w-[130px] max-w-[160px]">
        <div className="flex items-center gap-1 mb-1">
          <span className={`text-sm ${isMale ? 'text-teal-600 dark:text-teal-400' : 'text-rose-500 dark:text-rose-400'}`}>
            {isMale ? '♂' : '♀'}
          </span>
          {isDeceased && (
            <span className="text-xs text-muted-foreground" title="Alm/Almh">✝</span>
          )}
          <p className="text-xs sm:text-sm font-semibold truncate leading-tight">{person.fullName}</p>
        </div>
        {yearStr && (
          <p className="text-[10px] sm:text-xs text-muted-foreground">{yearStr}</p>
        )}
        <Badge
          variant="secondary"
          className={`text-[9px] sm:text-[10px] px-1 py-0 mt-1 ${
            isMale
              ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
              : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
          }`}
        >
          Gen {person.generation}
        </Badge>
      </div>
    </Card>
  );
}

export type { TreeNodeData };
