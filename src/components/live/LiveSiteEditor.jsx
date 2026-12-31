import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Eye,
  FolderHeart,
  Gift,
  HeartHandshake,
  Image as ImageIcon,
  LayoutTemplate,
  Monitor,
  Music,
  Palette,
  Plus,
  Save,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { LiveSiteViewer } from './LiveSiteViewer';
import { GuestShareModal } from './GuestShareModal';
import {
  LIVE_PALETTES,
  LIVE_THEMES,
  PARTICLE_OPTIONS,
} from '../../constants/liveThemes';
import { CATEGORIES, FONT_OPTIONS } from '../../constants/cardConfig';
import { MUSIC_PRESETS } from '../../utils/ambientAudio';
import { formatIndonesianDate } from '../../utils/id';

const SECTION_LABELS = [
  { key: 'quote', label: 'Kutipan / Doa Pembuka' },
  { key: 'countdown', label: 'Countdown Timer & Kalender' },
  { key: 'profiles', label: 'Profil / Mempelai / Tokoh' },
  { key: 'events', label: 'Detail Acara & Google Maps' },
  { key: 'story', label: 'Cerita / Timeline Kenangan' },
  { key: 'gallery', label: 'Galeri Foto' },
  { key: 'gifts', label: 'Amplop Digital (Rekening)' },
  { key: 'rsvp', label: 'RSVP & Buku Tamu Ucapan' },
];

