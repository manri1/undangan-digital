import React from 'react';
import { Download, Share2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { CardCanvas } from '../card/CardCanvas';
import { FORMAT_MAP } from '../../constants/cardConfig';

export function PreviewModal({
  open,
  onClose,
  card,
  onDownload,
  onShare,
  onEdit,
  closeLabel = 'Kembali Edit',
}) {
  if (!card) return null;
  const fmt = FORMAT_MAP[card.format] || FORMAT_MAP.square;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Preview Kartu Ucapan"
      subtitle={`${fmt.label} • ${fmt.width} × ${fmt.height} px (Kualitas Penuh)`}
      maxWidth="max-w-3xl"
    >
      <div className="flex flex-col items-center gap-5">
        <div className="canvas-backdrop flex w-full items-center justify-center rounded-2xl p-4 sm:p-6">
          <div
            className={
              card.format === 'landscape'
                ? 'w-full max-w-[640px]'
                : card.format === 'story'
                  ? 'w-full max-w-[300px]'
                  : 'w-full max-w-[440px]'
            }
          >
            <CardCanvas card={card} scale={0.9} />
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {closeLabel}
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit();
              }}
              className="rounded-xl border border-gold-400/60 bg-gold-100/60 px-4 py-2.5 text-xs font-bold text-navy-900 hover:bg-gold-100"
            >
              Edit Kartu Ini
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onShare?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-electric-50 px-4 py-2.5 text-xs font-bold text-electric-700 ring-1 ring-electric-200 hover:bg-electric-100"
          >
            <Share2 className="h-4 w-4" />
            Bagikan
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onDownload?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-electric-600"
          >
            <Download className="h-4 w-4 text-gold-400" />
            Download HD
          </button>
        </div>
      </div>
    </Modal>
  );
}
