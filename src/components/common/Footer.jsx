import React from 'react';
import { Heart, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { Logo } from './Logo';

export function Footer({ onNavigate, onSelectCategory }) {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo light onClick={() => onNavigate('home')} />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              Platform pembuatan kartu ucapan digital modern, elegan, dan
              interaktif. Dirancang untuk membantu Anda menyampaikan rasa syukur,
              kebahagiaan, apresiasi, dan doa dalam tampilan berkelas.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1.5 text-xs font-medium text-gold-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Desain tersimpan privat di browser Anda (Local Storage)
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { id: 'home', label: 'Beranda' },
                { id: 'templates', label: 'Katalog Template' },
                { id: 'editor', label: 'Buat Kartu Baru' },
                { id: 'about', label: 'Tentang Kami' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
              Kategori Populer
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { id: 'tahun-baru', label: 'Tahun Baru' },
                { id: 'ulang-tahun', label: 'Ulang Tahun' },
                { id: 'idulfitri', label: 'Idulfitri' },
                { id: 'natal', label: 'Natal' },
                { id: 'pernikahan', label: 'Pernikahan' },
                { id: 'wisuda', label: 'Wisuda' },
                { id: 'hari-guru', label: 'Hari Guru' },
                { id: 'apresiasi', label: 'Apresiasi' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-electric-400/50 hover:bg-electric-500/20 hover:text-white"
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
              <Mail className="h-3.5 w-3.5 text-electric-400" />
              Export HD hingga 1920 × 1080 px (PNG & JPG)
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p className="flex items-center gap-1.5">
            © {new Date().getFullYear()} DIGITAL GREETING CARD. Dibuat dengan
            <Heart className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
            untuk setiap momen berharga.
          </p>
          <p className="flex items-center gap-1 text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-electric-400" />
            11 Kategori • 33 Template • 4 Format HD
          </p>
        </div>
      </div>
    </footer>
  );
}
