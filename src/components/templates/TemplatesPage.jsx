import React, { useMemo, useState } from 'react';
import { Copy, Eye, Search, Sparkles, X } from 'lucide-react';
import { CardThumbnail } from '../card/CardThumbnail';
import { CARD_FORMATS, CATEGORIES, FORMAT_MAP } from '../../constants/cardConfig';
import { TEMPLATES } from '../../constants/templates';

export function TemplatesPage({
  initialCategory = 'semua',
  onUseTemplate,
  onDuplicateTemplate,
  onPreviewCard,
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [query, setQuery] = useState('');

  // Keep synced when navigated with a category from footer/landing
  React.useEffect(() => {
    setSelectedCategory(initialCategory || 'semua');
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((tpl) => {
      if (selectedCategory !== 'semua' && tpl.category !== selectedCategory) {
        return false;
      }
      if (selectedFormat !== 'all' && tpl.format !== selectedFormat) {
        return false;
      }
      if (q) {
        const hay = `${tpl.name} ${tpl.title} ${tpl.message} ${tpl.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, selectedFormat, query]);

  return (
    <main className="min-h-[80vh] bg-slate-50 pb-20">
      {/* Header banner */}
      <section className="bg-navy-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-400">
                <Sparkles className="h-3.5 w-3.5" />
                Katalog Template
              </span>
              <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                Pilih Desain Kartu Ucapan Anda
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                33 template eksklusif dalam 11 kategori. Semua warna, foto, font,
                dan ukuran dapat diubah bebas di editor.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari template (misal: Wisuda, Emas)..."
                className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-10 pr-9 text-sm text-white placeholder-slate-400 backdrop-blur-sm focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-300 hover:text-white"
                  aria-label="Hapus pencarian"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Category chips + Format filter */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="custom-scroll flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-electric-300 hover:text-electric-700'
                  }`}
                >
                  {cat.id === 'semua' ? 'Semua Kategori' : cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-slate-500">
                Format:
              </span>
              {[
                { id: 'all', label: 'Semua' },
                ...CARD_FORMATS.map((f) => ({ id: f.id, label: `${f.label} (${f.ratio})` })),
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setSelectedFormat(fmt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    selectedFormat === fmt.id
                      ? 'bg-electric-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
            <p className="text-xs font-medium text-slate-500">
              Menampilkan <strong className="text-navy-900">{filtered.length}</strong>{' '}
              template
            </p>
          </div>
        </div>

        {/* Templates Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-base font-bold text-navy-900">
              Template tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci pencarian atau pilih kategori lainnya.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('semua');
                setSelectedFormat('all');
                setQuery('');
              }}
              className="mt-4 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl) => {
              const cat = CATEGORIES.find((c) => c.id === tpl.category);
              const fmt = FORMAT_MAP[tpl.format] || FORMAT_MAP.square;
              return (
                <article
                  key={tpl.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-electric-200 hover:shadow-xl hover:shadow-navy-900/10"
                >
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-slate-100 to-slate-50 p-5">
                    <div
                      className={
                        tpl.format === 'landscape'
                          ? 'w-full max-w-[320px]'
                          : 'h-full max-h-[235px]'
                      }
                    >
                      <CardThumbnail
                        card={tpl}
                        maxWidth={360}
                        className="h-full w-full shadow-lg"
                      />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-navy-950/55 opacity-0 backdrop-blur-[2px] transition duration-200 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => onUseTemplate(tpl)}
                        className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-navy-900 shadow-lg hover:bg-gold-400"
                      >
                        Gunakan Template
                      </button>
                      <button
                        type="button"
                        onClick={() => onPreviewCard(tpl)}
                        className="rounded-xl bg-white/20 p-2 text-white hover:bg-white/30"
                        title="Lihat Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateTemplate(tpl)}
                        className="rounded-xl bg-white/20 p-2 text-white hover:bg-white/30"
                        title="Duplikasi Template"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-electric-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-electric-700">
                          {cat?.shortLabel}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {fmt.width}×{fmt.height}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-navy-900">
                        {tpl.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {tpl.title}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onUseTemplate(tpl)}
                        className="flex-1 rounded-xl bg-navy-900 py-2 text-xs font-semibold text-white transition hover:bg-electric-600"
                      >
                        Gunakan
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateTemplate(tpl)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-electric-300 hover:bg-electric-50 hover:text-electric-700"
                        title="Duplikasi sebagai desain baru"
                      >
                        Duplikasi
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
