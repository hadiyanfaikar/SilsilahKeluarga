import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

interface TreeNode {
  id: string;
  fullName: string;
  gender: string;
  birthDate: string | null;
  deathDate: string | null;
  birthPlace: string | null;
  notes: string | null;
  generation: number;
  spouse: TreeNode | null;
  children: TreeNode[];
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ familyId: string }> }) {
  try {
    const { familyId } = await params;

    const family = await db.family.findUnique({
      where: { id: familyId },
      include: {
        members: {
          orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
        },
      },
    });

    if (!family) {
      return NextResponse.json({ error: 'Keluarga tidak ditemukan' }, { status: 404 });
    }

    const members = family.members;
    const memberIds = new Set(members.map(m => m.id));

    // Find root members (those without parents in this family)
    const roots = members.filter(m => {
      const noFather = !m.fatherId || !memberIds.has(m.fatherId);
      const noMother = !m.motherId || !memberIds.has(m.motherId);
      return noFather && noMother;
    });

    // Build a set of people who are spouses of non-root members
    // These should NOT appear as separate roots because they are "married in"
    const nonRootIds = new Set(
      members
        .filter(m => (m.fatherId && memberIds.has(m.fatherId)) || (m.motherId && memberIds.has(m.motherId)))
        .map(m => m.id)
    );

    const spouseOfNonRoot = new Set<string>();
    for (const m of members) {
      if (nonRootIds.has(m.id) && m.spouseId && memberIds.has(m.spouseId)) {
        spouseOfNonRoot.add(m.spouseId);
      }
    }

    // Filter roots: keep only primary roots
    // 1. Remove people who are spouses of non-root members (married-in spouses)
    // 2. For couples where both are roots (no parents in family), keep only the male
    const usedAsSpouseOfRoot = new Set<string>();
    for (const root of roots) {
      if (root.spouseId && memberIds.has(root.spouseId)) {
        const spouse = roots.find(r => r.id === root.spouseId);
        if (spouse) {
          // Both are roots - prefer male as primary
          if (root.gender === 'LAKI-LAKI') {
            usedAsSpouseOfRoot.add(spouse.id);
          } else {
            usedAsSpouseOfRoot.add(root.id);
          }
        }
      }
    }

    const primaryRoots = roots.filter(r => {
      // Skip if this person is a married-in spouse (spouse of someone who has parents in the family)
      if (spouseOfNonRoot.has(r.id)) return false;
      // Skip if this person is the non-primary spouse in a root couple
      if (usedAsSpouseOfRoot.has(r.id)) return false;
      return true;
    });

    // Build tree recursively
    function buildNode(person: typeof members[0], visited = new Set<string>()): TreeNode {
      if (visited.has(person.id)) {
        return {
          id: person.id,
          fullName: person.fullName,
          gender: person.gender,
          birthDate: person.birthDate,
          deathDate: person.deathDate,
          birthPlace: person.birthPlace,
          notes: person.notes,
          generation: person.generation,
          spouse: null,
          children: [],
        };
      }
      visited.add(person.id);

      // Find spouse
      let spouse: TreeNode | null = null;
      if (person.spouseId) {
        const spouseData = members.find(m => m.id === person.spouseId);
        if (spouseData) {
          spouse = {
            id: spouseData.id,
            fullName: spouseData.fullName,
            gender: spouseData.gender,
            birthDate: spouseData.birthDate,
            deathDate: spouseData.deathDate,
            birthPlace: spouseData.birthPlace,
            notes: spouseData.notes,
            generation: spouseData.generation,
            spouse: null,
            children: [],
          };
        }
      }

      // Find children - look for anyone who has this person as father or mother
      // But avoid duplicates: if both parents are in the tree, only assign children to the father
      const children = members
        .filter(m => {
          // If this person is male, include children where this person is the father
          if (person.gender === 'LAKI-LAKI' && m.fatherId === person.id) return true;
          // If this person is female and doesn't have a spouse in the family, include children where this person is the mother
          if (person.gender === 'PEREMPUAN' && m.motherId === person.id) {
            // Only include if the child's father is not in the family
            const fatherInFamily = m.fatherId && memberIds.has(m.fatherId);
            return !fatherInFamily;
          }
          return false;
        })
        .filter(m => !visited.has(m.id))
        .map(child => buildNode(child, new Set(visited)))
        .sort((a, b) => {
          if (a.gender !== b.gender) return a.gender === 'LAKI-LAKI' ? -1 : 1;
          return a.fullName.localeCompare(b.fullName);
        });

      return {
        id: person.id,
        fullName: person.fullName,
        gender: person.gender,
        birthDate: person.birthDate,
        deathDate: person.deathDate,
        birthPlace: person.birthPlace,
        notes: person.notes,
        generation: person.generation,
        spouse,
        children,
      };
    }

    const tree = primaryRoots.map(root => buildNode(root));

    return NextResponse.json({
      family: { id: family.id, name: family.name, description: family.description },
      tree,
      totalMembers: members.length,
    });
  } catch (error) {
    console.error('Error fetching tree:', error);
    return NextResponse.json({ error: 'Gagal mengambil data pohon keluarga' }, { status: 500 });
  }
}
