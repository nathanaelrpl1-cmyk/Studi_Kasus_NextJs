# PinjamLab

## 1. Nama Aplikasi dan Alamat Vercel

- **Nama Aplikasi:** PinjamLab (Sistem Informasi Peminjaman Ruang dan Laboratorium Sekolah)
- **Alamat Vercel:** `[https://studi-kasus-nextjs-psi.vercel.app/]`


## 2. Cara Menjalankan di Laptop dan Variabel Lingkungan

### Langkah Menjalankan Lokal

1. Pasang dependensi proyek:
   ```bash
   npm install
   ```
2. Buat proyek baru di Supabase, buka **SQL Editor**, lalu jalankan seluruh isi berkas `database.sql` untuk membuat tabel `ruang`, tabel `peminjaman`, constraint, fungsi `setujui_peminjaman`, kebijakan RLS, dan data contoh.
3. Salin `.env.example` menjadi `.env.local`, lalu isi nilainya (jangan pernah melakukan commit `.env.local`).
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di peramban.

### Nama Variabel Lingkungan (Tanpa Nilai)

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

---

## 3. Daftar Halaman dan Fungsinya

| Rute | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Beranda dengan sambutan singkat, daftar ruangan aktif, dan ringkasan jadwal yang telah disetujui. |
| `/ruang` | Publik | Daftar ruangan aktif dengan filter kategori (`lab`, `kelas`, `aula`) melalui query URL. |
| `/ruang/[id]` | Publik | Detail kapasitas, lokasi, status ruangan, dan jadwal disetujui mulai hari ini (tanpa nama peminjam). |
| `/pinjam` | Publik | Formulir pengajuan peminjaman dengan validasi server per kolom dan pengembalian nomor peminjaman. |
| `/peminjaman` | Publik | Jadwal publik seluruh peminjaman berstatus `disetujui` (tanpa menampilkan nama peminjam). |
| `/cek` | Publik | Pencarian status permohonan menggunakan nomor peminjaman dan nama peminjam yang cocok. |
| `/login` | Publik | Halaman masuk administrator memakai kata sandi admin. |
| `/admin` | Admin | Dasbor statistik, filter status, daftar seluruh permohonan, serta aksi Setujui dan Tolak berdialog alasan. |
| `/admin/ruang` | Admin | Kelola daftar ruangan (tambah, ubah informasi, aktifkan/nonaktifkan, dan hapus dengan proteksi riwayat). |

---

## 4. Aturan Bisnis dan Lokasi Penerapannya

| Aturan Bisnis | Server (Next.js / Zod / Server Action) | Basis Data (PostgreSQL / Supabase) |
|---|---|---|
| **BR-1: Hanya ruang aktif yang dapat dipinjam** | Dicek di `actions/pinjam.ts` sebelum insert. | `ruang.aktif` bertipe `BOOLEAN NOT NULL DEFAULT TRUE`. |
| **BR-2: Tanggal tidak lampau, maks 60 hari ke depan, bukan Sabtu/Minggu (WIB)** | Dicek di `lib/validation.ts` (`pinjamSchema`) dan `actions/pinjam.ts` dengan helper `Asia/Jakarta`. | Kolom `tanggal DATE NOT NULL`. |
| **BR-3: Jam operasional 07.00–17.00, selesai > mulai, durasi <= 3 jam** | Dicek di `lib/validation.ts` (`pinjamSchema`). | `CHECK (mulai >= '07:00' AND selesai <= '17:00' AND selesai > mulai AND (selesai - mulai) <= INTERVAL '3 hours')`. |
| **BR-4: Jumlah orang > 0 dan <= kapasitas ruang** | `jumlah_orang > 0` di `pinjamSchema`; kapasitas dicek di `actions/pinjam.ts`. | `CHECK (jumlah_orang > 0)` pada `peminjaman` dan `CHECK (kapasitas > 0)` pada `ruang`. |
| **BR-5: Tolak jadwal bertumpuk dengan `disetujui` (jam menempel boleh)** | Dicek di `actions/pinjam.ts` memakai `a.mulai < b.selesai AND a.selesai > b.mulai`. | `EXCLUDE USING gist (ruang_id WITH =, tsrange(tanggal + mulai, tanggal + selesai, '[)') WITH &&) WHERE (status = 'disetujui')`. |
| **BR-6: Dua `menunggu` boleh bertumpuk; saat satu disetujui, lainnya otomatis ditolak** | Dipicu dari `setujuiPermohonan` lewat `supabase.rpc('setujui_peminjaman')`. | Fungsi PL/pgSQL `setujui_peminjaman(p_id)` mengunci baris (`FOR UPDATE`), menyetujui target, dan menolak permohonan `menunggu` yang beririsan. |
| **BR-7: Menolak permohonan wajib disertai alasan minimal 5 karakter** | Dicek di `tolakSchema` (`lib/validation.ts`) dan `actions/admin.ts`. | `CHECK (status <> 'ditolak' OR (alasan_tolak IS NOT NULL AND char_length(trim(alasan_tolak)) >= 5))`. |
| **BR-8: Ruang yang pernah dipinjam tidak boleh dihapus** | Error Postgres `23503` ditangkap di `actions/ruang.ts` menjadi pesan ramah. | Foreign key `peminjaman.ruang_id REFERENCES ruang(id) ON DELETE RESTRICT`. |
| **BR-9: Nama ruangan unik dan data pribadi tidak bocor ke publik** | Query publik tidak memilih kolom `peminjam`; error `23505` ditangani ramah; `/cek` memberi pesan generik. | `UNIQUE (nama)` pada `ruang` dan proteksi RLS pada `peminjaman`. |

