import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Disc3,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  MessageSquareHeart,
  Send,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { FONT_OPTIONS } from '../../constants/cardConfig';
import { ambientAudio } from '../../utils/ambientAudio';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/liveShare';
import { addRsvpEntry, getRsvpEntries } from '../../utils/liveStorage';
import { isSupabaseConfigured } from '../../lib/supabase';
import { fetchCloudRsvp, submitCloudRsvp } from '../../utils/cloudInvitations';
import { copyToClipboard } from '../../utils/share';
import { formatIndonesianDate } from '../../utils/id';

function getFontFamily(fontId) {
  const f = FONT_OPTIONS.find((x) => x.id === fontId);
  return f ? f.css : '"Playfair Display", Georgia, serif';
}

function ParticleLayer({ type, color }) {
  const items = useMemo(() => {
    if (!type || type === 'none') return [];
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: `${(i * 7.3 + (i % 3) * 5) % 96}%`,
      delay: `${(i * 0.9) % 7}s`,
      duration: `${8 + (i % 5) * 2.2}s`,
      size: 6 + (i % 4) * 3,
    }));
  }, [type]);

  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            top: '-24px',
            animationDelay: p.delay,
            animationDuration: p.duration,
            width: `${p.size}px`,
            height: type === 'petals' ? `${p.size * 1.4}px` : `${p.size}px`,
            backgroundColor:
              type === 'snow' ? 'rgba(255,255,255,0.75)' : color,
            opacity: 0.65,
            borderRadius:
              type === 'petals'
                ? '70% 10% 70% 10%'
                : type === 'confetti'
                  ? '2px'
                  : '999px',
          }}
          className="animate-particle-fall absolute block"
        />
      ))}
    </div>
  );
}