function compressImg(file, maxDim = 900, onDone) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      c.getContext('2d').drawImage(img, 0, 0, width, height);
      onDone(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => onDone(ev.target.result);
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

export function LiveSiteEditor({
  site,
  onUpdateSite,
  onSelectTheme,
  onSave,
  savedSites = [],
  onLoadSaved,
  onDeleteSaved,
  onOpenFullscreen,
  onSwitchToPosterStudio,
  onBack,
  onToast,
}) {
  const [leftTab, setLeftTab] = useState('themes');
  const [rightTab, setRightTab] = useState('main');
  const [previewMode, setPreviewMode] = useState('mobile'); // 'mobile' | 'wide'
  const [previewGuest, setPreviewGuest] = useState('Bapak Budi & Keluarga');
  const [shareOpen, setShareOpen] = useState(false);
  const [themeCat, setThemeCat] = useState('semua');

  const coverInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const audioInputRef = useRef(null);

  const filteredThemes =
    themeCat === 'semua'
      ? LIVE_THEMES
      : LIVE_THEMES.filter((t) => t.category === themeCat);

  const updateSection = (key, value) => {
    onUpdateSite({
      sections: { ...(site.sections || {}), [key]: value },
    });
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImg(file, 900, (url) => {
      onUpdateSite({ coverPhotoUrl: url });
      onToast?.('Foto cover berhasil dipasang!', 'success');
    });
    e.target.value = '';
  };

  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (files.length === 0) return;
    let remaining = files.length;
    const added = [];
    files.forEach((f) => {
      compressImg(f, 800, (url) => {
        added.push(url);
        remaining -= 1;
        if (remaining === 0) {
          const next = [...(site.gallery || []), ...added].slice(0, 12);
          onUpdateSite({ gallery: next });
          updateSection('gallery', true);
          onToast?.(`${added.length} foto ditambahkan ke galeri!`, 'success');
        }
      });
    });
    e.target.value = '';
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onToast?.('Ukuran MP3 maksimal 4 MB agar ringan diputar.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      onUpdateSite({ customAudioUrl: ev.target.result, musicPreset: 'custom' });
      onToast?.('Musik latar kustom berhasil dipasang!', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Array editors helpers
  const addProfile = () => {
    onUpdateSite({
      profiles: [
        ...(site.profiles || []),
        { name: 'Nama Lengkap', role: 'Keterangan', parents: 'Putra/Putri dari...', initials: 'N' },
      ],
    });
  };
  const updateProfile = (idx, patch) => {
    const next = (site.profiles || []).map((p, i) => (i === idx ? { ...p, ...patch } : p));
    onUpdateSite({ profiles: next });
  };
  const removeProfile = (idx) => {
    onUpdateSite({ profiles: (site.profiles || []).filter((_, i) => i !== idx) });
  };

  const addEvent = () => {
    onUpdateSite({
      events: [
        ...(site.events || []),
        { title: 'Acara Baru', date: 'Tanggal Acara', time: '10.00 WIB', venue: 'Nama Lokasi' },
      ],
    });
  };
  const updateEvent = (idx, patch) => {
    const next = (site.events || []).map((ev, i) => (i === idx ? { ...ev, ...patch } : ev));
    onUpdateSite({ events: next });
  };
  const removeEvent = (idx) => {
    onUpdateSite({ events: (site.events || []).filter((_, i) => i !== idx) });
  };

  const addStory = () => {
    onUpdateSite({
      stories: [
        ...(site.stories || []),
        { year: '2026', title: 'Momen Spesial', text: 'Tuliskan cerita singkat di sini...' },
      ],
    });
  };
  const updateStory = (idx, patch) => {
    const next = (site.stories || []).map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onUpdateSite({ stories: next });
  };
  const removeStory = (idx) => {
    onUpdateSite({ stories: (site.stories || []).filter((_, i) => i !== idx) });
  };

  const addGift = () => {
    onUpdateSite({
      gifts: [
        ...(site.gifts || []),
        { bank: 'BCA', number: '1234 5678 9012', holder: 'Nama Pemilik Rekening' },
      ],
    });
  };
  const updateGift = (idx, patch) => {
    const next = (site.gifts || []).map((g, i) => (i === idx ? { ...g, ...patch } : g));
    onUpdateSite({ gifts: next });
  };
  const removeGift = (idx) => {
    onUpdateSite({ gifts: (site.gifts || []).filter((_, i) => i !== idx) });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Toolbar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 shadow-xs sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <input
              type="text"
              value={site.name || ''}
              onChange={(e) => onUpdateSite({ name: e.target.value })}
              className="w-36 truncate rounded-lg border border-transparent px-1.5 py-0.5 text-sm font-bold text-navy-900 hover:border-slate-200 focus:border-electric-400 focus:outline-none sm:w-52"
            />
            <p className="px-1.5 text-[10px] font-semibold text-electric-600">
              Mode Undangan / Kartu Web Interaktif
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 md:flex">
          <button
            type="button"
            onClick={() => setPreviewMode('mobile')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              previewMode === 'mobile' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            HP
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('wide')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              previewMode === 'wide' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Lebar
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSwitchToPosterStudio}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 xl:inline-flex"
          >
            <ImageIcon className="h-3.5 w-3.5 text-electric-600" />
            Studio PNG/JPG
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 hover:border-gold-400"
          >
            <Save className="h-3.5 w-3.5 text-gold-600" />
            <span className="hidden sm:inline">Simpan</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFullscreen(previewGuest)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Lihat Live</span>
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 text-xs font-bold text-white shadow-sm hover:bg-electric-600"
          >
            <Share2 className="h-3.5 w-3.5 text-gold-400" />
            Bagikan & Tamu
          </button>
        </div>
      </header>

      {/* Main 3-Column Editor */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* LEFT PANEL */}
        <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:h-full lg:w-[270px] lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/70 p-1.5">
            {[
              { id: 'themes', label: 'Tema', icon: LayoutTemplate },
              { id: 'sections', label: 'Bagian', icon: SlidersHorizontal },
              { id: 'saved', label: `Simpan (${savedSites.length})`, icon: FolderHeart },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold transition ${
                    leftTab === t.id
                      ? 'bg-white text-electric-700 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-500 hover:text-navy-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="custom-scroll max-h-64 overflow-y-auto p-3 lg:max-h-none lg:flex-1">
            {leftTab === 'themes' && (
              <div className="space-y-3">
                <select
                  value={themeCat}
                  onChange={(e) => setThemeCat(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id === 'semua' ? 'Semua Kategori Tema' : c.label}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                  {filteredThemes.map((tpl) => {
                    const active = site.themeId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => onSelectTheme(tpl)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                          active
                            ? 'border-electric-500 bg-electric-50 ring-1 ring-electric-500/20'
                            : 'border-slate-200 bg-white hover:border-electric-300'
                        }`}
                      >
                        <div
                          style={{
                            backgroundColor: tpl.palette.bg,
                            borderColor: tpl.palette.accent,
                          }}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2"
                        >
                          <Sparkles
                            style={{ color: tpl.palette.accent }}
                            className="h-4 w-4"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-navy-900">
                            {tpl.name}
                          </p>
                          <p className="truncate text-[10px] text-slate-500">
                            {tpl.eyebrow}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {leftTab === 'sections' && (
              <div className="space-y-2">
                <p className="mb-2 text-[11px] text-slate-500">
                  Aktifkan atau sembunyikan bagian halaman sesuai kebutuhan acara Anda.
                </p>
                {SECTION_LABELS.map((sec) => (
                  <label
                    key={sec.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-navy-900"
                  >
                    <span>{sec.label}</span>
                    <input
                      type="checkbox"
                      checked={site.sections?.[sec.key] !== false}
                      onChange={(e) => updateSection(sec.key, e.target.checked)}
                      className="h-4 w-4 accent-electric-600"
                    />
                  </label>
                ))}
              </div>
            )}

            {leftTab === 'saved' && (
              <div className="space-y-2.5">
                {savedSites.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    Belum ada undangan tersimpan. Klik tombol <strong>Simpan</strong> di atas.
                  </p>
                ) : (
                  savedSites.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                    >
                      <p className="truncate text-xs font-bold text-navy-900">
                        {item.name || item.headline}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {formatIndonesianDate(item.updatedAt)}
                      </p>
                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadSaved(item)}
                          className="flex-1 rounded-lg bg-navy-900 py-1.5 text-[11px] font-semibold text-white"
                        >
                          Buka
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSaved(item.id)}
                          className="rounded-lg border border-slate-200 px-2 py-1.5 text-slate-500 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER LIVE PHONE PREVIEW */}
        <main className="canvas-backdrop flex flex-1 flex-col items-center justify-center p-4 sm:p-6 lg:overflow-auto">
          <div className="mb-3 flex w-full max-w-[420px] items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 shadow-xs">
            <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
              Simulasi Tamu:
            </span>
            <input
              type="text"
              value={previewGuest}
              onChange={(e) => setPreviewGuest(e.target.value)}
              placeholder="Nama tamu..."
              className="min-w-0 flex-1 bg-transparent text-xs font-bold text-navy-900 focus:outline-none"
            />
          </div>

          {previewMode === 'mobile' ? (
            <div className="relative h-[640px] w-full max-w-[335px] rounded-[42px] border-[10px] border-navy-950 bg-navy-950 shadow-[0_32px_80px_-20px_rgba(6,16,36,0.5)]">
              {/* Notch */}
              <div className="pointer-events-none absolute left-1/2 top-2 z-50 h-4 w-24 -translate-x-1/2 rounded-full bg-navy-950" />
              <div className="h-full w-full overflow-hidden rounded-[32px]">
                <LiveSiteViewer
                  site={site}
                  guestName={previewGuest}
                  embedded
                  onToast={onToast}
                />
              </div>
            </div>
          ) : (
            <div className="h-[640px] w-full max-w-[680px] overflow-hidden rounded-3xl border border-slate-200 shadow-2xl">
              <LiveSiteViewer
                site={site}
                guestName={previewGuest}
                embedded
                onToast={onToast}
              />
            </div>
          )}
        </main>

        {/* RIGHT PANEL */}
        <aside className="flex w-full shrink-0 flex-col border-t border-slate-200 bg-white lg:h-full lg:w-[340px] lg:border-l lg:border-t-0">
          <div className="grid grid-cols-6 border-b border-slate-100 bg-slate-50/70 p-1">
            {[
              { id: 'main', label: 'Utama', icon: Type },
              { id: 'event', label: 'Acara', icon: Calendar },
              { id: 'story', label: 'Cerita', icon: HeartHandshake },
              { id: 'gallery', label: 'Galeri', icon: ImageIcon },
              { id: 'gift', label: 'Amplop', icon: Gift },
              { id: 'theme', label: 'Gaya', icon: Palette },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRightTab(t.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-xl py-2 text-[9px] font-bold transition ${
                    rightTab === t.id
                      ? 'bg-white text-electric-700 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-500 hover:text-navy-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="custom-scroll flex-1 overflow-y-auto p-3.5 space-y-3.5">
            {rightTab === 'main' && (
              <>
                <InputField
                  label="Label Atas (Cover)"
                  value={site.eyebrow}
                  onChange={(v) => onUpdateSite({ eyebrow: v })}
                />
                <InputField
                  label="Judul Utama / Nama Mempelai"
                  value={site.headline}
                  onChange={(v) => onUpdateSite({ headline: v })}
                />
                <InputField
                  label="Subjudul / Tanggal Singkat"
                  value={site.subheadline}
                  onChange={(v) => onUpdateSite({ subheadline: v })}
                />
                <InputField
                  label="Teks Tombol Cover"
                  value={site.coverCta}
                  onChange={(v) => onUpdateSite({ coverCta: v })}
                />
                <TextareaField
                  label="Pesan Pembuka / Sambutan"
                  value={site.message}
                  rows={4}
                  onChange={(v) => onUpdateSite({ message: v })}
                />
                <TextareaField
                  label="Kutipan / Ayat / Doa"
                  value={site.quote}
                  rows={3}
                  onChange={(v) => onUpdateSite({ quote: v })}
                />
                <InputField
                  label="Sumber Kutipan"
                  value={site.quoteAuthor}
                  onChange={(v) => onUpdateSite({ quoteAuthor: v })}
                />
                <InputField
                  label="Nama Pengirim / Penutup"
                  value={site.senderName}
                  onChange={(v) => onUpdateSite({ senderName: v })}
                />

                {/* Cover photo */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-900">Foto Cover</span>
                    {site.coverPhotoUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateSite({ coverPhotoUrl: null })}
                        className="text-[11px] font-semibold text-rose-600"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-electric-300 bg-white py-2 text-xs font-semibold text-electric-700"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {site.coverPhotoUrl ? 'Ganti Foto Cover' : 'Upload Foto Cover'}
                  </button>
                </div>

                {/* Background music */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                    <Music className="h-3.5 w-3.5 text-gold-600" />
                    Musik Latar
                  </span>
                  <select
                    value={site.musicPreset || 'romantic'}
                    onChange={(e) =>
                      onUpdateSite({ musicPreset: e.target.value, customAudioUrl: null })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-navy-900"
                  >
                    {MUSIC_PRESETS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                    {site.customAudioUrl && <option value="custom">Audio MP3 Kustom</option>}
                  </select>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-navy-900 hover:bg-slate-100"
                  >
                    Upload MP3 Sendiri (Opsional)
                  </button>
                </div>
              </>
            )}

            {rightTab === 'event' && (
              <>
                <InputField
                  label="Tanggal Target Countdown"
                  type="datetime-local"
                  value={site.eventDate || ''}
                  onChange={(v) => onUpdateSite({ eventDate: v })}
                />
                <InputField
                  label="Alamat Lengkap"
                  value={site.venueAddress}
                  onChange={(v) => onUpdateSite({ venueAddress: v })}
                />
                <InputField
                  label="Link Google Maps"
                  value={site.mapsUrl}
                  onChange={(v) => onUpdateSite({ mapsUrl: v })}
                  placeholder="https://maps.google.com/..."
                />

                {/* Profiles */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-navy-900">Profil / Mempelai</h4>
                    <button
                      type="button"
                      onClick={addProfile}
                      className="inline-flex items-center gap-1 rounded-lg bg-electric-50 px-2 py-1 text-[10px] font-bold text-electric-700"
                    >
                      <Plus className="h-3 w-3" /> Tambah
                    </button>
                  </div>
                  {(site.profiles || []).map((p, idx) => (
                    <div key={idx} className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeProfile(idx)} className="text-rose-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <InputField label="Nama" value={p.name} onChange={(v) => updateProfile(idx, { name: v, initials: v.charAt(0).toUpperCase() })} />
                      <InputField label="Peran / Gelar" value={p.role} onChange={(v) => updateProfile(idx, { role: v })} />
                      <InputField label="Orang Tua / Info" value={p.parents} onChange={(v) => updateProfile(idx, { parents: v })} />
                    </div>
                  ))}
                </div>

                {/* Events */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-navy-900">Sesi Acara</h4>
                    <button
                      type="button"
                      onClick={addEvent}
                      className="inline-flex items-center gap-1 rounded-lg bg-electric-50 px-2 py-1 text-[10px] font-bold text-electric-700"
                    >
                      <Plus className="h-3 w-3" /> Tambah
                    </button>
                  </div>
                  {(site.events || []).map((ev, idx) => (
                    <div key={idx} className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeEvent(idx)} className="text-rose-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <InputField label="Nama Acara" value={ev.title} onChange={(v) => updateEvent(idx, { title: v })} />
                      <InputField label="Tanggal" value={ev.date} onChange={(v) => updateEvent(idx, { date: v })} />
                      <InputField label="Jam" value={ev.time} onChange={(v) => updateEvent(idx, { time: v })} />
                      <InputField label="Tempat" value={ev.venue} onChange={(v) => updateEvent(idx, { venue: v })} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {rightTab === 'story' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-navy-900">Timeline / Cerita</h4>
                  <button
                    type="button"
                    onClick={addStory}
                    className="inline-flex items-center gap-1 rounded-lg bg-electric-50 px-2.5 py-1 text-[11px] font-bold text-electric-700"
                  >
                    <Plus className="h-3 w-3" /> Tambah
                  </button>
                </div>
                {(site.stories || []).map((st, idx) => (
                  <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex justify-between">
                      <span className="text-[11px] font-bold text-slate-500">Momen #{idx + 1}</span>
                      <button type="button" onClick={() => removeStory(idx)} className="text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <InputField label="Tahun / Waktu" value={st.year} onChange={(v) => updateStory(idx, { year: v })} />
                    <InputField label="Judul" value={st.title} onChange={(v) => updateStory(idx, { title: v })} />
                    <TextareaField label="Cerita Singkat" value={st.text} rows={2} onChange={(v) => updateStory(idx, { text: v })} />
                  </div>
                ))}
              </div>
            )}

            {rightTab === 'gallery' && (
              <div className="space-y-3">
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-electric-300 bg-electric-50 py-4 text-xs font-bold text-electric-700"
                >
                  <Upload className="h-4 w-4" />
                  Upload Foto Galeri (Bisa Banyak)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  {(site.gallery || []).map((img, idx) => (
                    <div key={idx} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200">
                      <img src={img} alt={`Foto ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSite({
                            gallery: site.gallery.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white shadow"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {rightTab === 'gift' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-navy-900">Amplop Digital / Rekening</h4>
                  <button
                    type="button"
                    onClick={addGift}
                    className="inline-flex items-center gap-1 rounded-lg bg-electric-50 px-2.5 py-1 text-[11px] font-bold text-electric-700"
                  >
                    <Plus className="h-3 w-3" /> Tambah
                  </button>
                </div>
                {(site.gifts || []).map((g, idx) => (
                  <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex justify-between">
                      <span className="text-[11px] font-bold text-slate-500">Rekening #{idx + 1}</span>
                      <button type="button" onClick={() => removeGift(idx)} className="text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <InputField label="Bank / E-Wallet" value={g.bank} onChange={(v) => updateGift(idx, { bank: v })} />
                    <InputField label="Nomor Rekening" value={g.number} onChange={(v) => updateGift(idx, { number: v })} />
                    <InputField label="Atas Nama" value={g.holder} onChange={(v) => updateGift(idx, { holder: v })} />
                  </div>
                ))}
              </div>
            )}

            {rightTab === 'theme' && (
              <div className="space-y-4">
                <div>
                  <h4 className="mb-2 text-xs font-bold text-navy-900">Palet Warna</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {LIVE_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => onUpdateSite({ palette: pal })}
                        className={`rounded-xl border p-2 text-left transition ${
                          site.palette?.id === pal.id
                            ? 'border-electric-500 ring-2 ring-electric-500/20'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex h-6 overflow-hidden rounded-md ring-1 ring-slate-200">
                          <span className="flex-1" style={{ backgroundColor: pal.bg }} />
                          <span className="flex-1" style={{ backgroundColor: pal.surface }} />
                          <span className="flex-1" style={{ backgroundColor: pal.accent }} />
                        </div>
                        <p className="mt-1 truncate text-[10px] font-bold text-navy-900">
                          {pal.name}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-navy-900">Font Judul</label>
                  <select
                    value={site.titleFont}
                    onChange={(e) => onUpdateSite({ titleFont: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} — {f.style}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-navy-900">Font Isi</label>
                  <select
                    value={site.bodyFont}
                    onChange={(e) => onUpdateSite({ bodyFont: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} — {f.style}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <h4 className="mb-2 text-xs font-bold text-navy-900">Efek Partikel Melayang</h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PARTICLE_OPTIONS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdateSite({ particleType: p.id })}
                        className={`rounded-xl border py-2 text-[11px] font-semibold ${
                          site.particleType === p.id
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      <GuestShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        site={site}
        onPublished={(updatedSite) => onUpdateSite(updatedSite)}
        onToast={onToast}
      />
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-bold text-navy-900">{label}</label>
      <input
        type={type}
        value={value || ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
      />
    </div>
  );
}

function TextareaField({ label, value, onChange, rows = 3 }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-bold text-navy-900">{label}</label>
      <textarea
        rows={rows}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
      />
    </div>
  );
}
