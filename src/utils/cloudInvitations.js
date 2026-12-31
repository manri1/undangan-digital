import { isSupabaseConfigured, supabase } from '../lib/supabase';

const MEDIA_BUCKET = 'invitation-media';

export function slugify(text, fallback = 'kartu-ucapan') {
  const cleaned = String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

export function buildShortInvitationUrl(slug, guestName = '') {
  const base = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set('u', slug);
  if (guestName && guestName.trim()) {
    params.set('to', guestName.trim());
  }
  return `${base}?${params.toString()}`;
}

export function parseShortUrlParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const slug = (params.get('u') || '').trim();
    const guestName = (params.get('to') || '').trim();
    if (!slug) return null;
    return { slug: slugify(slug), guestName };
  } catch {
    return null;
  }
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function uploadMediaToCloud(fileOrDataUrl, folder = 'uploads', slugHint = 'card') {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, url: null, error: 'Supabase belum dikonfigurasi.' };
  }

  try {
    let blob;
    let ext = 'jpg';

    if (typeof fileOrDataUrl === 'string' && fileOrDataUrl.startsWith('data:')) {
      blob = await dataUrlToBlob(fileOrDataUrl);
      const mime = blob.type || 'image/jpeg';
      if (mime.includes('png')) ext = 'png';
      else if (mime.includes('webp')) ext = 'webp';
      else if (mime.includes('mpeg') || mime.includes('mp3')) ext = 'mp3';
      else if (mime.includes('ogg')) ext = 'ogg';
      else if (mime.includes('wav')) ext = 'wav';
      else if (mime.includes('mp4') || mime.includes('m4a')) ext = 'm4a';
    } else if (fileOrDataUrl instanceof File || fileOrDataUrl instanceof Blob) {
      blob = fileOrDataUrl;
      const nameExt = (fileOrDataUrl.name || '').split('.').pop();
      if (nameExt && nameExt.length <= 4) ext = nameExt.toLowerCase();
      else if (blob.type.includes('png')) ext = 'png';
      else if (blob.type.includes('mpeg')) ext = 'mp3';
    } else {
      return { ok: true, url: fileOrDataUrl };
    }

    const safeSlug = slugify(slugHint, 'card');
    const path = `${safeSlug}/${folder}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(MEDIA_BUCKET)
      .upload(path, blob, {
        cacheControl: '3600',
        upsert: true,
        contentType: blob.type || undefined,
      });

    if (uploadError) {
      return { ok: false, url: null, error: uploadError.message };
    }

    const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return { ok: true, url: data?.publicUrl || null };
  } catch (err) {
    return { ok: false, url: null, error: err?.message || 'Gagal mengunggah media.' };
  }
}

export async function publishInvitationToCloud(site, desiredSlug = '') {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di file .env.local.',
    };
  }

  const slug = slugify(desiredSlug || site.slug || site.headline || site.name, 'undangan');

  // Upload any local dataURL media to Supabase Storage first so guests can see/hear everything
  const prepared = { ...site, slug };

  if (prepared.coverPhotoUrl && prepared.coverPhotoUrl.startsWith('data:')) {
    const up = await uploadMediaToCloud(prepared.coverPhotoUrl, 'cover', slug);
    if (up.ok && up.url) prepared.coverPhotoUrl = up.url;
  }

  if (prepared.customAudioUrl && prepared.customAudioUrl.startsWith('data:')) {
    const up = await uploadMediaToCloud(prepared.customAudioUrl, 'audio', slug);
    if (up.ok && up.url) prepared.customAudioUrl = up.url;
  }

  if (Array.isArray(prepared.gallery) && prepared.gallery.length > 0) {
    const uploadedGallery = [];
    for (let i = 0; i < prepared.gallery.length; i += 1) {
      const item = prepared.gallery[i];
      if (typeof item === 'string' && item.startsWith('data:')) {
        const up = await uploadMediaToCloud(item, `gallery-${i + 1}`, slug);
        uploadedGallery.push(up.ok && up.url ? up.url : item);
      } else {
        uploadedGallery.push(item);
      }
    }
    prepared.gallery = uploadedGallery;
  }

  try {
    const { error } = await supabase
      .from('invitations')
      .upsert(
        {
          slug,
          title: prepared.headline || prepared.name || 'Kartu Ucapan',
          category: prepared.category || 'pernikahan',
          data: prepared,
        },
        { onConflict: 'slug' }
      );

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      slug,
      site: prepared,
      url: buildShortInvitationUrl(slug),
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Gagal menyimpan undangan ke Supabase.',
    };
  }
}

export async function fetchInvitationBySlug(slug) {
  if (!isSupabaseConfigured || !supabase || !slug) {
    return { ok: false, data: null, error: 'Supabase belum dikonfigurasi.' };
  }

  try {
    const { data, error } = await supabase
      .from('invitations')
      .select('slug, title, category, data, updated_at')
      .eq('slug', slugify(slug))
      .maybeSingle();

    if (error) return { ok: false, data: null, error: error.message };
    if (!data) return { ok: false, data: null, error: 'Undangan tidak ditemukan.' };

    return {
      ok: true,
      data: {
        ...data.data,
        slug: data.slug,
        updatedAt: data.updated_at,
      },
    };
  } catch (err) {
    return { ok: false, data: null, error: err?.message || 'Gagal memuat undangan.' };
  }
}

export async function fetchCloudRsvp(slug) {
  if (!isSupabaseConfigured || !supabase || !slug) return { ok: false, entries: [] };
  try {
    const { data, error } = await supabase
      .from('rsvp_entries')
      .select('id, name, status, message, created_at')
      .eq('invitation_slug', slugify(slug))
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) return { ok: false, entries: [] };
    return {
      ok: true,
      entries: (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        status: row.status,
        message: row.message,
        createdAt: new Date(row.created_at).getTime(),
      })),
    };
  } catch {
    return { ok: false, entries: [] };
  }
}

export async function submitCloudRsvp(slug, entry) {
  if (!isSupabaseConfigured || !supabase || !slug) {
    return { ok: false, entry: null };
  }
  try {
    const { data, error } = await supabase
      .from('rsvp_entries')
      .insert({
        invitation_slug: slugify(slug),
        name: entry.name,
        status: entry.status,
        message: entry.message,
      })
      .select('id, name, status, message, created_at')
      .single();

    if (error || !data) return { ok: false, entry: null };
    return {
      ok: true,
      entry: {
        id: data.id,
        name: data.name,
        status: data.status,
        message: data.message,
        createdAt: new Date(data.created_at).getTime(),
      },
    };
  } catch {
    return { ok: false, entry: null };
  }
}
