import React, { useState } from 'react';
import { Check, Download, FileImage, Loader2, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal';
import { FORMAT_MAP } from '../../constants/cardConfig';
import { downloadCardImage } from '../../utils/canvasRenderer';

export function DownloadModal({ open, onClose, card, onSuccess, onError }) {
  const [fileFormat, setFileFormat] = useState('png');
  const [quality, setQuality] = useState(95);
  const [busy, setBusy] = useState(false);

  if (!card) return null;
  const fmt = FORMAT_MAP[card.format] || FORMAT_MAP.square;

  const handleDownload = async () => {
    setBusy(true);
    try {
      await downloadCardImage(card, fileFormat, quality / 100);
      onSuccess?.(
        `Kartu berhasil diunduh (${fileFormat.toUpperCase()} ${fmt.width}×${fmt.height} px)`
      );
      onClose();
    } catch {
      onError?.('Gagal mengekspor gambar. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Download Kartu Resolusi Tinggi"
      subtitle="Diekspor langsung dari canvas native sehingga tajam dan tidak pecah."
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        {/* Resolution info */}
        <div className="flex items-center justify-between rounded-xl border border-gold-400/40 bg-gold-100/40 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-400">
              <FileImage className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-xs font-bold text-navy-900">
                Format {fmt.label} ({fmt.ratio})
              </p>
              <p className="text-[11px] text-slate-600">
                Resolusi asli: <strong>{fmt.width} × {fmt.height} px</strong>
              </p>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-gold-600" />
        </div>

        {/* File format selector */}
        <div>
          <p className="mb-2 text-xs font-bold text-navy-900">Pilih Format File</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                id: 'png',
                label: 'PNG',
                desc: 'Kualitas lossless, teks super tajam',
              },
              {
                id: 'jpg',
                label: 'JPG',
                desc: 'Ukuran lebih ringan, cocok untuk WA',
              },
            ].map((opt) => {
              const active = fileFormat === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFileFormat(opt.id)}
                  className={`relative rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-electric-500 bg-electric-50 ring-2 ring-electric-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {active && (
                    <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-electric-600 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <p className="text-sm font-extrabold text-navy-900">
                    {opt.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quality slider for JPG */}
        {fileFormat === 'jpg' && (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-navy-900">Kualitas JPG</span>
              <span className="font-bold text-electric-600">{quality}%</span>
            </div>
            <input
              type="range"
              min="70"
              max="100"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="editor-range w-full"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-electric-600 disabled:opacity-60"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memproses Gambar HD...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 text-gold-400" />
              Unduh Kartu ({fileFormat.toUpperCase()})
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
