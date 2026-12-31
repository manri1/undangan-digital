import React, { useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Type,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  BACKGROUND_GRADIENTS,
  BACKGROUND_PATTERNS,
  CARD_FORMATS,
  COLOR_PALETTES,
  FONT_OPTIONS,
  SOLID_COLORS,
} from '../../constants/cardConfig';

function readBgImage(file, onDone) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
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
      onDone(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => onDone(ev.target.result);
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

export function TextTabContent({ card, onUpdateCard }) {
  return (
    <div className="space-y-3.5">
      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Label Atas (Eyebrow)
        </label>
        <input
          type="text"
          value={card.eyebrow || ''}
          onChange={(e) => onUpdateCard({ eyebrow: e.target.value })}
          placeholder="Contoh: EDISI SPESIAL 2027"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Judul Ucapan
        </label>
        <input
          type="text"
          value={card.title || ''}
          onChange={(e) => onUpdateCard({ title: e.target.value })}
          placeholder="Tulis judul utama..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Kepada / Penerima <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          type="text"
          value={card.recipient || ''}
          onChange={(e) => onUpdateCard({ recipient: e.target.value })}
          placeholder="Contoh: Bapak Budi / Sahabat Terbaik"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Pesan / Kalimat Ucapan
        </label>
        <textarea
          rows={5}
          value={card.message || ''}
          onChange={(e) => onUpdateCard({ message: e.target.value })}
          placeholder="Tulis kalimat ucapan yang personal dan menyentuh..."
          className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Nama Pengirim
        </label>
        <input
          type="text"
          value={card.sender || ''}
          onChange={(e) => onUpdateCard({ sender: e.target.value })}
          placeholder="Contoh: Keluarga Besar Pratama"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-bold text-navy-900">
          Keterangan / Jabatan <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          type="text"
          value={card.senderRole || ''}
          onChange={(e) => onUpdateCard({ senderRole: e.target.value })}
          placeholder="Contoh: Jakarta, Desember 2026"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-electric-400 focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
        <span>Garis Pemisah Dekoratif</span>
        <input
          type="checkbox"
          checked={card.showDivider !== false}
          onChange={(e) => onUpdateCard({ showDivider: e.target.checked })}
          className="h-4 w-4 accent-electric-600"
        />
      </label>
    </div>
  );
}

export function StyleTabContent({ card, onUpdateCard }) {
  return (
    <div className="space-y-4">
      {/* Title font & size */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Font Judul
          </label>
          <select
            value={card.titleFont || 'Playfair Display'}
            onChange={(e) => onUpdateCard({ titleFont: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-navy-900 focus:border-electric-400 focus:outline-none"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} — {f.style}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-medium text-slate-600">Ukuran Judul</span>
            <span className="font-bold text-electric-600">{card.titleSize || 64} px</span>
          </div>
          <input
            type="range"
            min="34"
            max="120"
            value={card.titleSize || 64}
            onChange={(e) => onUpdateCard({ titleSize: Number(e.target.value) })}
            className="editor-range w-full"
          />
        </div>
      </div>

      {/* Body font & size */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-navy-900">
            Font Pesan & Pengirim
          </label>
          <select
            value={card.bodyFont || 'Plus Jakarta Sans'}
            onChange={(e) => onUpdateCard({ bodyFont: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-navy-900 focus:border-electric-400 focus:outline-none"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} — {f.style}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-medium text-slate-600">Ukuran Pesan</span>
            <span className="font-bold text-electric-600">{card.messageSize || 28} px</span>
          </div>
          <input
            type="range"
            min="18"
            max="46"
            value={card.messageSize || 28}
            onChange={(e) => onUpdateCard({ messageSize: Number(e.target.value) })}
            className="editor-range w-full"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-medium text-slate-600">Ukuran Pengirim</span>
            <span className="font-bold text-electric-600">{card.senderSize || 24} px</span>
          </div>
          <input
            type="range"
            min="16"
            max="40"
            value={card.senderSize || 24}
            onChange={(e) => onUpdateCard({ senderSize: Number(e.target.value) })}
            className="editor-range w-full"
          />
        </div>
      </div>

      {/* Alignment */}
      <div>
        <span className="mb-1.5 block text-[11px] font-bold text-navy-900">
          Perataan Teks
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'left', label: 'Kiri', icon: AlignLeft },
            { id: 'center', label: 'Tengah', icon: AlignCenter },
            { id: 'right', label: 'Kanan', icon: AlignRight },
          ].map((a) => {
            const Icon = a.icon;
            const active = (card.textAlign || 'center') === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdateCard({ textAlign: a.id })}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-semibold transition ${
                  active
                    ? 'border-electric-500 bg-electric-50 text-electric-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Position */}
      <div>
        <span className="mb-1.5 block text-[11px] font-bold text-navy-900">
          Posisi Vertikal Tulisan
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'top', label: 'Atas' },
            { id: 'center', label: 'Tengah' },
            { id: 'bottom', label: 'Bawah' },
          ].map((p) => {
            const active = (card.textPosition || 'center') === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onUpdateCard({ textPosition: p.id, textOffsetY: 0 })}
                className={`rounded-xl border py-2 text-[11px] font-semibold transition ${
                  active
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fine Position Sliders */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-navy-900">
            Geser Halus (atau seret di canvas)
          </span>
          <button
            type="button"
            onClick={() => onUpdateCard({ textOffsetX: 0, textOffsetY: 0 })}
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-electric-600 hover:underline"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Pusatkan
          </button>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="text-slate-600">Horizontal (X)</span>
            <span className="font-bold text-navy-900">{card.textOffsetX || 0}%</span>
          </div>
          <input
            type="range"
            min="-30"
            max="30"
            step="0.5"
            value={card.textOffsetX || 0}
            onChange={(e) => onUpdateCard({ textOffsetX: Number(e.target.value) })}
            className="editor-range w-full"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="text-slate-600">Vertikal (Y)</span>
            <span className="font-bold text-navy-900">{card.textOffsetY || 0}%</span>
          </div>
          <input
            type="range"
            min="-35"
            max="35"
            step="0.5"
            value={card.textOffsetY || 0}
            onChange={(e) => onUpdateCard({ textOffsetY: Number(e.target.value) })}
            className="editor-range w-full"
          />
        </div>
      </div>
    </div>
  );
}

function ColorPickerRow({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
      <span className="text-xs font-semibold text-navy-900">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase text-slate-500">
          {value}
        </span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-7 cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-transparent p-0"
        />
      </div>
    </label>
  );
}

export function ColorTabContent({ card, onUpdateCard }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 text-[11px] font-bold text-navy-900">
          Kombinasi Warna Pilihan
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {COLOR_PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                onUpdateCard({
                  bgType: p.bgType,
                  bgColor: p.bgColor,
                  bgGradient: p.bgGradient,
                  accentColor: p.accentColor,
                  secondaryAccent: p.secondaryAccent,
                  titleColor: p.titleColor,
                  textColor: p.textColor,
                })
              }
              className="group rounded-xl border border-slate-200 bg-white p-2 text-left transition hover:border-electric-400 hover:shadow-xs"
            >
              <div className="flex h-6 overflow-hidden rounded-md ring-1 ring-slate-200">
                <span className="flex-1" style={{ backgroundColor: p.bgGradient[0] }} />
                <span className="flex-1" style={{ backgroundColor: p.bgGradient[1] }} />
                <span className="flex-1" style={{ backgroundColor: p.accentColor }} />
                <span className="flex-1" style={{ backgroundColor: p.titleColor }} />
              </div>
              <p className="mt-1.5 truncate text-[10px] font-bold text-navy-900">
                {p.name}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-100 pt-3">
        <h3 className="text-[11px] font-bold text-navy-900">
          Sesuaikan Warna Manual
        </h3>
        <ColorPickerRow
          label="Warna Judul"
          value={card.titleColor || '#F8E39A'}
          onChange={(v) => onUpdateCard({ titleColor: v })}
        />
        <ColorPickerRow
          label="Warna Pesan"
          value={card.textColor || '#F1F5F9'}
          onChange={(v) => onUpdateCard({ textColor: v })}
        />
        <ColorPickerRow
          label="Aksen Utama (Bingkai)"
          value={card.accentColor || '#D4AF37'}
          onChange={(v) => onUpdateCard({ accentColor: v })}
        />
        <ColorPickerRow
          label="Aksen Sekunder"
          value={card.secondaryAccent || '#3B82F6'}
          onChange={(v) => onUpdateCard({ secondaryAccent: v })}
        />
      </div>
    </div>
  );
}

export function BackgroundTabContent({ card, onUpdateCard, onToast }) {
  const bgInputRef = useRef(null);

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readBgImage(file, (dataUrl) => {
      onUpdateCard({ backgroundImageUrl: dataUrl, bgType: 'image' });
      onToast?.('Background gambar berhasil dipasang!', 'success');
    });
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Format Size */}
      <div>
        <h3 className="mb-2 text-[11px] font-bold text-navy-900">
          Format Ukuran Kartu
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {CARD_FORMATS.map((fmt) => {
            const active = card.format === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onUpdateCard({ format: fmt.id })}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-electric-500 bg-electric-50 ring-1 ring-electric-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-[11px] font-bold text-navy-900">
                  {fmt.label} ({fmt.ratio})
                </p>
                <p className="text-[10px] text-slate-500">
                  {fmt.width}×{fmt.height} px
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* BG Type */}
      <div>
        <h3 className="mb-2 text-[11px] font-bold text-navy-900">
          Jenis Background
        </h3>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
          {[
            { id: 'gradient', label: 'Gradien' },
            { id: 'solid', label: 'Solid' },
            { id: 'image', label: 'Foto' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onUpdateCard({ bgType: t.id })}
              className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                (card.bgType || 'gradient') === t.id
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'text-slate-500 hover:text-navy-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gradient presets */}
      {(card.bgType || 'gradient') === 'gradient' && (
        <div className="grid grid-cols-3 gap-2">
          {BACKGROUND_GRADIENTS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() =>
                onUpdateCard({
                  bgType: 'gradient',
                  bgGradient: g.colors,
                  bgColor: g.colors[1],
                })
              }
              className="group overflow-hidden rounded-xl border border-slate-200 transition hover:scale-[1.03] hover:border-electric-400"
              title={g.name}
            >
              <div
                className="h-11 w-full"
                style={{
                  background: `linear-gradient(135deg, ${g.colors.join(', ')})`,
                }}
              />
              <span className="block truncate bg-white px-1 py-1 text-[9px] font-semibold text-slate-600">
                {g.name}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Solid colors */}
      {card.bgType === 'solid' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-4 gap-2">
            {SOLID_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => onUpdateCard({ bgType: 'solid', bgColor: hex })}
                style={{ backgroundColor: hex }}
                className={`h-9 rounded-xl border transition hover:scale-105 ${
                  card.bgColor === hex
                    ? 'border-electric-500 ring-2 ring-electric-500/40'
                    : 'border-slate-200'
                }`}
                aria-label={`Warna ${hex}`}
              />
            ))}
          </div>
          <ColorPickerRow
            label="Pilih Warna Solid"
            value={card.bgColor || '#0B1B3B'}
            onChange={(v) => onUpdateCard({ bgType: 'solid', bgColor: v })}
          />
        </div>
      )}

      {/* Image Background */}
      {card.bgType === 'image' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <input
            ref={bgInputRef}
            type="file"
            accept="image/*"
            onChange={handleBgUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-electric-300 bg-white py-3 text-xs font-semibold text-electric-700 hover:bg-electric-50"
          >
            <Upload className="h-4 w-4" />
            {card.backgroundImageUrl
              ? 'Ganti Gambar Latar'
              : 'Upload Gambar Background'}
          </button>

          {card.backgroundImageUrl && (
            <>
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="font-medium text-slate-600">
                    Gelapkan Latar (Kontras Teks)
                  </span>
                  <span className="font-bold text-navy-900">
                    {Math.round((card.overlayOpacity ?? 0.45) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="85"
                  value={Math.round((card.overlayOpacity ?? 0.45) * 100)}
                  onChange={(e) =>
                    onUpdateCard({ overlayOpacity: Number(e.target.value) / 100 })
                  }
                  className="editor-range w-full"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateCard({ backgroundImageUrl: null, bgType: 'gradient' })
                }
                className="w-full rounded-lg border border-rose-200 bg-rose-50 py-1.5 text-[11px] font-semibold text-rose-600"
              >
                Hapus Gambar Background
              </button>
            </>
          )}
        </div>
      )}

      {/* Pattern */}
      <div className="border-t border-slate-100 pt-3">
        <h3 className="mb-2 text-[11px] font-bold text-navy-900">
          Pola & Tekstur Latar
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {BACKGROUND_PATTERNS.map((pat) => (
            <button
              key={pat.id}
              type="button"
              onClick={() => onUpdateCard({ bgPattern: pat.id })}
              className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                (card.bgPattern || 'dots') === pat.id
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {pat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RightPanel({
  activeTab,
  onTabChange,
  card,
  onUpdateCard,
  onToast,
}) {
  const tabs = [
    { id: 'text', label: 'Teks', icon: Type },
    { id: 'style', label: 'Font', icon: Wand2 },
    { id: 'color', label: 'Warna', icon: Palette },
    { id: 'bg', label: 'Latar', icon: ImageIcon },
  ];

  return (
    <aside className="hidden h-full w-[290px] shrink-0 flex-col border-l border-slate-200 bg-white lg:flex xl:w-[316px]">
      <div className="grid grid-cols-4 border-b border-slate-100 bg-slate-50/70 p-1.5">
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
        {activeTab === 'text' && (
          <TextTabContent card={card} onUpdateCard={onUpdateCard} />
        )}
        {activeTab === 'style' && (
          <StyleTabContent card={card} onUpdateCard={onUpdateCard} />
        )}
        {activeTab === 'color' && (
          <ColorTabContent card={card} onUpdateCard={onUpdateCard} />
        )}
        {activeTab === 'bg' && (
          <BackgroundTabContent
            card={card}
            onUpdateCard={onUpdateCard}
            onToast={onToast}
          />
        )}
      </div>
    </aside>
  );
}
