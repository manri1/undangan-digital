// Compact UTF-8 safe base64 encoding for URL hash sharing

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64ToUtf8(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareLink(card) {
  // Strip large embedded base64 media so URL stays shareable
  const hasCustomMedia = Boolean(
    card.photoUrl || card.logoUrl || card.backgroundImageUrl
  );

  const sharePayload = {
    templateId: card.templateId,
    category: card.category,
    name: card.name,
    format: card.format,
    eyebrow: card.eyebrow,
    title: card.title,
    recipient: card.recipient,
    message: card.message,
    sender: card.sender,
    senderRole: card.senderRole,
    orgName: card.orgName,
    orgTagline: card.orgTagline,
    bgType: card.bgType === 'image' ? 'gradient' : card.bgType,
    bgColor: card.bgColor,
    bgGradient: card.bgGradient,
    bgPattern: card.bgPattern,
    frameStyle: card.frameStyle,
    motif: card.motif,
    accentColor: card.accentColor,
    secondaryAccent: card.secondaryAccent,
    titleColor: card.titleColor,
    textColor: card.textColor,
    titleFont: card.titleFont,
    bodyFont: card.bodyFont,
    titleSize: card.titleSize,
    messageSize: card.messageSize,
    senderSize: card.senderSize,
    textAlign: card.textAlign,
    textPosition: card.textPosition,
    textOffsetY: card.textOffsetY,
    textOffsetX: card.textOffsetX,
    showDivider: card.showDivider,
    showOrg: card.showOrg,
    orgPosition: card.orgPosition,
    overlayOpacity: card.overlayOpacity,
  };

  try {
    const encoded = utf8ToBase64(JSON.stringify(sharePayload));
    const url = `${window.location.origin}${window.location.pathname}#card=${encoded}`;
    return { url, hasCustomMedia, ok: true };
  } catch {
    return {
      url: `${window.location.origin}${window.location.pathname}`,
      hasCustomMedia,
      ok: false,
    };
  }
}

export function parseSharedCardFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#card=')) return null;
  try {
    const encoded = hash.slice('#card='.length);
    const json = base64ToUtf8(encoded);
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && parsed.title !== undefined) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function buildWhatsAppUrl(card, shareUrl) {
  const lines = [
    `*${card.title}*`,
    card.recipient ? `Kepada: ${card.recipient}` : '',
    '',
    card.message,
    '',
    card.sender ? `— ${card.sender}${card.orgName ? ` (${card.orgName})` : ''}` : '',
    '',
    'Lihat & buka kartu ucapan digital ini:',
    shareUrl,
  ].filter((line, idx, arr) => {
    if (line !== '') return true;
    return arr[idx - 1] !== '';
  });

  const text = encodeURIComponent(lines.join('\n').trim());
  return `https://wa.me/?text=${text}`;
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
