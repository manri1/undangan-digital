import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import {
  buildShareLink,
  buildWhatsAppUrl,
  copyToClipboard,
} from '../../utils/share';

export function ShareModal({ open, onClose, card, onToast, onDownload }) {
  const [copied, setCopied] = useState(false);

  const shareInfo = useMemo(() => {
    if (!card || !open) return { url: '', hasCustomMedia: false, ok: false };
    return buildShareLink(card);
  }, [card, open]);

  if (!card) return null;

  const waUrl = buildWhatsAppUrl(card, shareInfo.url);

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareInfo.url);
    if (ok) {
      setCopied(true);
      onToast?.('Tautan kartu berhasil disalin!', 'success');
      setTimeout(() => setCopied(false), 2500);
    } else {
      onToast?.('Gagal menyalin tautan secara otomatis.', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: card.title,
        text: `${card.title}\n\n${card.message}`,
        url: shareInfo.url,
      });
    } catch {
      // User cancelled
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bagikan Kartu Ucapan"
      subtitle="Kirim ke WhatsApp atau salin tautan kartu agar bisa dibuka penerima."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {shareInfo.hasCustomMedia && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Foto/logo yang diunggah tersimpan lokal di browser Anda dan tidak
              ikut disematkan dalam link. Untuk mengirim lengkap beserta foto,
              unduh gambar PNG/JPG lalu lampirkan di WhatsApp.
            </span>
          </div>
        )}

        {/* WhatsApp CTA */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <MessageCircle className="h-4.5 w-4.5" />
          Bagikan melalui WhatsApp
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </a>

        {/* Copy link box */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-navy-900">
            Link Kartu Digital
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareInfo.url}
              onFocus={(e) => e.target.select()}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 focus:border-electric-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-navy-900 text-white hover:bg-electric-600'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Link
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDownload?.();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-gold-600" />
            Unduh Gambar HD
          </button>

          {typeof navigator !== 'undefined' && navigator.share ? (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-electric-200 bg-electric-50 px-3 py-2.5 text-xs font-semibold text-electric-700 hover:bg-electric-100"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan Lainnya
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-electric-200 bg-electric-50 px-3 py-2.5 text-xs font-semibold text-electric-700 hover:bg-electric-100"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin Lagi
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
