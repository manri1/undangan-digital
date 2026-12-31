const LIVE_SAVED_KEY = 'dgc_live_sites_v1';
const LIVE_DRAFT_KEY = 'dgc_live_draft_v1';
const RSVP_PREFIX = 'dgc_rsvp_v1_';

export function getSavedLiveSites() {
  try {
    const raw = localStorage.getItem(LIVE_SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLiveSite(site) {
  const list = getSavedLiveSites();
  const now = Date.now();
  const idx = list.findIndex((item) => item.id === site.id);
  const record = {
    ...site,
    updatedAt: now,
    createdAt: site.createdAt || now,
  };
  const next = idx >= 0 ? list.map((x, i) => (i === idx ? record : x)) : [record, ...list];

  try {
    localStorage.setItem(LIVE_SAVED_KEY, JSON.stringify(next));
    return { ok: true, list: next, saved: record };
  } catch {
    return {
      ok: false,
      list,
      error:
        'Penyimpanan lokal penuh. Kurangi ukuran/jumlah foto galeri lalu coba simpan kembali.',
    };
  }
}

export function deleteSavedLiveSite(id) {
  const next = getSavedLiveSites().filter((x) => x.id !== id);
  try {
    localStorage.setItem(LIVE_SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function saveLiveDraft(site) {
  try {
    localStorage.setItem(LIVE_DRAFT_KEY, JSON.stringify(site));
  } catch {
    // ignore quota on auto draft
  }
}

export function loadLiveDraft() {
  try {
    const raw = localStorage.getItem(LIVE_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getRsvpEntries(siteId, fallback = []) {
  try {
    const raw = localStorage.getItem(`${RSVP_PREFIX}${siteId || 'default'}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function addRsvpEntry(siteId, entry, fallback = []) {
  const current = getRsvpEntries(siteId, fallback);
  const next = [entry, ...current];
  try {
    localStorage.setItem(`${RSVP_PREFIX}${siteId || 'default'}`, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
