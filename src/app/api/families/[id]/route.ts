import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const family = await db.family.findUnique({
      where: { id },
      include: {
        members: { orderBy: { generation: 'asc' } },
        _count: { select: { members: true } },
      },
    });

    if (!family) {
      return NextResponse.json({ error: 'Keluarga tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json(family);
  } catch (error) {
    console.error('Error fetching family:', error);
    return NextResponse.json({ error: 'Gagal mengambil data keluarga' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nama keluarga wajib diisi' }, { status: 400 });
    }

    const family = await db.family.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    return NextResponse.json(family);
  } catch (error) {
    console.error('Error updating family:', error);
    return NextResponse.json({ error: 'Gagal mengupdate keluarga' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.family.delete({ where: { id } });
    return NextResponse.json({ message: 'Keluarga berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting family:', error);
    return NextResponse.json({ error: 'Gagal menghapus keluarga' }, { status: 500 });
  }
}
