import React from 'react';
import {
  ArrowLeft,
  Copy,
  Download,
  Eye,
  Grid3X3,
  Redo2,
  RotateCcw,
  Save,
  Share2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FORMAT_MAP } from '../../constants/cardConfig';

export function EditorToolbar({
  card,
  onBack,
  onUpdateName,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomChange,
  showGuides,
  onToggleGuides,
  onSave,
  onDuplicate,
  onReset,
  onPreview,
  onDownload,
  onShare,
}) {
  const fmt = FORMAT_MAP[card.format] || FORMAT_MAP.square;

  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 shadow-xs sm:px-4">
      {/* Left: Back + Title + Undo/Redo */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
          title="Kembali ke Beranda"
          aria-label="Kembali ke Beranda"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="hidden min-w-0 sm:block">
          <input
            type="text"
            value={card.name || ''}
            onChange={(e) => onUpdateName(e.target.value)}
            placeholder="Nama Desain..."
            className="w-40 truncate rounded-lg border border-transparent bg-transparent px-2 py-0.5 text-sm font-bold text-navy-900 transition hover:border-slate-200 focus:border-electric-400 focus:bg-white focus:outline-none lg:w-52"
          />
          <p className="px-2 text-[10px] font-medium text-slate-400">
            {fmt.label} • {fmt.width}×{fmt.height} px
          </p>
        </div>

        <div className="mx-1 hidden h-6 w-px bg-slate-200 md:block" />

        {/* Undo / Redo */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-navy-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-navy-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center: Canvas controls (desktop) */}
      <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 xl:flex">
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.6, Number((zoom - 0.1).toFixed(2))))}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-navy-900"
          title="Perkecil"
          aria-label="Perkecil zoom"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(1)}
          className="min-w-[46px] rounded-lg px-1.5 py-1 text-center text-[11px] font-bold text-navy-900 hover:bg-white"
          title="Reset zoom ke 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(1.4, Number((zoom + 0.1).toFixed(2))))}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-navy-900"
          title="Perbesar"
          aria-label="Perbesar zoom"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-slate-200" />
        <button
          type="button"
          onClick={onToggleGuides}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
            showGuides
              ? 'bg-electric-600 text-white'
              : 'text-slate-600 hover:bg-white hover:text-navy-900'
          }`}
          title="Tampilkan garis bantu"
        >
          <Grid3X3 className="h-3.5 w-3.5" />
          Grid
        </button>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onDuplicate}
          className="hidden h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-electric-300 hover:bg-electric-50 hover:text-electric-700 lg:inline-flex"
          title="Duplikasi desain ini"
        >
          <Copy className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Duplikasi</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:w-auto sm:gap-1.5 sm:px-3"
          title="Reset ke tampilan awal template"
          aria-label="Reset desain"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden text-xs font-semibold xl:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-navy-900 transition hover:border-gold-400 hover:bg-gold-100/40 sm:px-3"
          title="Simpan ke Local Storage"
        >
          <Save className="h-3.5 w-3.5 text-gold-600" />
          <span className="hidden sm:inline">Simpan</span>
        </button>

        <button
          type="button"
          onClick={onPreview}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-navy-900 transition hover:bg-slate-100 sm:w-auto sm:gap-1.5 sm:px-3"
          title="Preview layar penuh"
          aria-label="Preview kartu"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden text-xs font-semibold md:inline">Preview</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-electric-50 text-electric-700 ring-1 ring-electric-200 transition hover:bg-electric-100 sm:w-auto sm:gap-1.5 sm:px-3"
          title="Bagikan kartu"
          aria-label="Bagikan kartu"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span className="hidden text-xs font-semibold md:inline">Share</span>
        </button>

        <button
          type="button"
          onClick={onDownload}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-navy-900 px-3 text-xs font-bold text-white shadow-sm transition hover:bg-electric-600 sm:px-3.5"
        >
          <Download className="h-3.5 w-3.5 text-gold-400" />
          <span>Download</span>
        </button>
      </div>
    </div>
  );
}
