import React from 'react';

export function Logo({ light = false, compact = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 text-left focus:outline-none"
      aria-label="Digital Greeting Card Beranda"
    >
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-900 shadow-sm ring-1 ring-gold-500/40 transition-transform duration-300 group-hover:scale-105">
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none">
          <rect
            x="5"
            y="10"
            width="30"
            height="20"
            rx="4"
            stroke="#D4AF37"
            strokeWidth="2.2"
          />
          <path
            d="M6.5 11.5 L20 22.5 L33.5 11.5"
            stroke="#3B82F6"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32.5" cy="10.5" r="2.8" fill="#E5C358" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span
            className={`block text-[13px] font-extrabold tracking-[0.06em] sm:text-sm ${
              light ? 'text-white' : 'text-navy-900'
            }`}
          >
            DIGITAL <span className="text-gold-500">GREETING</span>
          </span>
          <span
            className={`mt-0.5 block text-[10px] font-semibold tracking-[0.22em] ${
              light ? 'text-electric-300/90 text-blue-200' : 'text-electric-600'
            }`}
          >
            CARD
          </span>
        </div>
      )}
    </button>
  );
}
