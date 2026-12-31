# DIGITAL GREETING CARD

Platform pembuatan **undangan & kartu ucapan digital interaktif berbasis website** (cover animasi *Buka Undangan*, nama tamu kustom `?u=raka-nadia&to=Budi`, musik latar, countdown, Google Maps, amplop digital, RSVP & buku tamu online) plus **Studio Kartu Gambar HD (PNG/JPG)**.

## Setup Supabase (Agar Link Jadi Pendek, Foto & RSVP Online)

### 1. Buat Project Supabase Gratis
1. Daftar / login di https://supabase.com
2. Klik **New Project**, beri nama (misal: `undangan-digital`), pilih region **Singapore**, lalu tunggu hingga selesai.

### 2. Jalankan Schema SQL
1. Buka **SQL Editor** → **New Query**.
2. Salin seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Klik **Run** (ini otomatis membuat tabel `invitations`, `rsvp_entries`, aturan akses, dan bucket Storage `invitation-media`).

### 3. Pasang Environment Variables
1. Buka **Project Settings → API** di Supabase, lalu salin:
   - **Project URL**
   - **anon public key**
2. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Isi `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
4. Restart server (`npm run dev`).

### 4. Deploy ke Vercel (Supaya Bisa Dibuka dari HP Tamu)
1. Push repository ke GitHub.
2. Import project di https://vercel.com.
3. Di menu **Environment Variables** Vercel, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Klik **Deploy**.

Setelah itu, di editor klik **Bagikan & Tamu → Publikasikan**, lalu Anda akan langsung mendapatkan link pendek seperti:
```
https://nama-project.vercel.app/?u=raka-nadia&to=Bapak%20Budi
```

## Menjalankan Lokal
```bash
npm install
npm run dev
```

## Build Produksi
```bash
npm run build
```
