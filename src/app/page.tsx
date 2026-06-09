'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { StatsCards } from '@/components/stats-cards';
import { FamilyTree } from '@/components/family-tree';
import { TreeNodeData } from '@/components/tree-node';
import { MemberForm } from '@/components/member-form';
import { FamilyForm } from '@/components/family-form';
import { MemberDetail } from '@/components/member-detail';
import { MemberTable } from '@/components/member-table';
import { FamilyList } from '@/components/family-list';
import {
  TreePine, Users, LayoutDashboard, Plus,
  Sun, Moon, ChevronRight
} from 'lucide-react';
import { useTheme } from 'next-themes';

// Types
interface Family {
  id: string;
  name: string;
  description: string | null;
  _count?: { members: number };
}

interface MemberListItem {
  id: string;
  fullName: string;
  gender: string;
  birthDate: string | null;
  generation: number;
  family: { name: string };
  familyId: string;
}

interface MemberDetailType {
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
}

interface AllMemberForSelect {
  id: string;
  fullName: string;
  gender: string;
  familyId: string;
}

interface StatsType {
  totalFamilies: number;
  totalMembers: number;
  maleCount: number;
  femaleCount: number;
  maxGeneration: number;
  recentMembers: Array<{ id: string; fullName: string; gender: string; createdAt: string; family: { name: string } }>;
}

