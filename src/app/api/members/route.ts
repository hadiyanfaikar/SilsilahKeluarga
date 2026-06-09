import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const familyId = searchParams.get('familyId');
    const search = searchParams.get('search');
    const gender = searchParams.get('gender');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (familyId) where.familyId = familyId;
    if (gender) where.gender = gender;
    if (search) {
      where.fullName = { contains: search };
    }

    const [members, total] = await Promise.all([
      db.person.findMany({
        where,
        include: {
          family: { select: { name: true } },
          father: { select: { id: true, fullName: true } },
          mother: { select: { id: true, fullName: true } },
          spouse: { select: { id: true, fullName: true } },
        },
        orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.person.count({ where }),
    ]);

    return NextResponse.json({
      members,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json({ error: 'Gagal mengambil data anggota' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, gender, birthDate, deathDate, birthPlace, photoUrl, notes, generation, familyId, fatherId, motherId, spouseId } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ error: 'Nama lengkap wajib diisi' }, { status: 400 });
    }
    if (!gender) {
      return NextResponse.json({ error: 'Jenis kelamin wajib diisi' }, { status: 400 });
    }
    if (!familyId) {
      return NextResponse.json({ error: 'Keluarga wajib dipilih' }, { status: 400 });
    }

    const person = await db.person.create({
      data: {
        fullName: fullName.trim(),
        gender,
        birthDate: birthDate || null,
        deathDate: deathDate || null,
        birthPlace: birthPlace?.trim() || null,
        photoUrl: photoUrl?.trim() || null,
        notes: notes?.trim() || null,
        generation: generation || 1,
        familyId,
        fatherId: fatherId || null,
        motherId: motherId || null,
        spouseId: spouseId || null,
      },
      include: {
        family: { select: { name: true } },
        father: { select: { id: true, fullName: true } },
        mother: { select: { id: true, fullName: true } },
        spouse: { select: { id: true, fullName: true } },
      },
    });

    // If spouse is set, update the other person's spouseId too
    if (spouseId) {
      await db.person.update({
        where: { id: spouseId },
        data: { spouseId: person.id },
      });
    }

    return NextResponse.json(person, { status: 201 });
  } catch (error) {
    console.error('Error creating member:', error);
    return NextResponse.json({ error: 'Gagal membuat anggota' }, { status: 500 });
  }
}
