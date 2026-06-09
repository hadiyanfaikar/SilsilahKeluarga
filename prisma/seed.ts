import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.person.deleteMany();
  await prisma.family.deleteMany();

  // Create the Wijaya family
  const family = await prisma.family.create({
    data: {
      name: 'Keluarga Wijaya',
      description: 'Silsilah keluarga besar Wijaya dari Jawa Tengah',
    },
  });

  // Generation 1 - Grandparents
  const kakek = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Budi Wijaya',
      gender: 'LAKI-LAKI',
      birthDate: '1940-03-15',
      deathDate: '2018-07-22',
      birthPlace: 'Solo, Jawa Tengah',
      generation: 1,
      notes: 'Patriark keluarga Wijaya. Veteran pejuang kemerdekaan.',
    },
  });

  const nenek = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Siti Rahayu Wijaya',
      gender: 'PEREMPUAN',
      birthDate: '1945-08-20',
      deathDate: null,
      birthPlace: 'Yogyakarta',
      generation: 1,
      spouseId: kakek.id,
      notes: 'Ibu rumah tangga yang sangat dihormati.',
    },
  });

  // Update kakek's spouse
  await prisma.person.update({
    where: { id: kakek.id },
    data: { spouseId: nenek.id },
  });

  // Generation 2 - Children of Budi & Siti
  const son1 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Agus Wijaya',
      gender: 'LAKI-LAKI',
      birthDate: '1965-05-10',
      birthPlace: 'Solo, Jawa Tengah',
      generation: 2,
      fatherId: kakek.id,
      motherId: nenek.id,
      notes: 'Anak pertama. Bekerja sebagai insinyur di Jakarta.',
    },
  });

  const son1Wife = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Dewi Lestari Wijaya',
      gender: 'PEREMPUAN',
      birthDate: '1968-11-03',
      birthPlace: 'Bandung, Jawa Barat',
      generation: 2,
      spouseId: son1.id,
      notes: 'Ibu Agus. Guru SMA di Jakarta.',
    },
  });

  await prisma.person.update({
    where: { id: son1.id },
    data: { spouseId: son1Wife.id },
  });

  const daughter1 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Rina Wijaya Putri',
      gender: 'PEREMPUAN',
      birthDate: '1968-02-14',
      birthPlace: 'Solo, Jawa Tengah',
      generation: 2,
      fatherId: kakek.id,
      motherId: nenek.id,
      notes: 'Anak kedua. Dokter di Semarang.',
    },
  });

  const daughter1Husband = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Hendra Saputra',
      gender: 'LAKI-LAKI',
      birthDate: '1966-09-28',
      birthPlace: 'Semarang, Jawa Tengah',
      generation: 2,
      spouseId: daughter1.id,
      notes: 'Suami Rina. Pengusaha di Semarang.',
    },
  });

  await prisma.person.update({
    where: { id: daughter1.id },
    data: { spouseId: daughter1Husband.id },
  });

  const son2 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Dwi Wijaya',
      gender: 'LAKI-LAKI',
      birthDate: '1972-12-01',
      birthPlace: 'Solo, Jawa Tengah',
      generation: 2,
      fatherId: kakek.id,
      motherId: nenek.id,
      notes: 'Anak ketiga. Dosen universitas di Yogyakarta.',
    },
  });

  const son2Wife = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Maya Sari Wijaya',
      gender: 'PEREMPUAN',
      birthDate: '1975-06-18',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 2,
      spouseId: son2.id,
      notes: 'Ibu Dwi. Apoteker di Yogyakarta.',
    },
  });

  await prisma.person.update({
    where: { id: son2.id },
    data: { spouseId: son2Wife.id },
  });

  // Generation 3 - Grandchildren (children of Agus & Dewi)
  const grandchild1 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Rafi Wijaya',
      gender: 'LAKI-LAKI',
      birthDate: '1992-04-05',
      birthPlace: 'Jakarta',
      generation: 3,
      fatherId: son1.id,
      motherId: son1Wife.id,
      notes: 'Anak pertama Agus. Software engineer.',
    },
  });

  const grandchild2 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Nadia Wijaya',
      gender: 'PEREMPUAN',
      birthDate: '1995-07-22',
      birthPlace: 'Jakarta',
      generation: 3,
      fatherId: son1.id,
      motherId: son1Wife.id,
      notes: 'Anak kedua Agus. Desainer grafis.',
    },
  });

  // Grandchildren (children of Rina & Hendra)
  const grandchild3 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Aldi Saputra',
      gender: 'LAKI-LAKI',
      birthDate: '1993-01-15',
      birthPlace: 'Semarang, Jawa Tengah',
      generation: 3,
      fatherId: daughter1Husband.id,
      motherId: daughter1.id,
      notes: 'Anak pertama Rina. Arsitek.',
    },
  });

  const grandchild4 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Putri Saputri',
      gender: 'PEREMPUAN',
      birthDate: '1996-10-08',
      birthPlace: 'Semarang, Jawa Tengah',
      generation: 3,
      fatherId: daughter1Husband.id,
      motherId: daughter1.id,
      notes: 'Anak kedua Rina. Mahasiswa kedokteran.',
    },
  });

  // Grandchildren (children of Dwi & Maya)
  const grandchild5 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Bayu Wijaya',
      gender: 'LAKI-LAKI',
      birthDate: '2000-03-30',
      birthPlace: 'Yogyakarta',
      generation: 3,
      fatherId: son2.id,
      motherId: son2Wife.id,
      notes: 'Anak pertama Dwi. Mahasiswa teknik.',
    },
  });

  const grandchild6 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Citra Wijaya',
      gender: 'PEREMPUAN',
      birthDate: '2003-08-12',
      birthPlace: 'Yogyakarta',
      generation: 3,
      fatherId: son2.id,
      motherId: son2Wife.id,
      notes: 'Anak kedua Dwi. Pelajar SMA.',
    },
  });

  // Add some spouses for generation 3
  const rafiWife = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Anisa Rahma',
      gender: 'PEREMPUAN',
      birthDate: '1993-06-10',
      birthPlace: 'Bandung, Jawa Barat',
      generation: 3,
      spouseId: grandchild1.id,
      notes: 'Istri Rafi. Dokter gigi.',
    },
  });

  await prisma.person.update({
    where: { id: grandchild1.id },
    data: { spouseId: rafiWife.id },
  });

  // Create second family
  const family2 = await prisma.family.create({
    data: {
      name: 'Keluarga Hartono',
      description: 'Silsilah keluarga Hartono dari Surabaya',
    },
  });

  const kakek2 = await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Hartono Wibowo',
      gender: 'LAKI-LAKI',
      birthDate: '1935-01-01',
      deathDate: '2010-05-15',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 1,
      notes: 'Pendiri keluarga Hartono.',
    },
  });

  const nenek2 = await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Wulandari Hartono',
      gender: 'PEREMPUAN',
      birthDate: '1938-12-25',
      deathDate: '2015-03-10',
      birthPlace: 'Malang, Jawa Timur',
      generation: 1,
      spouseId: kakek2.id,
    },
  });

  await prisma.person.update({
    where: { id: kakek2.id },
    data: { spouseId: nenek2.id },
  });

  const sonF2 = await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Joko Hartono',
      gender: 'LAKI-LAKI',
      birthDate: '1960-07-20',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 2,
      fatherId: kakek2.id,
      motherId: nenek2.id,
      notes: 'Anak pertama. Pengusaha kelapa sawit.',
    },
  });

  const sonF2Wife = await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Linda Permata Hartono',
      gender: 'PEREMPUAN',
      birthDate: '1963-04-14',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 2,
      spouseId: sonF2.id,
    },
  });

  await prisma.person.update({
    where: { id: sonF2.id },
    data: { spouseId: sonF2Wife.id },
  });

  const daughterF2 = await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Sri Hartono',
      gender: 'PEREMPUAN',
      birthDate: '1963-09-08',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 2,
      fatherId: kakek2.id,
      motherId: nenek2.id,
    },
  });

  await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Bimo Hartono',
      gender: 'LAKI-LAKI',
      birthDate: '1988-11-05',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 3,
      fatherId: sonF2.id,
      motherId: sonF2Wife.id,
      notes: 'Anak pertama Joko. Manager perusahaan.',
    },
  });

  await prisma.person.create({
    data: {
      familyId: family2.id,
      fullName: 'Galih Hartono',
      gender: 'LAKI-LAKI',
      birthDate: '1991-02-20',
      birthPlace: 'Surabaya, Jawa Timur',
      generation: 3,
      fatherId: sonF2.id,
      motherId: sonF2Wife.id,
    },
  });

  console.log('✅ Seed data berhasil dimasukkan!');
  console.log(`Keluarga Wijaya: ${family.id}`);
  console.log(`Keluarga Hartono: ${family2.id}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
