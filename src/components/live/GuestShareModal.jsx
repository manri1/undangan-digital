import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Users,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { buildGuestWhatsAppUrl, buildLiveShareLink } from '../../utils/liveShare';
import { copyToClipboard } from '../../utils/share';

export function GuestShareModal({ open, onClose, site, onToast }) {
  const [guestText, setGuestText] = useState(
    'Bapak Budi Santoso & Keluarga\nNadia Kusuma\nDimas Saputra'
  );
  const [copiedId, setCopiedId] = useState(null);

  const guestNames = useMemo(
    () =>
      guestText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    [guestText]
  );

  const baseInfo = useMemo(() => {
    if (!open || !site) return { url: '', hasCustomMedia: false };
    return buildLiveShareLink(site, '');
  }, [open, site]);

  if (!site) return null;

  const handleCopy = async (url, id) => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedId(id);
      onToast?.('Tautan undangan berhasil disalin!', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bagikan & Generator Link Nama Tamu"
      subtitle="Buat link personal otomatis ala Indoinvite lengkap dengan nama tamu di halaman cover."
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {baseInfo.hasCustomMedia && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Foto/audio upload disimpan lokal di browser Anda sehingga tidak
              disematkan di dalam link. Semua teks, jadwal, amplop digital,
              tema, dan musik bawaan tetap tampil penuh di link yang dibuka
              tamu.
            </span>
          </div>
        )}

        {/* Quick General Link */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-1.5 text-xs font-bold text-navy-900">
            Link Umum (Tanpa Nama Khusus)
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={baseInfo.url}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleCopy(baseInfo.url, 'general')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-electric-600"
            >
              {copiedId === 'general' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedId === 'general' ? 'Tersalin' : 'Salin'}
            </button>
          </div>
        </div>

        {/* Bulk Guest Generator */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy-900">
            <Users className="h-3.5 w-3.5 text-electric-600" />
            Daftar Nama Tamu (1 nama per baris)
          </label>
          <textarea
            rows={4}
            value={guestText}
            onChange={(e) => setGuestText(e.target.value)}
            placeholder={'Contoh:\nBapak Budi & Keluarga\nSiti Rahma\nRekan Tim Produk'}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-navy-900 focus:border-electric-400 focus:outline-none"
          />
        </div>

        {/* Generated List */}
        {guestNames.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {guestNames.length} Link Personal Siap Kirim
            </p>
            <div className="custom-scroll max-h-60 space-y-2 overflow-y-auto pr-1">
              {guestNames.map((guest, idx) => {
                const { url } = buildLiveShareLink(site, guest);
                const waUrl = buildGuestWhatsAppUrl(site, guest, url);
                const id = `g_${idx}`;
                return (
                  <div
                    key={id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-navy-900">
                        {guest}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        Cover menampilkan: “Kepada Yth. {guest}”
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(url, id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                      >
                        {copiedId === id ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Link
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3 w-3" />
                        Kirim WA
                        <ExternalLink className="h-2.5 w-2.5 opacity-80" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
