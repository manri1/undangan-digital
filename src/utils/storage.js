const SAVED_KEY = 'dgc_saved_designs_v1';
const DRAFT_KEY = 'dgc_active_draft_v1';

export function getSavedDesigns() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDesign(design) {
  const designs = getSavedDesigns();
  const now = Date.now();
  const existingIndex = designs.findIndex((item) => item.id === design.id);
  const record = {
    ...design,
    updatedAt: now,
    createdAt: design.createdAt || now,
  };

  let next;
  if (existingIndex >= 0) {
    next = [...designs];
    next[existingIndex] = record;
  } else {
    next = [record, ...designs];
  }

  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    return { ok: true, designs: next, saved: record };
  } catch (err) {
    // Handle quota exceeded (usually from very large base64 images)
    return {
      ok: false,
      error:
        err?.name === 'QuotaExceededError'
          ? 'Penyimpanan penuh. Coba hapus desain lama atau gunakan gambar berukuran lebih kecil.'
          : 'Gagal menyimpan desain ke penyimpanan lokal.',
      designs,
    };
  }
}

export function deleteSavedDesign(id) {
  const designs = getSavedDesigns().filter((item) => item.id !== id);
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(designs));
  } catch {
    // ignore
  }
  return designs;
}

export function saveDraft(card) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(card));
  } catch {
    // Ignore quota issues for automatic draft saving
  }
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
