// Shareable URL hash encoder/decoder for live interactive greeting microsites

function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildLiveShareLink(site, guestName = '') {
  const hasCustomMedia = Boolean(
    site.coverPhotoUrl ||
      site.customAudioUrl ||
      (Array.isArray(site.gallery) && site.gallery.some((g) => g.startsWith('data:')))
  );

  const payload = {
    themeId: site.themeId,
    category: site.category,
    name: site.name,
    eyebrow: site.eyebrow,
    headline: site.headline,
    subheadline: site.subheadline,
    quote: site.quote,
    quoteAuthor: site.quoteAuthor,
    message: site.message,
    senderName: site.senderName,
    orgName: site.orgName,
    eventDate: site.eventDate,
    eventTimeLabel: site.eventTimeLabel,
    venueName: site.venueName,
    venueAddress: site.venueAddress,
    mapsUrl: site.mapsUrl,
    profiles: site.profiles,
    events: site.events,
    stories: site.stories,
    gifts: site.gifts,
    sections: site.sections,
    palette: site.palette,
    titleFont: site.titleFont,
    bodyFont: site.bodyFont,
    particleType: site.particleType,
    musicPreset: site.musicPreset,
    coverCta: site.coverCta,
  };

  try {
    const encoded = utf8ToBase64Url(JSON.stringify(payload));
    const toParam = guestName.trim()
      ? `&to=${encodeURIComponent(guestName.trim())}`
      : '';
    const url = `${window.location.origin}${window.location.pathname}#live=${encoded}${toParam}`;
    return { url, hasCustomMedia, ok: true };
  } catch {
    return {
      url: `${window.location.origin}${window.location.pathname}`,
      hasCustomMedia,
      ok: false,
    };
  }
}

export function parseLiveFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#live=')) return null;
  try {
    const raw = hash.slice('#live='.length);
    const [encoded, ...rest] = raw.split('&');
    const json = base64UrlToUtf8(encoded);
    const data = JSON.parse(json);

    let guestName = '';
    for (const part of rest) {
      if (part.startsWith('to=')) {
        guestName = decodeURIComponent(part.slice(3).replace(/\+/g, ' '));
      }
    }
    return { data, guestName };
  } catch {
    return null;
  }
}

export function buildGuestWhatsAppUrl(site, guestName, shareUrl) {
  const greetingName = guestName?.trim() || 'Bapak/Ibu/Saudara/i';
  const lines = [
    `Kepada Yth.`,
    `*${greetingName}*`,
    '',
    `Tanpa mengurangi rasa hormat, kami mengundang / mengirimkan kartu ucapan digital spesial untuk Anda:`,
    '',
    `*${site.headline}*`,
    site.eventDate ? `📅 Tanggal: ${formatDateOnly(site.eventDate)}` : '',
    site.venueName ? `📍 Lokasi: ${site.venueName}` : '',
    '',
    `Silakan buka melalui tautan berikut:`,
    shareUrl,
    '',
    `Merupakan suatu kebahagiaan bagi kami apabila berkenan membuka & memberikan ucapan/doa.`,
    `Terima kasih. 🙏`,
    site.senderName ? `— ${site.senderName}` : '',
  ].filter((line, idx, arr) => {
    if (line !== '') return true;
    return arr[idx - 1] !== '';
  });

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n').trim())}`;
}

export function formatDateOnly(isoDate) {
  if (!isoDate) return '';
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoDate;
  }
}

export function buildGoogleCalendarUrl(site) {
  try {
    const start = site.eventDate ? new Date(site.eventDate) : new Date();
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d) =>
      d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: site.headline || 'Acara Spesial',
      dates: `${fmt(start)}/${fmt(end)}`,
      details: site.message || '',
      location: `${site.venueName || ''} ${site.venueAddress || ''}`.trim(),
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  } catch {
    return 'https://calendar.google.com';
  }
}

export function downloadIcsFile(site) {
  try {
    const start = site.eventDate ? new Date(site.eventDate) : new Date();
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d) =>
      d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Digital Greeting Card//ID',
      'BEGIN:VEVENT',
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${(site.headline || 'Acara Spesial').replace(/\n/g, ' ')}`,
      `DESCRIPTION:${(site.message || '').replace(/\n/g, '\\n')}`,
      `LOCATION:${`${site.venueName || ''} ${site.venueAddress || ''}`.trim()}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jadwal-acara.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // ignore
  }
}
