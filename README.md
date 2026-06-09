[README.md](https://github.com/user-attachments/files/28774797/README.md)

# 🌳 Silsilah Keluarga — Manajemen Pohon Keluarga

**Silsilah Keluarga** adalah aplikasi web untuk mengelola dan memvisualisasikan silsilah keluarga secara interaktif. Aplikasi ini memungkinkan pengguna untuk mencatat hubungan keluarga antar generasi, melihat pohon silsilah secara visual, serta mengelola data anggota keluarga dengan mudah.

Seluruh antarmuka menggunakan **Bahasa Indonesia** agar dapat digunakan oleh semua kalangan.

---

## ✨ Fitur Utama

### 📊 Beranda (Dashboard)
- Statistik ringkasan: total keluarga, total anggota, jumlah laki-laki/perempuan, dan generasi tertinggi
- Aksi cepat untuk menambah keluarga atau anggota baru
- Daftar anggota terbaru yang baru ditambahkan

### 🌲 Pohon Keluarga (Visualisasi Interaktif)
- Visualisasi hierarki keluarga dalam bentuk pohon
- Node berwarna berdasarkan jenis kelamin (♂ Laki-laki = teal, ♀ Perempuan = rose)
- Indikator almarhum/almarhumah (✝) pada anggota yang telah wafat
- Garis penghubung antara orangtua ke anak dan pasangan
- Kontrol zoom in, zoom out, dan reset
- Pan & scroll untuk navigasi pohon yang besar
- Klik node untuk melihat detail lengkap anggota

### 👥 Daftar Anggota
- Pencarian anggota berdasarkan nama (real-time)
- Filter berdasarkan keluarga dan jenis kelamin
- Paginasi untuk daftar anggota yang panjang
- Tambah, edit, dan hapus anggota
- Lihat detail lengkap anggota beserta hubungan keluarganya

### 🏠 Manajemen Keluarga
- Buat keluarga baru dengan nama dan deskripsi
- Edit informasi keluarga
- Hapus keluarga beserta seluruh anggotanya
- Lihat jumlah anggota per keluarga

### 🌙 Mode Gelap/Terang
- Toggle dark mode/light mode untuk kenyamanan penggunaan

---

## 🛠 Teknologi

| Kategori | Teknologi | Versi |
|----------|-----------|-------|
| Framework | [Next.js](https://nextjs.org/) (App Router) | 16 |
| Bahasa | [TypeScript](https://www.typescriptlang.org/) | 5 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | 4 |
| Komponen UI | [shadcn/ui](https://ui.shadcn.com/) | - |
| Ikon | [Lucide React](https://lucide.dev/) | 0.525+ |
| ORM | [Prisma](https://www.prisma.io/) | 6.11+ |
| Database | SQLite *(siap migrasi ke PostgreSQL)* | - |
| Animasi | [Framer Motion](https://www.framer.com/motion/) | 12+ |
| Tanggal | [date-fns](https://date-fns.org/) | 4 |
| Form | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev) | 7 / 4 |
| Tema | [next-themes](https://github.com/pacocoursey/next-themes) | 0.4+ |

---

## 📁 Struktur Proyek

```
├── prisma/
│   ├── schema.prisma          # Skema database (Family, Person)
│   └── seed.ts                # Data contoh (Keluarga Wijaya & Hartono)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── families/
│   │   │   │   ├── route.ts           # GET, POST /api/families
│   │   │   │   └── [id]/route.ts      # GET, PUT, DELETE /api/families/:id
│   │   │   ├── members/
│   │   │   │   ├── route.ts           # GET, POST /api/members
│   │   │   │   └── [id]/route.ts      # GET, PUT, DELETE /api/members/:id
│   │   │   ├── tree/
│   │   │   │   └── [familyId]/route.ts # GET /api/tree/:familyId
│   │   │   └── stats/
│   │   │       └── route.ts           # GET /api/stats
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                   # Halaman utama (SPA dengan tabs)
│   ├── components/
│   │   ├── ui/                        # Komponen shadcn/ui
│   │   ├── family-tree.tsx            # Visualisasi pohon keluarga
│   │   ├── tree-node.tsx              # Node individu di pohon
│   │   ├── family-form.tsx            # Form tambah/edit keluarga
│   │   ├── family-list.tsx            # Daftar keluarga
│   │   ├── member-form.tsx            # Form tambah/edit anggota
│   │   ├── member-detail.tsx          # Detail anggota keluarga
│   │   ├── member-table.tsx           # Tabel daftar anggota
│   │   └── stats-cards.tsx            # Kartu statistik dashboard
│   ├── hooks/
│   │   └── use-toast.ts
│   └── lib/
│       ├── db.ts                      # Prisma Client instance
│       └── utils.ts                   # Fungsi utilitas (cn)
├── .env                               # Environment variables
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Cara Menjalankan

### Prasyarat

- [Node.js](https://nodejs.org/) 18+ atau [Bun](https://bun.sh/)
- npm, yarn, atau bun

### Instalasi

```bash
# Clone repositori
git clone <url-repositori>
cd silsilah-keluarga

# Install dependensi
bun install

# Push skema database
bun run db:push

# (Opsional) Isi data contoh
bun run prisma/seed.ts

# Jalankan server pengembangan
bun run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.

### Script yang Tersedia

| Script | Perintah | Deskripsi |
|--------|----------|-----------|
| Dev | `bun run dev` | Jalankan server pengembangan di port 3000 |
| Build | `bun run build` | Build untuk produksi |
| Start | `bun run start` | Jalankan server produksi |
| Lint | `bun run lint` | Cek kualitas kode dengan ESLint |
| DB Push | `bun run db:push` | Push skema Prisma ke database |
| DB Generate | `bun run db:generate` | Generate Prisma Client |
| DB Migrate | `bun run db:migrate` | Jalankan migrasi database |
| DB Reset | `bun run db:reset` | Reset database |

---

## 🗄 Skema Database

### Family

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | String (cuid) | ID unik keluarga |
| name | String | Nama keluarga |
| description | String? | Deskripsi keluarga |
| createdAt | DateTime | Waktu pembuatan |
| updatedAt | DateTime | Waktu pembaruan terakhir |

### Person

| Field | Tipe | Deskripsi |
|-------|------|-----------|
| id | String (cuid) | ID unik anggota |
| familyId | String | ID keluarga (FK → Family) |
| fullName | String | Nama lengkap |
| gender | String | Jenis kelamin: "LAKI-LAKI" / "PEREMPUAN" |
| birthDate | String? | Tanggal lahir |
| deathDate | String? | Tanggal wafat |
| birthPlace | String? | Tempat lahir |
| photoUrl | String? | URL foto |
| notes | String? | Catatan tambahan |
| generation | Int | Nomor generasi (1, 2, 3, ...) |
| fatherId | String? | ID ayah (self-referential FK) |
| motherId | String? | ID ibu (self-referential FK) |
| spouseId | String? | ID pasangan (self-referential FK) |
| createdAt | DateTime | Waktu pembuatan |
| updatedAt | DateTime | Waktu pembaruan terakhir |

**Hubungan:**
- `Family` → memiliki banyak `Person` (one-to-many)
- `Person` → memiliki `father`, `mother`, `spouse` (self-referential)
- `Person` → memiliki banyak `children` (self-referential)

---

## 🔌 API Endpoints

### Families

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/families` | Daftar semua keluarga (dengan jumlah anggota) |
| `POST` | `/api/families` | Buat keluarga baru |
| `GET` | `/api/families/:id` | Detail keluarga beserta anggotanya |
| `PUT` | `/api/families/:id` | Perbarui data keluarga |
| `DELETE` | `/api/families/:id` | Hapus keluarga beserta anggotanya |

### Members

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/members` | Daftar anggota (support query: `?search=`, `?familyId=`, `?gender=`, `?page=`, `?limit=`) |
| `POST` | `/api/members` | Tambah anggota baru |
| `GET` | `/api/members/:id` | Detail anggota beserta hubungan keluarga |
| `PUT` | `/api/members/:id` | Perbarui data anggota |
| `DELETE` | `/api/members/:id` | Hapus anggota |

### Tree

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/tree/:familyId` | Data pohon keluarga (nested tree structure) |

### Stats

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/stats` | Statistik dashboard |

**Contoh Response `/api/stats`:**
```json
{
  "totalFamilies": 2,
  "totalMembers": 22,
  "maleCount": 11,
  "femaleCount": 11,
  "maxGeneration": 3,
  "recentMembers": [...]
}
```

**Contoh Response `/api/tree/:familyId`:**
```json
{
  "family": { "id": "...", "name": "Keluarga Wijaya" },
  "tree": [
    {
      "id": "...",
      "fullName": "Budi Wijaya",
      "gender": "LAKI-LAKI",
      "spouse": { "fullName": "Siti Rahayu Wijaya", "gender": "PEREMPUAN" },
      "children": [
        {
          "fullName": "Agus Wijaya",
          "spouse": { "fullName": "Dewi Lestari Wijaya" },
          "children": [...]
        }
      ]
    }
  ],
  "totalMembers": 15
}
```

---

## 🔄 Migrasi ke PostgreSQL

Secara default, aplikasi menggunakan **SQLite** untuk kemudahan pengembangan. Untuk bermigrasi ke **PostgreSQL**, ikuti langkah berikut:

1. **Install PostgreSQL** dan buat database baru:
   ```sql
   CREATE DATABASE silsilah_keluarga;
   ```

2. **Ubah** `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. **Ubah** `.env`:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/silsilah_keluarga"
   ```

4. **Push skema** ke database baru:
   ```bash
   bun run db:push
   ```

5. **Isi data contoh** (opsional):
   ```bash
   bun run prisma/seed.ts
   ```

---

## 📱 Tangkapan Layar

### Dashboard (Beranda)
Halaman utama menampilkan statistik keluarga, aksi cepat, dan daftar anggota terbaru.

### Pohon Keluarga
Visualisasi interaktif pohon silsilah dengan node berwarna berdasarkan gender, garis hubungan, dan zoom/pan.

### Daftar Anggota
Tabel anggota keluarga dengan pencarian, filter, dan operasi CRUD.

### Dark Mode
Tampilan gelap untuk kenyamanan penggunaan di malam hari.

---

## 🤝 Kontribusi

1. Fork repositori ini
2. Buat branch fitur baru (`git checkout -b fitur/baru`)
3. Commit perubahan (`git commit -m 'Tambah fitur baru'`)
4. Push ke branch (`git push origin fitur/baru`)
5. Buat Pull Request

---

## 📄 Lisensi

Proyek ini bersifat open-source dan dapat digunakan secara bebas.

---

Dibuat dengan ❤️ menggunakan Next.js, TypeScript, dan Prisma
