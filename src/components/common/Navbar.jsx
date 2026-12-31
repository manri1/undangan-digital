import React, { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda' },
  { id: 'templates', label: 'Template' },
  { id: 'live-editor', label: 'Buat Undangan Web' },
  { id: 'editor', label: 'Kartu PNG/JPG' },
  { id: 'about', label: 'Tentang Kami' },
];

export function Navbar({ activeView, onNavigate, savedCount = 0 }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo onClick={() => handleNav('home')} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-electric-50 text-electric-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0.5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-gold-500" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {savedCount > 0 && (
            <button
              type="button"
              onClick={() => handleNav('live-editor')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-electric-300 hover:bg-electric-50"
            >
              Tersimpan ({savedCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('live-editor')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-electric-600"
          >
            <Sparkles className="h-4 w-4 text-gold-400" />
            Buat Sekarang
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy-900 transition hover:bg-slate-100 lg:hidden"
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-electric-50 text-electric-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('live-editor')}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4 text-gold-400" />
              Buat Undangan / Kartu Web
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
