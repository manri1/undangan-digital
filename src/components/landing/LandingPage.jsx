import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Eye,
  Gift,
  Image as ImageIcon,
  MapPin,
  MessageSquareHeart,
  Music,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { CardThumbnail } from '../card/CardThumbnail';
import { LiveSiteViewer } from '../live/LiveSiteViewer';
import { LIVE_THEMES } from '../../constants/liveThemes';
import { CATEGORIES } from '../../constants/cardConfig';
import { TEMPLATES } from '../../constants/templates';

export function LandingPage({
  onStartLiveCreate,
  onUseLiveTheme,
  onPreviewLiveTheme,
  onStartPosterCreate,
  onUseTemplate,
  onSelectCategory,
  onOpenTemplates,
  onToast,
}) {
  const [heroThemeIdx, setHeroThemeIdx] = useState(0);
  const [liveCat, setLiveCat] = useState('semua');

  const heroChoices = useMemo(
    () => [
      LIVE_THEMES[0], // Pernikahan Royal Navy
      LIVE_THEMES[2], // Tahun Baru Midnight
      LIVE_THEMES[4], // Idulfitri Emerald
      LIVE_THEMES[3], // Ulang Tahun Pearl Blue
    ],
    []
  );
  const activeHeroTheme = heroChoices[heroThemeIdx] || LIVE_THEMES[0];

  const filteredLiveThemes = useMemo(() => {
    if (liveCat === 'semua') return LIVE_THEMES;
    return LIVE_THEMES.filter((t) => t.category === liveCat);
  }, [liveCat]);

  const staticFeatured = useMemo(
    () => TEMPLATES.filter((t) => t.featured).slice(0, 3),
    []
  );

  return (
    <main className="overflow-x-clip">
      {/* ===================== HERO WITH LIVE INTERACTIVE PHONE ===================== */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          className="pointer-events-none absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-electric-600/25 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] rounded-full bg-gold-500/18 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-20">
          {/* Copy */}
          <div className="animate-fade-in-up min-w-0 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              Undangan & Kartu Ucapan Digital Berbasis Website
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Sampaikan Perasaan,{' '}
              <span className="gold-shimmer">Ciptakan Kenangan.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Buat undangan & kartu ucapan digital interaktif lengkap dengan
              <strong> nama tamu kustom</strong>, tombol{' '}
              <strong>Buka Undangan</strong>, musik latar, countdown, Google
              Maps, amplop digital, hingga buku tamu RSVP — kirim lewat link
              WhatsApp dalam hitungan detik.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <button
                type="button"
                onClick={onStartLiveCreate}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-electric-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-electric-600/30 transition hover:-translate-y-0.5 hover:from-electric-500 hover:to-electric-400 sm:w-auto"
              >
                Buat Undangan / Kartu Web
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewLiveTheme(activeHeroTheme)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-gold-400/60 hover:bg-white/10 sm:w-auto"
              >
                <Eye className="h-4 w-4 text-gold-400" />
                Lihat Demo Fullscreen
              </button>
            </div>

            {/* Quick switch preview theme */}
            <div className="mt-7">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Coba langsung di HP sebelah →
              </p>
              <div className="flex flex-wrap gap-2">
                {heroChoices.map((th, idx) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setHeroThemeIdx(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      heroThemeIdx === idx
                        ? 'bg-gold-500 text-navy-950 shadow-sm'
                        : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {th.category === 'pernikahan'
                      ? 'Pernikahan'
                      : th.category === 'tahun-baru'
                        ? 'Tahun Baru'
                        : th.category === 'idulfitri'
                          ? 'Idulfitri'
                          : 'Ulang Tahun'}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-2xl font-extrabold text-white">11</p>
                <p className="text-xs text-slate-400">Kategori Acara</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gold-400">Live</p>
                <p className="text-xs text-slate-400">Musik, RSVP & Maps</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-electric-400">∞</p>
                <p className="text-xs text-slate-400">Nama Tamu Kustom</p>
              </div>
            </div>
          </div>

          {/* LIVE INTERACTIVE PHONE FRAME */}
          <div className="flex flex-col items-center justify-center lg:col-span-6">
            <div className="relative h-[585px] w-full max-w-[308px] rounded-[44px] border-[10px] border-slate-800 bg-slate-900 shadow-[0_32px_90px_-15px_rgba(37,99,235,0.42)] ring-1 ring-gold-400/30 sm:h-[610px] sm:max-w-[322px]">
              <div className="pointer-events-none absolute left-1/2 top-2 z-50 h-4 w-24 -translate-x-1/2 rounded-full bg-slate-900" />
              <div className="h-full w-full overflow-hidden rounded-[34px]">
                <LiveSiteViewer
                  site={activeHeroTheme}
                  guestName="Bapak Budi & Keluarga"
                  embedded
                  onToast={onToast}
                />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">
              Interaktif! Klik <strong className="text-gold-300">{activeHeroTheme.coverCta}</strong> di layar HP untuk mencoba animasi & musik.
            </p>
          </div>
        </div>
      </section>

      {/* ===================== INDOINVITE-STYLE FEATURES ===================== */}
      <section className="border-b border-slate-200 bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-electric-600">
              Fitur Lengkap Seperti Undangan Digital Modern
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Lebih dari Sekadar Gambar Ucapan
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users, title: 'Nama Tamu Tak Terbatas', desc: 'Generate ratusan link WhatsApp personal otomatis — cover menampilkan nama setiap tamu.' },
              { icon: Music, title: 'Musik Latar & Efek Animasi', desc: 'Tersedia musik ambient bawaan, upload MP3 sendiri, serta efek partikel kelopak bunga/salju/kilau emas.' },
              { icon: Calendar, title: 'Countdown & Simpan Kalender', desc: 'Hitung mundur waktu nyata menuju hari H dengan tombol Google Calendar & unduh file .ICS.' },
              { icon: MapPin, title: 'Jadwal & Google Maps', desc: 'Tampilkan sesi akad, resepsi, atau syukuran lengkap dengan tombol navigasi peta langsung.' },
              { icon: Gift, title: 'Amplop Digital (Cashless)', desc: 'Bagikan nomor rekening bank / e-wallet dengan tombol 1-klik Salin Nomor Rekening.' },
              { icon: MessageSquareHeart, title: 'RSVP & Buku Tamu Doa', desc: 'Tamu dapat konfirmasi kehadiran (Hadir/Ragu/Tidak) sekaligus mengirim ucapan & doa langsung.' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition hover:-translate-y-0.5 hover:border-electric-300 hover:bg-white hover:shadow-md"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-navy-900">{f.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== KATALOG TEMA WEB INTERAKTIF ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
              Katalog Tema Website Interaktif
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Pilih Tema Undangan & Kartu Web
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600">
              Semua tema mencakup halaman cover animasi, RSVP, musik, dan link
              nama tamu. Klik <strong>Lihat Live</strong> untuk mencoba versi penuh.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartLiveCreate}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-electric-600 md:self-auto"
          >
            <Wand2 className="h-4 w-4 text-gold-400" />
            Buka Panel Admin Editor
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="custom-scroll mt-6 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setLiveCat(c.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                liveCat === c.id
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-electric-300 hover:text-electric-700'
              }`}
            >
              {c.id === 'semua' ? 'Semua Tema Web' : c.shortLabel}
            </button>
          ))}
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredLiveThemes.map((th) => {
            const cat = CATEGORIES.find((c) => c.id === th.category);
            return (
              <article
                key={th.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-electric-300 hover:shadow-xl"
              >
                {/* Mini Phone Cover Preview */}
                <div
                  style={{
                    background: `radial-gradient(circle at top, ${th.palette.surface}, ${th.palette.bg} 78%)`,
                    color: th.palette.text,
                  }}
                  className="relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden p-5 text-center"
                >
                  {th.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold text-navy-950 shadow">
                      {th.badge}
                    </span>
                  )}
                  <div
                    style={{ borderColor: th.palette.border }}
                    className="pointer-events-none absolute inset-3 rounded-2xl border"
                  />
                  <div
                    style={{
                      borderColor: th.palette.accent,
                      color: th.palette.accent,
                      backgroundColor: th.palette.cardBg,
                    }}
                    className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border"
                  >
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <p
                    style={{ color: th.palette.accent }}
                    className="text-[9px] font-bold uppercase tracking-[0.22em]"
                  >
                    {th.eyebrow}
                  </p>
                  <h3
                    style={{
                      fontFamily:
                        th.titleFont === 'Great Vibes'
                          ? '"Great Vibes", cursive'
                          : th.titleFont === 'Cinzel'
                            ? '"Cinzel", serif'
                            : '"Playfair Display", serif',
                    }}
                    className={`mt-2 font-bold leading-tight ${
                      th.titleFont === 'Great Vibes' ? 'text-3xl' : 'text-xl'
                    }`}
                  >
                    {th.headline}
                  </h3>
                  <p style={{ color: th.palette.muted }} className="mt-1.5 text-[10px]">
                    {th.subheadline}
                  </p>
                  <div
                    style={{
                      backgroundColor: th.palette.buttonBg,
                      color: th.palette.buttonText,
                    }}
                    className="mt-4 rounded-full px-4 py-1 text-[10px] font-bold shadow"
                  >
                    {th.coverCta}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-electric-600">
                      {cat?.shortLabel}
                    </span>
                    <h4 className="mt-0.5 truncate text-sm font-bold text-navy-900">
                      {th.name}
                    </h4>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewLiveTheme(th)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 py-2 text-[11px] font-semibold text-navy-900 hover:border-electric-300 hover:bg-electric-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Lihat Live
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseLiveTheme(th)}
                      className="flex-1 rounded-xl bg-navy-900 py-2 text-[11px] font-bold text-white hover:bg-electric-600"
                    >
                      Gunakan
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ===================== BONUS: STUDIO KARTU PNG/JPG ===================== */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-electric-600">
                <ImageIcon className="h-3.5 w-3.5" />
                Mode Ekspor Gambar HD
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                Butuh Kartu Gambar PNG / JPG Siap Posting?
              </h2>
              <p className="mt-1 max-w-xl text-sm text-slate-600">
                Tersedia juga 33 template kartu statis resolusi tinggi (1080×1080,
                1080×1350, 1920×1080, 1080×1920) untuk feed Instagram & Story.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTemplates}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-navy-900 hover:border-electric-300 md:self-auto"
            >
              Lihat 33 Template PNG/JPG
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-3">
            {staticFeatured.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-electric-300 hover:bg-white hover:shadow-md"
              >
                <div className="w-24 shrink-0 overflow-hidden rounded-xl shadow">
                  <CardThumbnail card={{ ...tpl, format: 'square' }} maxWidth={180} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-navy-900">{tpl.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{tpl.title}</p>
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="mt-2.5 rounded-lg bg-electric-50 px-3 py-1.5 text-xs font-bold text-electric-700 hover:bg-electric-600 hover:text-white"
                  >
                    Edit PNG/JPG
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={onStartPosterCreate}
              className="text-xs font-bold text-electric-600 hover:underline"
            >
              Buka Studio Kartu PNG/JPG →
            </button>
          </div>
        </div>
      </section>

      {/* ===================== TENTANG KAMI ===================== */}
      <section id="about" className="bg-navy-900 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Tentang Kami
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Dua Mode dalam Satu Platform Elegan
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            <strong>DIGITAL GREETING CARD</strong> menggabungkan kemudahan
            undangan digital berbasis website (seperti nama tamu kustom, musik,
            countdown, amplop digital, dan RSVP) dengan studio kartu gambar HD
            PNG/JPG dalam satu platform cepat, privat, dan siap pakai.
          </p>
          <button
            type="button"
            onClick={onStartLiveCreate}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-7 py-3.5 text-sm font-bold text-navy-950 shadow-lg hover:bg-gold-400"
          >
            <Sparkles className="h-4 w-4" />
            Buat Undangan / Kartu Sekarang
          </button>
        </div>
      </section>
    </main>
  );
}