export default function HomePage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  // Data state
  const [stats, setStats] = useState<StatsType>({ totalFamilies: 0, totalMembers: 0, maleCount: 0, femaleCount: 0, maxGeneration: 0, recentMembers: [] });
  const [families, setFamilies] = useState<Family[]>([]);
  const [treeData, setTreeData] = useState<TreeNodeData[]>([]);
  const [treeFamilyName, setTreeFamilyName] = useState('');
  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [members, setMembers] = useState<MemberListItem[]>([]);
  const [memberTotal, setMemberTotal] = useState(0);
  const [memberPage, setMemberPage] = useState(1);
  const [memberTotalPages, setMemberTotalPages] = useState(1);
  const [allMembersForSelect, setAllMembersForSelect] = useState<AllMemberForSelect[]>([]);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');

  // Dialog state
  const [showFamilyDialog, setShowFamilyDialog] = useState(false);
  const [editingFamily, setEditingFamily] = useState<Family | null>(null);
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberDetailType | null>(null);
  const [showMemberDetail, setShowMemberDetail] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberDetailType | null>(null);
  const [memberDialogKey, setMemberDialogKey] = useState(0);
  const [familyDialogKey, setFamilyDialogKey] = useState(0);

  // Active tab
  const [activeTab, setActiveTab] = useState('beranda');

  // Refs for tracking filters in fetch
  const searchRef = useRef(searchQuery);
  const familyFilterRef = useRef(familyFilter);
  const genderFilterRef = useRef(genderFilter);
  const memberPageRef = useRef(memberPage);
  const selectedFamilyRef = useRef(selectedFamilyId);

  useEffect(() => { searchRef.current = searchQuery; }, [searchQuery]);
  useEffect(() => { familyFilterRef.current = familyFilter; }, [familyFilter]);
  useEffect(() => { genderFilterRef.current = genderFilter; }, [genderFilter]);
  useEffect(() => { memberPageRef.current = memberPage; }, [memberPage]);
  useEffect(() => { selectedFamilyRef.current = selectedFamilyId; }, [selectedFamilyId]);

  // Initial data fetch
  useEffect(() => {
    let mounted = true;

    async function loadInitial() {
      const [statsRes, familiesRes, membersRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/families'),
        fetch('/api/members?limit=500'),
      ]);

      if (!mounted) return;

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
      if (familiesRes.ok) {
        const data = await familiesRes.json();
        setFamilies(data);
        if (data.length > 0) {
          setSelectedFamilyId(data[0].id);
        }
      }
      if (membersRes.ok) {
        const data = await membersRes.json();
        setAllMembersForSelect(data.members.map((m: MemberListItem) => ({
          id: m.id, fullName: m.fullName, gender: m.gender, familyId: m.familyId,
        })));
      }
    }

    loadInitial();
    return () => { mounted = false; };
  }, []);

  // Fetch members when filters change
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function loadMembers() {
      const params = new URLSearchParams();
      if (searchRef.current) params.set('search', searchRef.current);
      if (familyFilterRef.current !== 'all') params.set('familyId', familyFilterRef.current);
      if (genderFilterRef.current !== 'all') params.set('gender', genderFilterRef.current);
      params.set('page', memberPageRef.current.toString());
      params.set('limit', '20');

      try {
        const res = await fetch(`/api/members?${params.toString()}`, { signal: controller.signal });
        if (res.ok && mounted) {
          const data = await res.json();
          setMembers(data.members);
          setMemberTotal(data.total);
          setMemberTotalPages(data.totalPages);
        }
      } catch {
        // Aborted
      }
    }

    loadMembers();
    return () => { mounted = false; controller.abort(); };
  }, [searchQuery, familyFilter, genderFilter, memberPage]);

  // Fetch tree data when family changes
  useEffect(() => {
    if (!selectedFamilyId) return;
    let mounted = true;

    async function loadTree() {
      try {
        const res = await fetch(`/api/tree/${selectedFamilyRef.current}`);
        if (res.ok && mounted) {
          const data = await res.json();
          setTreeData(data.tree || []);
          setTreeFamilyName(data.family?.name || '');
        }
      } catch {
        // Error
      }
    }

    loadTree();
    return () => { mounted = false; };
  }, [selectedFamilyId]);

  // Refresh functions
  const refreshAll = useCallback(async () => {
    const [statsRes, familiesRes, membersRes] = await Promise.all([
      fetch('/api/stats'),
      fetch('/api/families'),
      fetch('/api/members?limit=500'),
    ]);
    if (statsRes.ok) setStats(await statsRes.json());
    if (familiesRes.ok) setFamilies(await familiesRes.json());
    if (membersRes.ok) {
      const data = await membersRes.json();
      setAllMembersForSelect(data.members.map((m: MemberListItem) => ({
        id: m.id, fullName: m.fullName, gender: m.gender, familyId: m.familyId,
      })));
    }
    // Re-fetch filtered members
    const params = new URLSearchParams();
    if (searchRef.current) params.set('search', searchRef.current);
    if (familyFilterRef.current !== 'all') params.set('familyId', familyFilterRef.current);
    if (genderFilterRef.current !== 'all') params.set('gender', genderFilterRef.current);
    params.set('page', memberPageRef.current.toString());
    params.set('limit', '20');
    const memberRes = await fetch(`/api/members?${params.toString()}`);
    if (memberRes.ok) {
      const data = await memberRes.json();
      setMembers(data.members);
      setMemberTotal(data.total);
      setMemberTotalPages(data.totalPages);
    }
    // Re-fetch tree
    if (selectedFamilyRef.current) {
      const treeRes = await fetch(`/api/tree/${selectedFamilyRef.current}`);
      if (treeRes.ok) {
        const data = await treeRes.json();
        setTreeData(data.tree || []);
        setTreeFamilyName(data.family?.name || '');
      }
    }
  }, []);

  // Family CRUD
  const handleCreateFamily = async (data: { name: string; description: string }) => {
    try {
      const res = await fetch('/api/families', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Keluarga berhasil ditambahkan' });
        setShowFamilyDialog(false);
        refreshAll();
      } else {
        const err = await res.json();
        toast({ title: 'Gagal', description: err.error || 'Gagal menambahkan keluarga', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  const handleUpdateFamily = async (data: { name: string; description: string }) => {
    if (!editingFamily) return;
    try {
      const res = await fetch(`/api/families/${editingFamily.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Keluarga berhasil diperbarui' });
        setShowFamilyDialog(false);
        setEditingFamily(null);
        refreshAll();
      } else {
        const err = await res.json();
        toast({ title: 'Gagal', description: err.error || 'Gagal memperbarui keluarga', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  const handleDeleteFamily = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus keluarga ini? Semua anggota akan ikut terhapus.')) return;
    try {
      const res = await fetch(`/api/families/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Keluarga berhasil dihapus' });
        refreshAll();
      } else {
        toast({ title: 'Gagal', description: 'Gagal menghapus keluarga', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  // Member CRUD
  const handleCreateMember = async (data: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Anggota berhasil ditambahkan' });
        setShowMemberDialog(false);
        refreshAll();
      } else {
        const err = await res.json();
        toast({ title: 'Gagal', description: err.error || 'Gagal menambahkan anggota', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  const handleUpdateMember = async (data: Record<string, unknown>) => {
    if (!editingMember) return;
    try {
      const res = await fetch(`/api/members/${editingMember.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Anggota berhasil diperbarui' });
        setShowMemberDialog(false);
        setEditingMember(null);
        refreshAll();
      } else {
        const err = await res.json();
        toast({ title: 'Gagal', description: err.error || 'Gagal memperbarui anggota', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus anggota ini?')) return;
    try {
      const res = await fetch(`/api/members/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Anggota berhasil dihapus' });
        refreshAll();
      } else {
        toast({ title: 'Gagal', description: 'Gagal menghapus anggota', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  // Open edit member dialog
  const openEditMember = async (id: string) => {
    try {
      const res = await fetch(`/api/members/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEditingMember(data);
        setMemberDialogKey(k => k + 1);
        setShowMemberDialog(true);
      }
    } catch {
      toast({ title: 'Gagal', description: 'Gagal mengambil data anggota', variant: 'destructive' });
    }
  };

  // Handle tree node click
  const handleTreeNodeClick = async (person: TreeNodeData) => {
    try {
      const res = await fetch(`/api/members/${person.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedMember(data);
        setShowMemberDetail(true);
      }
    } catch {
      // Error
    }
  };

  // Fetch member detail
  const fetchMemberDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/members/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedMember(data);
        setShowMemberDetail(true);
      }
    } catch {
      // Error
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-gradient-to-r from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-950 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-amber-600 flex items-center justify-center">
                <TreePine className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-amber-900 dark:text-amber-200">Silsilah Keluarga</h1>
                <p className="text-[10px] sm:text-xs text-amber-700/70 dark:text-amber-400/70 hidden sm:block">Kelola dan visualisasikan silsilah keluarga Anda</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="h-9 w-9"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-4 sm:mb-6 bg-amber-50 dark:bg-gray-900">
            <TabsTrigger value="beranda" className="text-xs sm:text-sm data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              <LayoutDashboard className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Beranda</span>
            </TabsTrigger>
            <TabsTrigger value="pohon" className="text-xs sm:text-sm data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              <TreePine className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Pohon</span>
            </TabsTrigger>
            <TabsTrigger value="anggota" className="text-xs sm:text-sm data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              <Users className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Anggota</span>
            </TabsTrigger>
            <TabsTrigger value="keluarga" className="text-xs sm:text-sm data-[state=active]:bg-amber-600 data-[state=active]:text-white">
              <Users className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Keluarga</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab: Beranda */}
          <TabsContent value="beranda" className="space-y-6">
            {/* Welcome */}
            <div className="text-center py-4 sm:py-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-amber-900 dark:text-amber-200">
                Selamat Datang di Silsilah Keluarga
              </h2>
              <p className="text-muted-foreground mt-2 text-sm sm:text-base">
                Kelola dan visualisasikan silsilah keluarga Anda dengan mudah
              </p>
            </div>

            {/* Stats */}
            <StatsCards stats={stats} />

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => { setEditingFamily(null); setFamilyDialogKey(k => k + 1); setShowFamilyDialog(true); }}
                className="bg-amber-600 hover:bg-amber-700 text-white"
                size="lg"
              >
                <Plus className="h-4 w-4 mr-2" /> Tambah Keluarga
              </Button>
              <Button
                onClick={() => { setEditingMember(null); setMemberDialogKey(k => k + 1); setShowMemberDialog(true); }}
                variant="outline"
                size="lg"
                className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-950"
              >
                <Plus className="h-4 w-4 mr-2" /> Tambah Anggota
              </Button>
            </div>

            {/* Recent Members */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-amber-500" />
                  Anggota Terbaru
                </CardTitle>
              </CardHeader>
              <CardContent>
                {stats.recentMembers.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                        onClick={() => fetchMemberDetail(member.id)}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            member.gender === 'LAKI-LAKI'
                              ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                              : 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300'
                          }`}
                        >
                          {member.gender === 'LAKI-LAKI' ? '♂' : '♀'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{member.fullName}</p>
                          <p className="text-xs text-muted-foreground">{member.family.name}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {member.gender === 'LAKI-LAKI' ? 'L' : 'P'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Belum ada anggota
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Pohon Keluarga */}
          <TabsContent value="pohon" className="space-y-4">
            {/* Family Selector */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-2 flex-1">
                <label className="text-sm font-medium whitespace-nowrap">Pilih Keluarga:</label>
                <Select value={selectedFamilyId} onValueChange={setSelectedFamilyId}>
                  <SelectTrigger className="w-full sm:w-[250px]">
                    <SelectValue placeholder="Pilih keluarga" />
                  </SelectTrigger>
                  <SelectContent>
                    {families.map((f) => (
                      <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {treeFamilyName && (
                <Badge variant="secondary" className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                  {treeFamilyName} — {treeData.length} akar
                </Badge>
              )}
            </div>

            {/* Tree Visualization */}
            {selectedFamilyId ? (
              <FamilyTree tree={treeData} onNodeClick={handleTreeNodeClick} />
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <p>Pilih keluarga untuk melihat pohon silsilah</p>
              </div>
            )}
          </TabsContent>

          {/* Tab: Daftar Anggota */}
          <TabsContent value="anggota">
            <MemberTable
              members={members}
              families={families}
              total={memberTotal}
              page={memberPage}
              totalPages={memberTotalPages}
              onPageChange={setMemberPage}
              onSearch={setSearchQuery}
              onFilterFamily={setFamilyFilter}
              onFilterGender={setGenderFilter}
              onView={fetchMemberDetail}
              onEdit={openEditMember}
              onDelete={handleDeleteMember}
              onAdd={() => { setEditingMember(null); setMemberDialogKey(k => k + 1); setShowMemberDialog(true); }}
              search={searchQuery}
              familyFilter={familyFilter}
              genderFilter={genderFilter}
            />
          </TabsContent>

          {/* Tab: Keluarga */}
          <TabsContent value="keluarga">
            <FamilyList
              families={families.map(f => ({
                ...f,
                _count: { members: f._count?.members ?? 0 },
              }))}
              onAdd={() => { setEditingFamily(null); setFamilyDialogKey(k => k + 1); setShowFamilyDialog(true); }}
              onEdit={(family) => { setEditingFamily(family); setFamilyDialogKey(k => k + 1); setShowFamilyDialog(true); }}
              onDelete={handleDeleteFamily}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t bg-amber-50/50 dark:bg-gray-900/50 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs sm:text-sm text-muted-foreground">
            © 2026 Silsilah Keluarga — Kelola dan visualisasikan silsilah keluarga Anda
          </p>
        </div>
      </footer>

      {/* Dialog: Add/Edit Family */}
      <Dialog open={showFamilyDialog} onOpenChange={setShowFamilyDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingFamily ? 'Edit Keluarga' : 'Tambah Keluarga Baru'}</DialogTitle>
            <DialogDescription>
              {editingFamily ? 'Perbarui informasi keluarga' : 'Masukkan informasi keluarga baru'}
            </DialogDescription>
          </DialogHeader>
          <FamilyForm
            key={familyDialogKey}
            family={editingFamily}
            onSubmit={editingFamily ? handleUpdateFamily : handleCreateFamily}
            onCancel={() => { setShowFamilyDialog(false); setEditingFamily(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog: Add/Edit Member */}
      <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>{editingMember ? 'Edit Anggota' : 'Tambah Anggota Baru'}</DialogTitle>
            <DialogDescription>
              {editingMember ? 'Perbarui informasi anggota' : 'Masukkan informasi anggota baru'}
            </DialogDescription>
          </DialogHeader>
          <MemberForm
            key={memberDialogKey}
            member={editingMember}
            families={families.map(f => ({ id: f.id, name: f.name }))}
            allMembers={allMembersForSelect}
            onSubmit={editingMember ? handleUpdateMember : handleCreateMember}
            onCancel={() => { setShowMemberDialog(false); setEditingMember(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog: Member Detail */}
      <Dialog open={showMemberDetail} onOpenChange={setShowMemberDetail}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Detail Anggota</DialogTitle>
            <DialogDescription>Informasi lengkap anggota keluarga</DialogDescription>
          </DialogHeader>
          {selectedMember && (
            <div className="space-y-3">
              <MemberDetail member={selectedMember} />
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowMemberDetail(false);
                    openEditMember(selectedMember.id);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    setShowMemberDetail(false);
                    handleDeleteMember(selectedMember.id);
                  }}
                >
                  Hapus
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