function useCountdown(targetIso) {
  const [time, setTime] = useState({ days: 0, hours: 0, mins: 0, secs: 0, done: false });

  useEffect(() => {
    if (!targetIso) return undefined;
    const calc = () => {
      const target = new Date(targetIso).getTime();
      const diff = target - Date.now();
      if (Number.isNaN(target) || diff <= 0) {
        setTime({ days: 0, hours: 0, mins: 0, secs: 0, done: true });
        return;
      }
      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
        done: false,
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return time;
}

export function LiveSiteViewer({
  site,
  guestName = '',
  embedded = false,
  startOpened = false,
  onCloseFullscreen,
  onEditSite,
  onToast,
  onRsvpUpdate,
}) {
  const [opened, setOpened] = useState(startOpened);
  const [musicOn, setMusicOn] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(-1);

  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpStatus, setRsvpStatus] = useState('Hadir');
  const [rsvpMsg, setRsvpMsg] = useState('');
  const [wishes, setWishes] = useState(() =>
    getRsvpEntries(site.id || site.themeId, site.sampleWishes || [])
  );
  const scrollRef = useRef(null);

  const pal = site.palette || {
    bg: '#061024',
    surface: '#0B1B3B',
    cardBg: 'rgba(17, 39, 82, 0.72)',
    border: 'rgba(212, 175, 55, 0.28)',
    accent: '#D4AF37',
    secondary: '#3B82F6',
    text: '#F8FAFC',
    muted: '#CBD5E1',
    buttonBg: '#D4AF37',
    buttonText: '#061024',
    isDark: true,
  };

  const titleCss = getFontFamily(site.titleFont);
  const bodyCss = getFontFamily(site.bodyFont);
  const sections = site.sections || {};
  const countdown = useCountdown(site.eventDate);

  // Sync wishes from Supabase (when slug & configured) or Local Storage
  useEffect(() => {
    let active = true;
    const localWishes = getRsvpEntries(site.id || site.themeId, site.sampleWishes || []);
    setWishes(localWishes);

    if (isSupabaseConfigured && site.slug) {
      fetchCloudRsvp(site.slug).then((res) => {
        if (active && res.ok) {
          setWishes(res.entries);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [site.id, site.themeId, site.slug, site.sampleWishes]);

  useEffect(() => {
    if (guestName) setRsvpName(guestName);
  }, [guestName]);

  // Reset cover when embedded theme changes
  useEffect(() => {
    if (embedded && !startOpened) {
      setOpened(false);
    }
  }, [site.themeId, embedded, startOpened]);

  // Stop audio when unmounting viewer
  useEffect(() => () => ambientAudio.stop(), []);

  const handleOpenInvitation = () => {
    setOpened(true);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    const played = ambientAudio.play({
      preset: site.musicPreset || 'romantic',
      customAudioUrl: site.customAudioUrl || null,
    });
    if (played) setMusicOn(true);
  };

  const handleToggleMusic = () => {
    if (musicOn) {
      ambientAudio.stop();
      setMusicOn(false);
    } else {
      const ok = ambientAudio.play({
        preset: site.musicPreset || 'romantic',
        customAudioUrl: site.customAudioUrl || null,
      });
      setMusicOn(ok);
    }
  };

  const handleCopyAccount = async (num, idx) => {
    const ok = await copyToClipboard(num.replace(/\s+/g, ''));
    if (ok) {
      setCopiedIdx(idx);
      onToast?.(`Nomor rekening ${num} berhasil disalin!`, 'success');
      setTimeout(() => setCopiedIdx(-1), 2200);
    }
  };

  const handleSubmitRsvp = async (e) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpMsg.trim()) {
      onToast?.('Mohon isi nama dan ucapan/doa terlebih dahulu.', 'error');
      return;
    }
    const entry = {
      id: `rsvp_${Date.now()}`,
      name: rsvpName.trim(),
      status: rsvpStatus,
      message: rsvpMsg.trim(),
      createdAt: Date.now(),
    };

    if (isSupabaseConfigured && site.slug) {
      const cloudRes = await submitCloudRsvp(site.slug, entry);
      if (cloudRes.ok && cloudRes.entry) {
        const next = [cloudRes.entry, ...wishes];
        setWishes(next);
        onRsvpUpdate?.(next);
        setRsvpMsg('');
        onToast?.('Terima kasih! Ucapan & konfirmasi Anda tersimpan online.', 'success');
        return;
      }
    }

    const next = addRsvpEntry(site.id || site.themeId, entry, site.sampleWishes || []);
    setWishes(next);
    onRsvpUpdate?.(next);
    setRsvpMsg('');
    onToast?.('Terima kasih! Konfirmasi & ucapan Anda telah tersimpan.', 'success');
  };

  const attendCount = wishes.filter((w) => w.status === 'Hadir').length;
  const maybeCount = wishes.filter((w) => w.status === 'Masih Ragu').length;
  const absentCount = wishes.filter((w) => w.status === 'Tidak Hadir').length;

  const displayGuest = guestName?.trim() || 'Tamu Spesial';

  const containerStyle = {
    backgroundColor: pal.bg,
    color: pal.text,
    fontFamily: bodyCss,
  };

  const cardSurfaceStyle = {
    backgroundColor: pal.cardBg,
    borderColor: pal.border,
  };

  return (
    <div
      style={containerStyle}
      className={`relative overflow-hidden ${
        embedded ? 'h-full w-full' : 'min-h-screen w-full'
      }`}
    >
      {/* Ambient particles */}
      <ParticleLayer type={site.particleType} color={pal.accent} />

      {/* Top quick controls in fullscreen mode */}
      {!embedded && (onCloseFullscreen || onEditSite) && (
        <div className="fixed left-4 right-4 top-4 z-50 flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto flex gap-2">
            {onCloseFullscreen && (
              <button
                type="button"
                onClick={() => {
                  ambientAudio.stop();
                  onCloseFullscreen();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-navy-900"
              >
                <X className="h-3.5 w-3.5" />
                Tutup
              </button>
            )}
          </div>
          {onEditSite && (
            <button
              type="button"
              onClick={() => {
                ambientAudio.stop();
                onEditSite();
              }}
              className="pointer-events-auto rounded-full bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 shadow-lg hover:bg-gold-400"
            >
              Buat Versi Saya
            </button>
          )}
        </div>
      )}

      {/* Floating Audio Button (after opened) */}
      {opened && site.musicPreset !== 'none' && (
        <button
          type="button"
          onClick={handleToggleMusic}
          title={musicOn ? 'Matikan musik latar' : 'Putar musik latar'}
          aria-label="Kontrol musik latar"
          style={{
            backgroundColor: pal.surface,
            borderColor: pal.accent,
            color: pal.accent,
          }}
          className={`${
            embedded ? 'absolute bottom-4 right-4' : 'fixed bottom-5 right-5'
          } z-40 flex h-11 w-11 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition hover:scale-105`}
        >
          {musicOn ? (
            <Disc3 className="h-5 w-5 animate-spin-slow" />
          ) : (
            <VolumeX className="h-5 w-5 opacity-80" />
          )}
        </button>
      )}

      {/* Re-open Cover pill when embedded & opened */}
      {embedded && opened && (
        <button
          type="button"
          onClick={() => setOpened(false)}
          className="absolute right-3 top-3 z-30 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm hover:bg-black/70"
        >
          Lihat Cover
        </button>
      )}

      {/* ===================== COVER OVERLAY (CURTAIN) ===================== */}
      <div
        style={{
          background: `radial-gradient(circle at top, ${pal.surface}, ${pal.bg} 72%)`,
          transform: opened ? 'translateY(-102%)' : 'translateY(0%)',
          opacity: opened ? 0 : 1,
        }}
        className={`${
          embedded ? 'absolute inset-0' : 'fixed inset-0'
        } z-40 flex flex-col items-center justify-center overflow-hidden px-6 py-10 text-center transition-all duration-700 ease-in-out ${
          opened ? 'pointer-events-none' : ''
        }`}
      >
        <ParticleLayer type={site.particleType} color={pal.accent} />

        {/* Subtle ornate border */}
        <div
          style={{ borderColor: pal.border }}
          className="pointer-events-none absolute inset-4 rounded-3xl border"
        />
        <div
          style={{ borderColor: pal.border }}
          className="pointer-events-none absolute inset-6 rounded-2xl border opacity-60"
        />

        <div className="relative z-10 flex w-full max-w-md flex-col items-center">
          {/* Arch cover photo or monogram emblem */}
          {site.coverPhotoUrl ? (
            <div
              style={{ borderColor: pal.accent }}
              className="mb-5 h-36 w-28 overflow-hidden rounded-t-full rounded-b-2xl border-2 shadow-2xl"
            >
              <img
                src={site.coverPhotoUrl}
                alt={site.headline}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              style={{
                borderColor: pal.accent,
                color: pal.accent,
                backgroundColor: pal.cardBg,
              }}
              className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-lg"
            >
              <Sparkles className="h-7 w-7" />
            </div>
          )}

          <p
            style={{ color: pal.accent }}
            className="text-[11px] font-bold uppercase tracking-[0.28em]"
          >
            {site.eyebrow || 'KARTU UCAPAN DIGITAL'}
          </p>

          <h1
            style={{ fontFamily: titleCss, color: pal.text }}
            className={`mt-3 font-bold leading-tight ${
              site.titleFont === 'Great Vibes' ? 'text-5xl sm:text-6xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {site.headline}
          </h1>

          {site.subheadline && (
            <p style={{ color: pal.muted }} className="mt-2 text-xs sm:text-sm">
              {site.subheadline}
            </p>
          )}

          <div
            style={{ backgroundColor: pal.cardBg, borderColor: pal.border }}
            className="mt-7 w-full max-w-[270px] rounded-2xl border px-5 py-3.5 backdrop-blur-sm"
          >
            <p style={{ color: pal.muted }} className="text-[11px]">
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p style={{ color: pal.accent }} className="mt-1 text-base font-bold">
              {displayGuest}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenInvitation}
            style={{ backgroundColor: pal.buttonBg, color: pal.buttonText }}
            className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold shadow-xl transition hover:scale-105 active:scale-95"
          >
            <Send className="h-4 w-4" />
            {site.coverCta || 'Buka Undangan'}
          </button>
        </div>
      </div>

      {/* ===================== SCROLLABLE MICROSITE CONTENT ===================== */}
      <div
        ref={scrollRef}
        className={`custom-scroll relative z-10 ${
          embedded ? 'h-full overflow-y-auto' : 'min-h-screen'
        }`}
      >
        <div className={`mx-auto w-full ${embedded ? 'max-w-full' : 'max-w-2xl'} px-5 py-12 text-center space-y-12`}>
          {/* 1. HERO & GREETING */}
          <section className="pt-4">
            {site.coverPhotoUrl && (
              <div
                style={{ borderColor: pal.accent }}
                className="mx-auto mb-6 h-48 w-36 overflow-hidden rounded-t-full rounded-b-2xl border-2 shadow-xl"
              >
                <img
                  src={site.coverPhotoUrl}
                  alt={site.headline}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p
              style={{ color: pal.accent }}
              className="text-[11px] font-bold uppercase tracking-[0.26em]"
            >
              {site.eyebrow}
            </p>
            <h2
              style={{ fontFamily: titleCss, color: pal.text }}
              className={`mt-2 font-bold leading-tight ${
                site.titleFont === 'Great Vibes' ? 'text-5xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {site.headline}
            </h2>
            {site.subheadline && (
              <p style={{ color: pal.muted }} className="mt-2 text-sm">
                {site.subheadline}
              </p>
            )}

            <div
              style={{ backgroundColor: pal.accent }}
              className="mx-auto my-6 h-px w-20 opacity-70"
            />

            <p style={{ color: pal.text }} className="mx-auto max-w-lg text-sm leading-relaxed opacity-90">
              {site.message}
            </p>
          </section>

          {/* 2. QUOTE */}
          {sections.quote && site.quote && (
            <section
              style={cardSurfaceStyle}
              className="rounded-3xl border px-6 py-7 backdrop-blur-md shadow-sm"
            >
              <Sparkles style={{ color: pal.accent }} className="mx-auto mb-3 h-5 w-5" />
              <p className="font-display text-sm italic leading-relaxed sm:text-base">
                “{site.quote}”
              </p>
              {site.quoteAuthor && (
                <p style={{ color: pal.accent }} className="mt-3 text-xs font-bold uppercase tracking-wider">
                  — {site.quoteAuthor}
                </p>
              )}
            </section>
          )}

          {/* 3. COUNTDOWN TIMER + SAVE CALENDAR */}
          {sections.countdown && site.eventDate && (
            <section>
              <p
                style={{ color: pal.accent }}
                className="text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                Menuju Hari Bahagia
              </p>
              <div className="mt-4 grid grid-cols-4 gap-2.5">
                {[
                  { label: 'Hari', val: countdown.days },
                  { label: 'Jam', val: countdown.hours },
                  { label: 'Menit', val: countdown.mins },
                  { label: 'Detik', val: countdown.secs },
                ].map((box) => (
                  <div
                    key={box.label}
                    style={cardSurfaceStyle}
                    className="rounded-2xl border py-3.5 shadow-sm backdrop-blur-sm"
                  >
                    <p
                      style={{ color: pal.accent }}
                      className="text-2xl font-extrabold tabular-nums sm:text-3xl"
                    >
                      {String(box.val).padStart(2, '0')}
                    </p>
                    <p style={{ color: pal.muted }} className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide">
                      {box.label}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a
                  href={buildGoogleCalendarUrl(site)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: pal.buttonBg, color: pal.buttonText }}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-sm transition hover:opacity-90"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Google Calendar
                </a>
                <button
                  type="button"
                  onClick={() => {
                    downloadIcsFile(site);
                    onToast?.('File kalender (.ics) berhasil diunduh!', 'success');
                  }}
                  style={{ borderColor: pal.border, color: pal.text }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold hover:opacity-80"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Simpan .ICS
                </button>
              </div>
            </section>
          )}

          {/* 4. PROFILES / MEMPELAI / TOKOH */}
          {sections.profiles && Array.isArray(site.profiles) && site.profiles.length > 0 && (
            <section className="space-y-4">
              <p
                style={{ color: pal.accent }}
                className="text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                Yang Berbahagia
              </p>
              <div className={`grid gap-4 ${site.profiles.length > 1 && !embedded ? 'sm:grid-cols-2' : ''}`}>
                {site.profiles.map((prof, idx) => (
                  <div
                    key={idx}
                    style={cardSurfaceStyle}
                    className="rounded-3xl border px-5 py-6 shadow-sm backdrop-blur-md"
                  >
                    <div
                      style={{
                        borderColor: pal.accent,
                        color: pal.accent,
                        fontFamily: titleCss,
                      }}
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 text-3xl font-bold"
                    >
                      {prof.initials || (prof.name || 'A').charAt(0)}
                    </div>
                    <h3
                      style={{ fontFamily: titleCss, color: pal.text }}
                      className="mt-3 text-2xl font-bold"
                    >
                      {prof.name}
                    </h3>
                    {prof.role && (
                      <p style={{ color: pal.accent }} className="mt-1 text-xs font-semibold">
                        {prof.role}
                      </p>
                    )}
                    {prof.parents && (
                      <p style={{ color: pal.muted }} className="mt-1.5 text-xs leading-relaxed">
                        {prof.parents}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. EVENTS & GOOGLE MAPS */}
          {sections.events && Array.isArray(site.events) && site.events.length > 0 && (
            <section className="space-y-4">
              <p
                style={{ color: pal.accent }}
                className="text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                Detail Acara & Lokasi
              </p>
              <div className="space-y-3">
                {site.events.map((ev, idx) => (
                  <div
                    key={idx}
                    style={cardSurfaceStyle}
                    className="rounded-3xl border px-5 py-6 shadow-sm backdrop-blur-md"
                  >
                    <h3
                      style={{ fontFamily: titleCss, color: pal.accent }}
                      className="text-xl font-bold"
                    >
                      {ev.title}
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs">
                      <p className="inline-flex items-center gap-1.5 font-semibold">
                        <Calendar style={{ color: pal.accent }} className="h-3.5 w-3.5" />
                        {ev.date}
                      </p>
                      <br />
                      <p style={{ color: pal.muted }} className="inline-flex items-center gap-1.5">
                        <Clock style={{ color: pal.accent }} className="h-3.5 w-3.5" />
                        {ev.time}
                      </p>
                      <br />
                      <p style={{ color: pal.muted }} className="inline-flex items-center gap-1.5">
                        <MapPin style={{ color: pal.accent }} className="h-3.5 w-3.5" />
                        {ev.venue}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {site.venueAddress && (
                <p style={{ color: pal.muted }} className="text-xs">
                  {site.venueAddress}
                </p>
              )}
              {site.mapsUrl && (
                <a
                  href={site.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: pal.buttonBg, color: pal.buttonText }}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold shadow-md transition hover:scale-105"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Buka Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </section>
          )}

          {/* 6. STORY / TIMELINE */}
          {sections.story && Array.isArray(site.stories) && site.stories.length > 0 && (
            <section className="text-left">
              <p
                style={{ color: pal.accent }}
                className="mb-4 text-center text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                Kisah & Perjalanan
              </p>
              <div
                style={{ borderColor: pal.border }}
                className="relative ml-3 space-y-4 border-l-2 pl-5"
              >
                {site.stories.map((st, idx) => (
                  <div
                    key={idx}
                    style={cardSurfaceStyle}
                    className="relative rounded-2xl border p-4 backdrop-blur-sm"
                  >
                    <span
                      style={{ backgroundColor: pal.accent }}
                      className="absolute -left-[27px] top-5 h-3 w-3 rounded-full ring-4 ring-black/15"
                    />
                    <span style={{ color: pal.accent }} className="text-[11px] font-extrabold tracking-wider">
                      {st.year}
                    </span>
                    <h4 className="mt-0.5 text-sm font-bold">{st.title}</h4>
                    <p style={{ color: pal.muted }} className="mt-1 text-xs leading-relaxed">
                      {st.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. PHOTO GALLERY */}
          {sections.gallery && Array.isArray(site.gallery) && site.gallery.length > 0 && (
            <section>
              <p
                style={{ color: pal.accent }}
                className="mb-4 text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                Galeri Momen
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {site.gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImg(src)}
                    style={{ borderColor: pal.border }}
                    className="aspect-square overflow-hidden rounded-2xl border shadow-sm transition hover:scale-[1.02]"
                  >
                    <img
                      src={src}
                      alt={`Galeri ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 8. DIGITAL GIFT / AMPLOP DIGITAL */}
          {sections.gifts && Array.isArray(site.gifts) && site.gifts.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-col items-center">
                <Gift style={{ color: pal.accent }} className="mb-2 h-6 w-6" />
                <p
                  style={{ color: pal.accent }}
                  className="text-[11px] font-bold uppercase tracking-[0.22em]"
                >
                  Amplop Digital / Kado
                </p>
                <p style={{ color: pal.muted }} className="mt-1 max-w-sm text-xs">
                  Doa restu Anda merupakan karunia terindah. Jika berkenan
                  memberikan tanda kasih, dapat melalui rekening berikut:
                </p>
              </div>
              <div className="space-y-3">
                {site.gifts.map((g, idx) => (
                  <div
                    key={idx}
                    style={cardSurfaceStyle}
                    className="rounded-2xl border px-5 py-4 text-left shadow-sm backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p style={{ color: pal.accent }} className="text-xs font-extrabold uppercase tracking-wider">
                          {g.bank}
                        </p>
                        <p className="mt-1 font-mono text-base font-bold tracking-wider">
                          {g.number}
                        </p>
                        <p style={{ color: pal.muted }} className="mt-0.5 text-xs">
                          a.n. {g.holder}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAccount(g.number, idx)}
                        style={{ backgroundColor: pal.buttonBg, color: pal.buttonText }}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:opacity-90"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Salin
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 9. RSVP & BUKU TAMU */}
          {sections.rsvp && (
            <section className="space-y-4 text-left">
              <div className="text-center">
                <MessageSquareHeart style={{ color: pal.accent }} className="mx-auto mb-2 h-6 w-6" />
                <p
                  style={{ color: pal.accent }}
                  className="text-[11px] font-bold uppercase tracking-[0.22em]"
                >
                  RSVP & Ucapan Doa
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Hadir', count: attendCount, color: '#10B981' },
                    { label: 'Ragu', count: maybeCount, color: '#F59E0B' },
                    { label: 'Tidak Hadir', count: absentCount, color: '#F43F5E' },
                  ].map((st) => (
                    <div
                      key={st.label}
                      style={cardSurfaceStyle}
                      className="rounded-xl border py-2 text-center"
                    >
                      <p style={{ color: st.color }} className="text-lg font-extrabold">
                        {st.count}
                      </p>
                      <p style={{ color: pal.muted }} className="text-[10px] font-semibold">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSubmitRsvp}
                style={cardSurfaceStyle}
                className="space-y-3 rounded-3xl border p-4 shadow-sm backdrop-blur-md"
              >
                <input
                  type="text"
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Nama Anda"
                  style={{
                    borderColor: pal.border,
                    backgroundColor: pal.isDark ? 'rgba(0,0,0,0.22)' : '#FFFFFF',
                    color: pal.text,
                  }}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs focus:outline-none"
                />
                <select
                  value={rsvpStatus}
                  onChange={(e) => setRsvpStatus(e.target.value)}
                  style={{
                    borderColor: pal.border,
                    backgroundColor: pal.isDark ? '#0B1B3B' : '#FFFFFF',
                    color: pal.text,
                  }}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                >
                  <option value="Hadir">Akan Hadir</option>
                  <option value="Masih Ragu">Masih Ragu</option>
                  <option value="Tidak Hadir">Tidak Dapat Hadir</option>
                  <option value="Doa">Kirim Doa Saja</option>
                </select>
                <textarea
                  rows={3}
                  value={rsvpMsg}
                  onChange={(e) => setRsvpMsg(e.target.value)}
                  placeholder="Tulis ucapan selamat & doa terbaik..."
                  style={{
                    borderColor: pal.border,
                    backgroundColor: pal.isDark ? 'rgba(0,0,0,0.22)' : '#FFFFFF',
                    color: pal.text,
                  }}
                  className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: pal.buttonBg, color: pal.buttonText }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold shadow-sm transition hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                  Kirim Ucapan & Konfirmasi
                </button>
              </form>

              {/* Wishes Wall */}
              <div className="space-y-2.5">
                {wishes.map((w) => (
                  <div
                    key={w.id}
                    style={cardSurfaceStyle}
                    className="rounded-2xl border p-3.5 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{w.name}</span>
                      <span
                        style={{ color: pal.accent, borderColor: pal.border }}
                        className="rounded-full border px-2 py-0.5 text-[9px] font-bold"
                      >
                        {w.status}
                      </span>
                    </div>
                    <p style={{ color: pal.muted }} className="mt-1.5 text-xs leading-relaxed">
                      {w.message}
                    </p>
                    {w.createdAt && (
                      <p style={{ color: pal.muted }} className="mt-1 text-[10px] opacity-60">
                        {formatIndonesianDate(w.createdAt)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 10. CLOSING */}
          <footer className="pb-10 pt-4 text-center">
            <div
              style={{ backgroundColor: pal.accent }}
              className="mx-auto mb-5 h-px w-16 opacity-60"
            />
            <p style={{ color: pal.muted }} className="text-xs">
              Salam hangat & terima kasih,
            </p>
            <p
              style={{ fontFamily: titleCss, color: pal.accent }}
              className="mt-1 text-2xl font-bold"
            >
              {site.senderName}
            </p>
            <p style={{ color: pal.muted }} className="mt-6 flex items-center justify-center gap-1 text-[10px] opacity-60">
              Dibuat dengan <Heart className="h-3 w-3 fill-current" /> menggunakan DIGITAL GREETING CARD
            </p>
          </footer>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Tutup foto"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImg}
            alt="Galeri diperbesar"
            className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
