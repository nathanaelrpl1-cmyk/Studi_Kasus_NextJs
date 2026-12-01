# PinjamLab — Sistem Peminjaman Ruang & Laboratorium Sekolah

Aplikasi web untuk mengajukan, memantau, dan mengelola peminjaman ruang kelas, laboratorium, dan aula sekolah.

**URL Produksi (Vercel):** *(belum di-deploy — isi setelah deploy)*

---

## Menjalankan di Laptop

### Prasyarat

- Node.js ≥ 20
- npm

### Langkah

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

### Variabel Lingkungan

Buat file `.env.local` di root project dengan isian berikut (tanpa nilai):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
ADMIN_PASSWORD=
SESSION_SECRET=
```

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key Supabase, tunduk RLS |
| `SUPABASE_SECRET_KEY` | Service role key Supabase, server-only, bypass RLS |
| `ADMIN_PASSWORD` | Kata sandi login admin |
| `SESSION_SECRET` | Kunci HS256 untuk JWT sesi admin, minimal 16 karakter |

---

## Halaman dan Fungsinya

| Rute | Fungsi |
|---|---|
| `/` | Beranda publik: hero, daftar ruangan aktif, dan 6 jadwal disetujui terdekat |
| `/ruang` | Daftar ruangan aktif dengan filter jenis (`?jenis=lab\|kelas\|aula`) |
| `/ruang/[id]` | Detail ruangan: kapasitas, lokasi, dan tabel jadwal disetujui mulai hari ini |
| `/pinjam` | Formulir pengajuan peminjaman; mendukung pre-select ruangan via `?ruang=` |
| `/peminjaman` | Jadwal publik semua peminjaman berstatus *disetujui* (tanpa nama peminjam) |
| `/cek` | Cek status permohonan berdasarkan nomor ID dan nama peminjam |
| `/login` | Login admin; otomatis redirect ke `/admin` jika sudah ada sesi valid |
| `/admin` | Dasbor admin: statistik permohonan, tabel dengan filter status, aksi setujui/tolak |
| `/admin/ruang` | Manajemen ruangan: tambah, ubah, aktifkan/nonaktifkan, hapus |

---

## Aturan Bisnis

Validasi diterapkan di dua lapisan: skema Zod di server dan pemeriksaan ulang di action sebelum query ke database.

| Kode | Aturan | Lapisan |
|---|---|---|
| BR-1 | Ruangan yang dipilih harus ada dan berstatus aktif | Server action (`ajukanPeminjaman`) |
| BR-2 | Tanggal tidak boleh masa lalu, maksimal 60 hari ke depan, tidak boleh Sabtu atau Minggu | Zod + server action (re-check zona WIB) |
| BR-3 | Jam dalam rentang 07:00–17:00; jam selesai harus setelah jam mulai; durasi maksimal 3 jam | Zod |
| BR-4 | Jumlah orang tidak boleh melebihi kapasitas ruangan | Server action (query kapasitas dari DB) |
| BR-5 | Tidak boleh bentrok dengan peminjaman *disetujui* lain di ruangan dan tanggal yang sama | Server action (query + rumus interval) + constraint DB (`23P01`) |
| BR-6 | Menyetujui satu permohonan otomatis menolak semua permohonan *menunggu* lain yang bentrok | Database (stored procedure `setujui_peminjaman`) |
| BR-7 | Alasan penolakan admin wajib diisi, minimal 5 karakter | Zod + server action |

Selain aturan di atas, constraint database juga menangkap duplikasi nama ruangan (`23505`), pelanggaran foreign key saat menghapus ruangan yang pernah dipinjam (`23503`), dan check constraint waktu operasional (`23514`).

---

## Keamanan

### Kunci yang Dipakai

| Kunci | Fungsi |
|---|---|
| `SESSION_SECRET` | Menandatangani dan memverifikasi JWT sesi admin (algoritma HS256). Cookie sesi bersifat `httpOnly`, `secure` di production, dan `sameSite: lax`, berlaku 8 jam. Jika nilai kurang dari 16 karakter, semua sesi dianggap tidak valid. |
| `ADMIN_PASSWORD` | Dibandingkan menggunakan `timingSafeEqual` via hash SHA-256 untuk mencegah *timing attack*. |
| `SUPABASE_SECRET_KEY` | Service role key; hanya dipakai di server, tidak pernah dikirim ke browser. Mem-bypass RLS sehingga server action dapat membaca dan menulis tanpa batasan akses baris. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Anon key yang tunduk RLS; dipakai di `lib/supabase-public.ts` untuk jalur baca publik (saat ini belum aktif dipakai oleh halaman manapun). |

### Yang Dilindungi RLS Supabase

RLS aktif di jalur yang menggunakan anon key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). Berdasarkan pola kode, kebijakan yang seharusnya dikonfigurasi di Supabase:

- Tabel `ruang` — anon hanya boleh SELECT baris dengan `aktif = true`.
- Tabel `peminjaman` — anon tidak boleh SELECT sama sekali (semua akses publik dilakukan via service role di server action, bukan langsung dari browser).

Semua operasi tulis (INSERT, UPDATE, DELETE) pada kedua tabel hanya dilakukan lewat server action yang sudah diverifikasi sesinya, menggunakan service role key.

### Perlindungan Tambahan

- Kolom `peminjam` tidak pernah di-select pada query jadwal publik — privasi dijaga di lapisan query, bukan hanya UI.
- `/cek` mengembalikan pesan error yang identik untuk nomor salah maupun nama tidak cocok, mencegah enumerasi ID permohonan.
- Rate limiting in-memory di `/cek`: maksimal 20 percobaan per menit per IP.
- Semua server action admin memanggil `requireAdmin()` sebagai baris pertama sebelum logika apapun.

---

## Masalah yang Ditemui

### Race Condition Bentrok Jadwal

**Gejala:** Dua pengguna mengajukan peminjaman untuk ruangan dan waktu yang sama secara hampir bersamaan. Pemeriksaan ketersediaan jadwal di JavaScript lolos untuk keduanya karena dilakukan sebelum salah satu request berhasil tersimpan.

**Penyebab:** Pemeriksaan bentrok di server action (`ajukanPeminjaman`) membaca jadwal dari DB lalu memutuskan apakah boleh insert — celah waktu antara baca dan tulis memungkinkan dua request bersamaan sama-sama lolos cek JS.

**Perbaikan:** Menambahkan *exclusion constraint* di tabel `peminjaman` di database (error code `23P01`). Meski cek JS lolos, constraint DB tetap menolak insert yang bentrok dan melempar error `23P01`, yang ditangkap server action dengan pesan ramah ke pengguna. Khusus untuk persetujuan admin, stored procedure `setujui_peminjaman` menjalankan seluruh logika secara transaksional di sisi database sehingga tidak ada celah race condition.

---

## Bagian yang Belum Selesai

- **URL Vercel** — Aplikasi belum di-deploy; bagian pertama README ini masih kosong.
- **`lib/supabase-public.ts` tidak aktif dipakai** — `createSupabasePublic()` sudah ada tetapi tidak diimpor oleh halaman atau action manapun. Rencana penggunaan anon key di sisi browser belum direalisasi.
- **Rate limiting tidak persisten** — `attemptStore` di `actions/cek.ts` adalah `Map` in-memory. Counter reset saat server restart atau pada deployment multi-instance. Belum ada rate limiting untuk endpoint `/pinjam`.
- **Tidak ada notifikasi** — Tidak ada mekanisme email, SMS, atau push notification ke peminjam saat status permohonan berubah.
- **Pagination belum ada** — `getJadwalPublik()` dan `getAdminDashboardData()` mengambil semua baris tanpa batas. Performa akan turun seiring bertambahnya data.
- **Satu admin tanpa manajemen pengguna** — Sistem menggunakan satu kata sandi tetap; tidak ada tabel pengguna, pembuatan akun, atau multi-admin.
- **`database.sql` tidak ada di repository** — Skema database, definisi RLS, check constraint, dan stored procedure `setujui_peminjaman` tidak terdokumentasi dalam file yang bisa di-review bersama kode.
