import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const person = await db.person.findUnique({
      where: { id },
      include: {
        family: { select: { id: true, name: true } },
        father: { select: { id: true, fullName: true, gender: true } },
        mother: { select: { id: true, fullName: true, gender: true } },
        spouse: { select: { id: true, fullName: true, gender: true } },
        children: { select: { id: true, fullName: true, gender: true, generation: true }, orderBy: { fullName: 'asc' } },
        childrenByMother: { select: { id: true, fullName: true, gender: true, generation: true }, orderBy: { fullName: 'asc' } },
      },
    });

    if (!person) {
      return NextResponse.json({ error: 'Anggota tidak ditemukan' }, { status: 404 });
    }

    // Merge children from both relations
    const allChildrenMap = new Map<string, typeof person.children[0]>();
    for (const child of person.children) {
      allChildrenMap.set(child.id, child);
    }
    for (const child of person.childrenByMother) {
      allChildrenMap.set(child.id, child);
    }
    const allChildren = Array.from(allChildrenMap.values()).sort((a, b) => a.fullName.localeCompare(b.fullName));

    return NextResponse.json({ ...person, allChildren });
  } catch (error) {
    console.error('Error fetching member:', error);
    return NextResponse.json({ error: 'Gagal mengambil data anggota' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { fullName, gender, birthDate, deathDate, birthPlace, photoUrl, notes, generation, familyId, fatherId, motherId, spouseId } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ error: 'Nama lengkap wajib diisi' }, { status: 400 });
    }

    // Get current person to check spouse changes
    const currentPerson = await db.person.findUnique({ where: { id } });
    const oldSpouseId = currentPerson?.spouseId;

    const person = await db.person.update({
      where: { id },
      data: {
        fullName: fullName.trim(),
        gender: gender || undefined,
        birthDate: birthDate || null,
        deathDate: deathDate || null,
        birthPlace: birthPlace?.trim() || null,
        photoUrl: photoUrl?.trim() || null,
        notes: notes?.trim() || null,
        generation: generation || undefined,
        familyId: familyId || undefined,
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

    // Handle spouse bidirectional update
    const newSpouseId = spouseId || null;
    if (oldSpouseId !== newSpouseId) {
      // Clear old spouse's reference
      if (oldSpouseId) {
        await db.person.update({
          where: { id: oldSpouseId },
          data: { spouseId: null },
        }).catch(() => {});
      }
      // Set new spouse's reference
      if (newSpouseId) {
        await db.person.update({
          where: { id: newSpouseId },
          data: { spouseId: id },
        }).catch(() => {});
      }
    }

    return NextResponse.json(person);
  } catch (error) {
    console.error('Error updating member:', error);
    return NextResponse.json({ error: 'Gagal mengupdate anggota' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Clear spouse references
    const person = await db.person.findUnique({ where: { id } });
    if (person?.spouseId) {
      await db.person.update({
        where: { id: person.spouseId },
        data: { spouseId: null },
      }).catch(() => {});
    }

    await db.person.delete({ where: { id } });
    return NextResponse.json({ message: 'Anggota berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting member:', error);
    return NextResponse.json({ error: 'Gagal menghapus anggota' }, { status: 500 });
  }
}
