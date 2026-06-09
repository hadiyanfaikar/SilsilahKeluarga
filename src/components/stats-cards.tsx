'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Users, User, UserCheck, Baby, Layers } from 'lucide-react';

interface StatsCardsProps {
  stats: {
    totalFamilies: number;
    totalMembers: number;
    maleCount: number;
    femaleCount: number;
    maxGeneration: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total Keluarga',
      value: stats.totalFamilies,
      icon: Users,
      color: 'text-amber-600',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    },
    {
      title: 'Total Anggota',
      value: stats.totalMembers,
      icon: User,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Laki-laki',
      value: stats.maleCount,
      icon: UserCheck,
      color: 'text-teal-600',
      bg: 'bg-teal-50 dark:bg-teal-950/30',
    },
    {
      title: 'Perempuan',
      value: stats.femaleCount,
      icon: Baby,
      color: 'text-rose-500',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
    },
    {
      title: 'Generasi',
      value: stats.maxGeneration,
      icon: Layers,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className={`${card.bg} border-0 shadow-sm hover:shadow-md transition-shadow`}>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <card.icon className={`h-6 w-6 ${card.color}`} />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">{card.title}</p>
                <p className={`text-xl sm:text-2xl font-bold ${card.color}`}>{card.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
