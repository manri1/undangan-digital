import React, { useMemo, useRef, useState } from 'react';
import {
  Building2,
  Copy,
  FolderHeart,
  ImagePlus,
  LayoutTemplate,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CardThumbnail } from '../card/CardThumbnail';
import {
  CATEGORIES,
  FORMAT_MAP,
  FRAME_STYLES,
  MOTIF_STYLES,
  PHOTO_SHAPES,
} from '../../constants/cardConfig';
import { TEMPLATES } from '../../constants/templates';
import { formatIndonesianDate } from '../../utils/id';

function readImageAsDataUrl(file, maxDim = 1400, onDone) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const raw = ev.target.result;
    // Compress large images softly so Local Storage & Canvas stay snappy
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
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      onDone(c.toDataURL(mime, 0.88));
    };
    img.onerror = () => onDone(raw);
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

export function TemplateTabContent({
  card,
  onSelectTemplate,
  keepText,
  onToggleKeepText,
}) {
  const [cat, setCat] = useState('semua');
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (cat !== 'semua' && t.category !== cat) return false;
      if (q && !`${t.name} ${t.title} ${t.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [cat, search]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari template..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8.5 pr-3 text-xs text-navy-900 placeholder-slate-400 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <select
        value={cat}
        onChange={(e) => setCat(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:border-electric-400 focus:outline-none"
        aria-label="Filter kategori template"
      >
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.id === 'semua' ? 'Semua Kategori (33)' : c.label}
          </option>
        ))}
      </select>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-700">
        <span>Pertahankan teks saya</span>
        <input
          type="checkbox"
          checked={keepText}
          onChange={(e) => onToggleKeepText(e.target.checked)}
          className="h-4 w-4 rounded accent-electric-600"
        />
      </label>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        {list.map((tpl) => {
          const active = card.templateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              className={`group overflow-hidden rounded-xl border p-1.5 text-left transition ${
                active
                  ? 'border-electric-500 bg-electric-50 ring-2 ring-electric-500/20'
                  : 'border-slate-200 bg-white hover:border-electric-300 hover:shadow-sm'
              }`}
            >
              <div className="flex aspect-square items-center justify-center rounded-lg bg-slate-100 p-1">
                <div
                  className={
                    tpl.format === 'landscape' ? 'w-full' : 'h-full'
                  }
                >
                  <CardThumbnail
                    card={tpl}
                    maxWidth={160}
                    className="h-full w-full"
                  />
                </div>
              </div>
              <p className="mt-1.5 truncate px-0.5 text-[10px] font-bold text-navy-900">
                {tpl.name}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ElementsTabContent({ card, onUpdateCard, onToast }) {
  const photoInputRef = useRef(null);
  const logoInputRef = useRef(null);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readImageAsDataUrl(file, 1200, (dataUrl) => {
      onUpdateCard({ photoUrl: dataUrl });
      onToast?.('Foto berhasil ditambahkan! Geser di canvas untuk atur posisi.', 'success');
    });
    e.target.value = '';
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readImageAsDataUrl(file, 600, (dataUrl) => {
      onUpdateCard({ logoUrl: dataUrl, showOrg: true });
      onToast?.('Logo organisasi berhasil ditambahkan!', 'success');
    });
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Photo Upload */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
            <ImagePlus className="h-3.5 w-3.5 text-electric-600" />
            Foto Pribadi
          </h3>
          {card.photoUrl && (
            <button
              type="button"
              onClick={() => onUpdateCard({ photoUrl: null })}
              className="text-[11px] font-semibold text-rose-600 hover:underline"
            >
              Hapus
            </button>
          )}
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-electric-300 bg-white px-3 py-2.5 text-xs font-semibold text-electric-700 transition hover:bg-electric-50"
        >
          <Upload className="h-3.5 w-3.5" />
          {card.photoUrl ? 'Ganti Foto' : 'Upload Foto Sendiri'}
        </button>

        {card.photoUrl && (
          <div className="mt-3 space-y-3">
            <div>
              <span className="mb-1 block text-[11px] font-medium text-slate-600">
                Bentuk Bingkai Foto
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {PHOTO_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdateCard({ photoShape: s.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                      card.photoShape === s.id
                        ? 'bg-navy-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-electric-300'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="font-medium text-slate-600">Ukuran Foto</span>
                <span className="font-bold text-navy-900">{card.photoSize}%</span>
              </div>
              <input
                type="range"
                min="14"
                max="48"
                value={card.photoSize || 22}
                onChange={(e) => onUpdateCard({ photoSize: Number(e.target.value) })}
                className="editor-range w-full"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between text-[11px] font-medium text-slate-700">
              <span>Garis Bingkai Foto</span>
              <input
                type="checkbox"
                checked={card.photoBorder !== false}
                onChange={(e) => onUpdateCard({ photoBorder: e.target.checked })}
                className="h-4 w-4 accent-electric-600"
              />
            </label>
          </div>
        )}
      </section>

      {/* Logo & Organization Identity */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
            <Building2 className="h-3.5 w-3.5 text-gold-600" />
            Logo & Organisasi
          </h3>
          {card.logoUrl && (
            <button
              type="button"
              onClick={() => onUpdateCard({ logoUrl: null })}
              className="text-[11px] font-semibold text-rose-600 hover:underline"
            >
              Hapus Logo
            </button>
          )}
        </div>

        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => logoInputRef.current?.click()}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-gold-400 bg-white px-3 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-gold-100/40"
        >
          <Upload className="h-3.5 w-3.5 text-gold-600" />
          {card.logoUrl ? 'Ganti Logo' : 'Upload Logo (PNG/JPG)'}
        </button>

        {card.logoUrl && (
          <div className="mt-2.5">
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="font-medium text-slate-600">Ukuran Logo</span>
              <span className="font-bold text-navy-900">{card.logoSize || 11}%</span>
            </div>
            <input
              type="range"
              min="6"
              max="24"
              value={card.logoSize || 11}
              onChange={(e) => onUpdateCard({ logoSize: Number(e.target.value) })}
              className="editor-range w-full"
            />
          </div>
        )}

        <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3">
          <label className="flex cursor-pointer items-center justify-between text-[11px] font-semibold text-slate-700">
            <span>Tampilkan Nama Organisasi</span>
            <input
              type="checkbox"
              checked={Boolean(card.showOrg)}
              onChange={(e) => onUpdateCard({ showOrg: e.target.checked })}
              className="h-4 w-4 accent-electric-600"
            />
          </label>
          {card.showOrg && (
            <>
              <input
                type="text"
                value={card.orgName || ''}
                onChange={(e) => onUpdateCard({ orgName: e.target.value })}
                placeholder="Nama Perusahaan / Komunitas"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-electric-400 focus:outline-none"
              />
              <input
                type="text"
                value={card.orgTagline || ''}
                onChange={(e) => onUpdateCard({ orgTagline: e.target.value })}
                placeholder="Tagline / Alamat web (opsional)"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-electric-400 focus:outline-none"
              />
              {!card.logoUrl && (
                <div className="grid grid-cols-2 gap-1.5">
                  {['top', 'bottom'].map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => onUpdateCard({ orgPosition: pos })}
                      className={`rounded-lg py-1 text-[11px] font-semibold ${
                        (card.orgPosition || 'bottom') === pos
                          ? 'bg-navy-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {pos === 'top' ? 'Di Atas' : 'Di Bawah'}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Frame Style */}
      <section>
        <h3 className="mb-2 text-xs font-bold text-navy-900">Gaya Bingkai</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {FRAME_STYLES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onUpdateCard({ frameStyle: f.id })}
              className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                card.frameStyle === f.id
                  ? 'border-electric-500 bg-electric-50 text-electric-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Motifs / Ornaments */}
      <section>
        <h3 className="mb-2 text-xs font-bold text-navy-900">Ornamen & Motif</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {MOTIF_STYLES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onUpdateCard({ motif: m.id })}
              className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                card.motif === m.id
                  ? 'border-gold-500 bg-gold-100/50 text-navy-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SavedTabContent({
  savedDesigns = [],
  onLoadSaved,
  onDuplicateSaved,
  onDeleteSaved,
}) {
  if (savedDesigns.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
        <FolderHeart className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-2 text-xs font-bold text-navy-900">
          Belum ada desain tersimpan
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          Klik tombol <strong>Simpan</strong> di toolbar atas untuk menyimpan
          desain Anda di browser ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {savedDesigns.map((item) => (
        <article
          key={item.id}
          className="flex gap-2.5 rounded-xl border border-slate-200 bg-white p-2 shadow-xs transition hover:border-electric-300"
        >
          <button
            type="button"
            onClick={() => onLoadSaved(item)}
            className="w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100"
          >
            <CardThumbnail
              card={{ ...item, format: item.format || 'square' }}
              maxWidth={140}
            />
          </button>
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <h4 className="truncate text-xs font-bold text-navy-900">
                {item.name || item.title || 'Desain Kartu'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {FORMAT_MAP[item.format]?.label || 'Square'} •{' '}
                {formatIndonesianDate(item.updatedAt)}
              </p>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onLoadSaved(item)}
                className="flex-1 rounded-lg bg-navy-900 py-1 text-[10px] font-semibold text-white hover:bg-electric-600"
              >
                Buka
              </button>
              <button
                type="button"
                onClick={() => onDuplicateSaved(item)}
                className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:border-electric-300 hover:text-electric-600"
                title="Duplikasi"
              >
                <Copy className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteSaved(item.id)}
                className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:border-rose-200 hover:text-rose-600"
                title="Hapus"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function LeftPanel({
  activeTab,
  onTabChange,
  card,
  onSelectTemplate,
  keepText,
  onToggleKeepText,
  onUpdateCard,
  savedDesigns,
  onLoadSaved,
  onDuplicateSaved,
  onDeleteSaved,
  onToast,
}) {
  const tabs = [
    { id: 'templates', label: 'Template', icon: LayoutTemplate },
    { id: 'elements', label: 'Elemen', icon: Sparkles },
    { id: 'saved', label: `Simpan (${savedDesigns.length})`, icon: FolderHeart },
  ];

  return (
    <aside className="hidden h-full w-[280px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex xl:w-[304px]">
      <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/70 p-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold transition ${
                active
                  ? 'bg-white text-electric-700 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-navy-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="custom-scroll flex-1 overflow-y-auto p-3.5">
        {activeTab === 'templates' && (
          <TemplateTabContent
            card={card}
            onSelectTemplate={onSelectTemplate}
            keepText={keepText}
            onToggleKeepText={onToggleKeepText}
          />
        )}
        {activeTab === 'elements' && (
          <ElementsTabContent
            card={card}
            onUpdateCard={onUpdateCard}
            onToast={onToast}
          />
        )}
        {activeTab === 'saved' && (
          <SavedTabContent
            savedDesigns={savedDesigns}
            onLoadSaved={onLoadSaved}
            onDuplicateSaved={onDuplicateSaved}
            onDeleteSaved={onDeleteSaved}
          />
        )}
      </div>
    </aside>
  );
}
