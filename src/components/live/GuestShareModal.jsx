import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CloudUpload,
  Copy,
  Database,
  ExternalLink,
  Loader2,
  MessageCircle,
  Users,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { buildGuestWhatsAppUrl, buildLiveShareLink } from '../../utils/liveShare';
import { copyToClipboard } from '../../utils/share';
import { isSupabaseConfigured } from '../../lib/supabase';
import {
  buildShortInvitationUrl,
  publishInvitationToCloud,
  slugify,
} from '../../utils/cloudInvitations';

export function GuestShareModal({ open, onClose, site, onPublished, onToast }) {
  const [guestText, setGuestText] = useState(
    'Bapak Budi Santoso & Keluarga\nNadia Kusuma\nDimas Saputra'
  );
  const [copiedId, setCopiedId] = useState(null);
  const [slugInput, setSlugInput] = useState('');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (open && site) {
      setSlugInput(site.slug || slugify(site.headline || site.name, 'undangan'));
    }
  }, [open, site]);

  const guestNames = useMemo(
    () =>
      guestText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    [guestText]
  );

  const isCloudPublished = Boolean(isSupabaseConfigured && site?.slug);

  const baseInfo = useMemo(() => {
    if (!open || !site) return { url: '', hasCustomMedia: false };
    if (isCloudPublished) {
      return {
        url: buildShortInvitationUrl(site.slug, ''),
        hasCustomMedia: false,
      };
    }
    return buildLiveShareLink(site, '');
  }, [open, site, isCloudPublished]);

  if (!site) return null;

  const handlePublish = async () => {
    const cleanSlug = slugify(slugInput || site.headline || site.name, 'undangan');
    setSlugInput(cleanSlug);
    setPublishing(true);
    const res = await publishInvitationToCloud(site, cleanSlug);
    setPublishing(false);

    if (res.ok) {
      onPublished?.(res.site);
      onToast?.(
        `Berhasil dipublikasikan! Link pendek siap dibagikan: ?u=${res.slug}`,
        'success',
        4000
      );
    } else {
      onToast?.(res.error || 'Gagal mempublikasikan ke Supabase.', 'error', 4500);
    }
  };

  const handleCopy = async (url, id) => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedId(id);
      onToast?.('Tautan undangan berhasil disalin!', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const getGuestUrl = (guest) =>
    isCloudPublished
      ? buildShortInvitationUrl(site.slug, guest)
      : buildLiveShareLink(site, guest).url;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bagikan & Generator Link Nama Tamu"
      subtitle="Buat link pendek ala Indoinvite lengkap dengan nama tamu, foto online, dan RSVP tersinkron."
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {/* Supabase Status & Publish Box */}
        {isSupabaseConfigured ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-700" />
                <span className="text-xs font-bold text-emerald-900">
                  Supabase Terhubung — Mode Link Pendek Aktif
                </span>
              </div>
              {site.slug && (
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Online
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-emerald-200 bg-white">
                <span className="shrink-0 bg-emerald-100/60 px-2.5 py-2 text-[11px] font-semibold text-emerald-900">
                  ?u=
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  placeholder="raka-nadia"
                  className="min-w-0 flex-1 px-2.5 py-2 text-xs font-bold text-navy-900 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {publishing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <CloudUpload className="h-3.5 w-3.5" />
                    {site.slug ? 'Update Online' : 'Publikasikan'}
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-emerald-900/80">
              {site.slug
                ? 'Setiap perubahan teks/foto perlu klik "Update Online" agar link tamu menampilkan versi terbaru.'
                : 'Klik "Publikasikan" agar foto cover, galeri, musik, & RSVP tersimpan online dengan link super pendek.'}
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Supabase belum dikonfigurasi (Mode Offline)</p>
              <p className="mt-0.5">
                Saat ini link menggunakan format panjang <code>#live=...</code>.
                Untuk link pendek <code>?u=raka-nadia</code>, foto online, & RSVP
                tersinkron, isi <code>VITE_SUPABASE_URL</code> dan{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> di file{' '}
                <code>.env.local</code> (panduan lengkap ada di{' '}
                <code>README.md</code>).
              </p>
            </div>
          </div>
        )}

        {/* Quick General Link */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-1.5 text-xs font-bold text-navy-900">
            {isCloudPublished ? 'Link Pendek Umum' : 'Link Umum (Tanpa Nama Khusus)'}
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
              {copiedId === 'general' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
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
                const url = getGuestUrl(guest);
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
                        {isCloudPublished ? url : `Cover: “Kepada Yth. ${guest}”`}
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