---

## 5. Keamanan: Kunci dan Perlindungan RLS

- **Kunci Publik (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`):** Digunakan hanya untuk konteks publik yang dibatasi oleh RLS. Dengan kunci ini, hanya operasi `SELECT` pada tabel `ruang` yang diizinkan.
- **Kunci Rahasia Server (`SUPABASE_SECRET_KEY`):** Diisolasi di `lib/supabase-server.ts` dengan `import 'server-only'`, tidak memakai awalan `NEXT_PUBLIC_`, dan hanya dijalankan di Server Component serta Server Action.
- **Autentikasi Admin Berlapis:** Sesi admin disimpan dalam cookie `httpOnly` bertanda tangan `jose` (`HS256`) memakai `SESSION_SECRET`. Pemeriksaan kata sandi memakai `crypto.timingSafeEqual` terhadap hash SHA-256. Akses `/admin` dan `/admin/*` dijaga di `proxy.ts`, di setiap Server Component admin (`requireAdmin()`), dan di awal setiap Server Action admin.
- **Row Level Security (RLS):**
  - Tabel `ruang`: RLS aktif, `anon` dan `authenticated` hanya diberi hak `SELECT`; `INSERT`, `UPDATE`, dan `DELETE` dicabut (`REVOKE`).
  - Tabel `peminjaman`: RLS aktif tanpa policy untuk `anon`/`authenticated` serta seluruh hak akses dicabut (`REVOKE ALL`), sehingga data pribadi peminjam tidak dapat diakses lewat REST API publik.

---

## 6. Satu Masalah yang Ditemui (Gejala, Penyebab, Perbaikan)

- **Gejala:** Pada Next.js 16 dengan opsi `cacheComponents: true` aktif di `next.config.ts`, pembacaan `cookies()`, `searchParams`, `params`, dan `new Date()` langsung di root layout atau halaman memicu peringatan/error `blocking-prerender-dynamic` saat proses build produksi, serta berkas `middleware.ts` telah digantikan oleh konvensi `proxy.ts`.
- **Penyebab:** Fitur Cache Components mengharuskan bagian halaman yang bergantung pada data permintaan atau waktu saat ini dipisahkan ke dalam batas `<Suspense>` agar kerangka statis tetap dapat di-prerender, sementara intersepsi rute pada Next.js 16 menggunakan ekspor fungsi `proxy` di `proxy.ts`.
- **Perbaikan:** Membungkus komponen async pembaca `cookies()`, `params`, `searchParams`, dan kueri basis data ke dalam `<Suspense>` (disertai `await connection()` pada helper pengambilan data di `lib/data.ts`), serta mengimplementasikan proteksi rute admin pada `proxy.ts` dengan ekspor `proxy(request)`.

---

## 7. Bagian yang Belum Selesai

- Sudah selesai semua
