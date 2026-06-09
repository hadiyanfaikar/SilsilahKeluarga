import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const [totalFamilies, totalMembers, maleCount, femaleCount] = await Promise.all([
      db.family.count(),
      db.person.count(),
      db.person.count({ where: { gender: 'LAKI-LAKI' } }),
      db.person.count({ where: { gender: 'PEREMPUAN' } }),
    ]);

    // Get max generation
    const members = await db.person.findMany({
      select: { generation: true },
      orderBy: { generation: 'desc' },
      take: 1,
    });

    const maxGeneration = members.length > 0 ? members[0].generation : 0;

    // Get recent members
    const recentMembers = await db.person.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        family: { select: { name: true } },
      },
    });

    return NextResponse.json({
      totalFamilies,
      totalMembers,
      maleCount,
      femaleCount,
      maxGeneration,
      recentMembers,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Gagal mengambil statistik' }, { status: 500 });
  }
}
