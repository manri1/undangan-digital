import { FORMAT_MAP, FONT_OPTIONS } from '../constants/cardConfig';

const imageCache = new Map();

function getFontCss(fontId) {
  const found = FONT_OPTIONS.find((f) => f.id === fontId);
  return found ? found.css : `"${fontId || 'Plus Jakarta Sans'}", sans-serif`;
}

export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) {
    const cached = imageCache.get(src);
    if (cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }
    if (cached.__promise) return cached.__promise;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  const promise = new Promise((resolve) => {
    img.onload = () => {
      resolve(img);
    };
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });
  img.__promise = promise;
  imageCache.set(src, img);
  return promise;
}

export function getCachedImage(src) {
  if (!src) return null;
  const img = imageCache.get(src);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

export function getCardDimensions(formatId) {
  const fmt = FORMAT_MAP[formatId] || FORMAT_MAP.square;
  return { width: fmt.width, height: fmt.height };
}

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== 'string') return `rgba(212,175,55,${alpha})`;
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return hex;
}

function isDarkColor(hex) {
  if (!hex || typeof hex !== 'string') return true;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

// Deterministic pseudo-random helper so motifs never flicker
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCover(ctx, img, x, y, w, h) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawImageContain(ctx, img, x, y, w, h) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    dh = w / imgRatio;
    dy = y + (h - dh) / 2;
  } else {
    dw = h * imgRatio;
    dx = x + (w - dw) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawBackground(ctx, w, h, card, bgImg) {
  const baseColor = card.bgColor || '#0B1B3B';

  if (card.bgType === 'image' && bgImg) {
    drawImageCover(ctx, bgImg, 0, 0, w, h);
    ctx.fillStyle = `rgba(6, 16, 36, ${card.overlayOpacity ?? 0.48})`;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (card.bgType === 'solid') {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);
  } else {
    const colors =
      Array.isArray(card.bgGradient) && card.bgGradient.length >= 2
        ? card.bgGradient
        : [baseColor, baseColor];
    const grad = ctx.createLinearGradient(0, 0, w, h);
    colors.forEach((c, idx) => {
      grad.addColorStop(idx / (colors.length - 1), c);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // Soft ambient lighting orbs for richness
  const dark = isDarkColor(
    card.bgType === 'solid'
      ? baseColor
      : (card.bgGradient && card.bgGradient[1]) || baseColor
  );
  const accent = card.accentColor || '#D4AF37';
  const secondary = card.secondaryAccent || '#3B82F6';

  const glow1 = ctx.createRadialGradient(
    w * 0.16,
    h * 0.12,
    0,
    w * 0.16,
    h * 0.12,
    Math.max(w, h) * 0.55
  );
  glow1.addColorStop(0, hexToRgba(accent, dark ? 0.14 : 0.12));
  glow1.addColorStop(1, hexToRgba(accent, 0));
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(
    w * 0.86,
    h * 0.88,
    0,
    w * 0.86,
    h * 0.88,
    Math.max(w, h) * 0.55
  );
  glow2.addColorStop(0, hexToRgba(secondary, dark ? 0.18 : 0.1));
  glow2.addColorStop(1, hexToRgba(secondary, 0));
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);
}

function drawPattern(ctx, w, h, card) {
  const pattern = card.bgPattern || 'none';
  if (pattern === 'none') return;

  const dark = isDarkColor(
    card.bgType === 'solid'
      ? card.bgColor
      : (card.bgGradient && card.bgGradient[1]) || card.bgColor
  );
  const accent = card.accentColor || '#D4AF37';
  const lineAlpha = dark ? 0.08 : 0.07;

  ctx.save();
  if (pattern === 'dots') {
    const gap = Math.max(42, Math.round(Math.min(w, h) * 0.045));
    ctx.fillStyle = hexToRgba(accent, dark ? 0.15 : 0.14);
    for (let x = gap / 2; x < w; x += gap) {
      for (let y = gap / 2; y < h; y += gap) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'grid') {
    const gap = Math.max(58, Math.round(Math.min(w, h) * 0.065));
    ctx.strokeStyle = hexToRgba(accent, lineAlpha);
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= w; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (pattern === 'diamonds') {
    const step = 96;
    ctx.strokeStyle = hexToRgba(accent, lineAlpha * 1.1);
    ctx.lineWidth = 1.2;
    for (let x = -step; x < w + step; x += step) {
      for (let y = -step; y < h + step; y += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - step / 2);
        ctx.lineTo(x + step / 2, y);
        ctx.lineTo(x, y + step / 2);
        ctx.lineTo(x - step / 2, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (pattern === 'islamic') {
    const step = 128;
    const r = 34;
    ctx.strokeStyle = hexToRgba(accent, dark ? 0.12 : 0.1);
    ctx.lineWidth = 1.25;
    for (let x = step / 2; x < w + step; x += step) {
      for (let y = step / 2; y < h + step; y += step) {
        ctx.save();
        ctx.translate(x, y);
        for (let k = 0; k < 2; k += 1) {
          ctx.beginPath();
          ctx.rect(-r, -r, r * 2, r * 2);
          ctx.stroke();
          ctx.rotate(Math.PI / 4);
        }
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (pattern === 'waves') {
    ctx.strokeStyle = hexToRgba(accent, dark ? 0.1 : 0.08);
    ctx.lineWidth = 1.5;
    const spacing = 54;
    for (let y = -20; y < h + 60; y += spacing) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const wy = y + Math.sin((x / w) * Math.PI * 6 + y * 0.02) * 16;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  } else if (pattern === 'bokeh') {
    const rand = seededRandom(42);
    for (let i = 0; i < 24; i += 1) {
      const bx = rand() * w;
      const by = rand() * h;
      const br = 24 + rand() * 88;
      const color = i % 3 === 0 ? card.secondaryAccent || accent : accent;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, hexToRgba(color, dark ? 0.16 : 0.1));
      g.addColorStop(0.7, hexToRgba(color, dark ? 0.06 : 0.04));
      g.addColorStop(1, hexToRgba(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'rays') {
    ctx.save();
    ctx.translate(w / 2, h * 0.42);
    const maxR = Math.hypot(w, h);
    const rayCount = 24;
    for (let i = 0; i < rayCount; i += 1) {
      const a0 = (i / rayCount) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / (rayCount * 2.6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, a0, a1);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(accent, dark ? 0.055 : 0.045);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawFourPointStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.28;
    const angle = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
    else ctx.lineTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMotifs(ctx, w, h, card) {
  const motif = card.motif || 'none';
  if (motif === 'none') return;

  const accent = card.accentColor || '#D4AF37';
  const secondary = card.secondaryAccent || '#60A5FA';
  const unit = Math.min(w, h);

  ctx.save();

  if (motif === 'fireworks') {
    const bursts = [
      { x: w * 0.16, y: h * 0.18, r: unit * 0.11, c: accent, rays: 18 },
      { x: w * 0.84, y: h * 0.16, r: unit * 0.095, c: secondary, rays: 16 },
      { x: w * 0.86, y: h * 0.82, r: unit * 0.085, c: accent, rays: 14 },
      { x: w * 0.14, y: h * 0.84, r: unit * 0.075, c: secondary, rays: 14 },
    ];
    bursts.forEach((b) => {
      for (let i = 0; i < b.rays; i += 1) {
        const a = (i / b.rays) * Math.PI * 2;
        const inner = b.r * 0.2;
        const outer = i % 2 === 0 ? b.r : b.r * 0.68;
        ctx.strokeStyle = hexToRgba(b.c, i % 2 === 0 ? 0.55 : 0.35);
        ctx.lineWidth = i % 2 === 0 ? 2.5 : 1.6;
        ctx.beginPath();
        ctx.moveTo(b.x + Math.cos(a) * inner, b.y + Math.sin(a) * inner);
        ctx.lineTo(b.x + Math.cos(a) * outer, b.y + Math.sin(a) * outer);
        ctx.stroke();

        if (i % 2 === 0) {
          ctx.fillStyle = hexToRgba(b.c, 0.8);
          ctx.beginPath();
          ctx.arc(b.x + Math.cos(a) * (outer + 6), b.y + Math.sin(a) * (outer + 6), 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawFourPointStar(ctx, b.x, b.y, b.r * 0.18, hexToRgba(b.c, 0.85));
    });
  } else if (motif === 'stars') {
    const rand = seededRandom(17);
    for (let i = 0; i < 22; i += 1) {
      const edge = i % 4;
      let sx;
      let sy;
      if (edge === 0) {
        sx = rand() * w;
        sy = unit * (0.06 + rand() * 0.14);
      } else if (edge === 1) {
        sx = rand() * w;
        sy = h - unit * (0.06 + rand() * 0.14);
      } else if (edge === 2) {
        sx = unit * (0.06 + rand() * 0.12);
        sy = rand() * h;
      } else {
        sx = w - unit * (0.06 + rand() * 0.12);
        sy = rand() * h;
      }
      const sr = 6 + rand() * 14;
      const color = i % 3 === 0 ? secondary : accent;
      drawFourPointStar(ctx, sx, sy, sr, hexToRgba(color, 0.35 + rand() * 0.45));
    }
  } else if (motif === 'confetti') {
    const rand = seededRandom(99);
    for (let i = 0; i < 42; i += 1) {
      const x = rand() * w;
      const y = i < 26 ? rand() * h * 0.28 : h - rand() * h * 0.25;
      const color = i % 3 === 0 ? secondary : accent;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = hexToRgba(color, 0.38 + rand() * 0.42);
      if (i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 5 + rand() * 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-10, -3.5, 16 + rand() * 10, 6 + rand() * 4);
      }
      ctx.restore();
    }
  } else if (motif === 'lanterns') {
    // Hanging lanterns on left & right
    const lanternPositions = [
      { x: w * 0.16, len: h * 0.15, scale: 1 },
      { x: w * 0.25, len: h * 0.095, scale: 0.72 },
      { x: w * 0.84, len: h * 0.14, scale: 0.95 },
      { x: w * 0.75, len: h * 0.088, scale: 0.68 },
    ];
    lanternPositions.forEach((l) => {
      ctx.strokeStyle = hexToRgba(accent, 0.65);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x, 0);
      ctx.lineTo(l.x, l.len);
      ctx.stroke();

      const lw = 28 * l.scale;
      const lh = 46 * l.scale;
      const ly = l.len;
      // Glow behind lantern
      const g = ctx.createRadialGradient(l.x, ly + lh * 0.5, 0, l.x, ly + lh * 0.5, lh * 1.4);
      g.addColorStop(0, hexToRgba(accent, 0.32));
      g.addColorStop(1, hexToRgba(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, ly + lh * 0.5, lh * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Cap
      ctx.fillStyle = hexToRgba(accent, 0.85);
      ctx.beginPath();
      ctx.moveTo(l.x - lw * 0.6, ly + 8 * l.scale);
      ctx.lineTo(l.x, ly - 4 * l.scale);
      ctx.lineTo(l.x + lw * 0.6, ly + 8 * l.scale);
      ctx.closePath();
      ctx.fill();

      // Body
      drawRoundedRectPath(ctx, l.x - lw * 0.55, ly + 8 * l.scale, lw * 1.1, lh * 0.75, 10 * l.scale);
      ctx.fillStyle = hexToRgba(accent, 0.25);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(accent, 0.88);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Tassel
      ctx.beginPath();
      ctx.moveTo(l.x, ly + 8 * l.scale + lh * 0.75);
      ctx.lineTo(l.x, ly + lh + 10 * l.scale);
      ctx.stroke();
    });

    // Subtle crescent moon in top center if no photo overlaps
    if (!card.photoUrl) {
      const mx = w / 2;
      const my = h * 0.118;
      const mr = unit * 0.035;
      ctx.fillStyle = hexToRgba(accent, 0.85);
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0.25 * Math.PI, 1.82 * Math.PI);
      ctx.arc(mx + mr * 0.34, my - mr * 0.12, mr * 0.78, 1.72 * Math.PI, 0.38 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      drawFourPointStar(ctx, mx + mr * 0.82, my - mr * 0.4, mr * 0.34, hexToRgba(accent, 0.9));
    }
  } else if (motif === 'christmas') {
    // Minimal snowflakes
    const flakes = [
      { x: w * 0.14, y: h * 0.18, r: 22 },
      { x: w * 0.86, y: h * 0.17, r: 26 },
      { x: w * 0.18, y: h * 0.82, r: 20 },
      { x: w * 0.82, y: h * 0.8, r: 24 },
      { x: w * 0.5, y: h * 0.1, r: 16 },
    ];
    flakes.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = hexToRgba(accent, 0.55);
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -f.r);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(-f.r * 0.24, -f.r * 0.78);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(f.r * 0.24, -f.r * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    });
    // Corner holly dots
    drawFourPointStar(ctx, w * 0.84, h * 0.82, 9, hexToRgba(secondary, 0.65));
    drawFourPointStar(ctx, w * 0.16, h * 0.2, 8, hexToRgba(secondary, 0.6));
  } else if (motif === 'floral') {
    const drawSprig = (x, y, rot, scale) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.strokeStyle = hexToRgba(accent, 0.6);
      ctx.fillStyle = hexToRgba(accent, 0.22);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(38, -28, 120, -18);
      ctx.stroke();

      const leaves = [
        { x: 26, y: -12, r: -0.7, w: 28, h: 12 },
        { x: 52, y: -18, r: 0.4, w: 30, h: 12 },
        { x: 76, y: -22, r: -0.65, w: 26, h: 11 },
        { x: 100, y: -20, r: 0.35, w: 24, h: 10 },
      ];
      leaves.forEach((lf) => {
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.r);
        ctx.beginPath();
        ctx.ellipse(0, 0, lf.w * 0.5, lf.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    };
    const sc = unit / 980;
    drawSprig(w * 0.08, h * 0.14, 0.2, sc);
    drawSprig(w * 0.92, h * 0.14, Math.PI - 0.2, -sc);
    drawSprig(w * 0.08, h * 0.86, -0.2, sc);
    drawSprig(w * 0.92, h * 0.86, Math.PI + 0.2, -sc);
  } else if (motif === 'hearts') {
    const drawHeart = (cx, cy, s, alpha, color) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = hexToRgba(color, alpha);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s, 0, -s * 0.35);
      ctx.bezierCurveTo(s * 0.55, -s, s, -s * 0.35, 0, s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawHeart(w * 0.15, h * 0.17, unit * 0.036, 0.45, accent);
    drawHeart(w * 0.2, h * 0.23, unit * 0.02, 0.35, secondary);
    drawHeart(w * 0.85, h * 0.18, unit * 0.032, 0.42, secondary);
    drawHeart(w * 0.8, h * 0.82, unit * 0.034, 0.42, accent);
    drawHeart(w * 0.16, h * 0.82, unit * 0.024, 0.32, secondary);
  } else if (motif === 'laurel') {
    const drawArcLaurel = (cx, cy, r, start, end, side) => {
      ctx.save();
      ctx.strokeStyle = hexToRgba(accent, 0.65);
      ctx.fillStyle = hexToRgba(accent, 0.28);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, end);
      ctx.stroke();

      const steps = 8;
      for (let i = 1; i < steps; i += 1) {
        const t = start + ((end - start) * i) / steps;
        const px = cx + Math.cos(t) * r;
        const py = cy + Math.sin(t) * r;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t + side * 0.6);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
    drawArcLaurel(w / 2, h / 2, unit * 0.41, Math.PI * 0.68, Math.PI * 1.15, -1);
    drawArcLaurel(w / 2, h / 2, unit * 0.41, -Math.PI * 0.15, Math.PI * 0.32, 1);
  } else if (motif === 'hero') {
    // Emblem radiant badge top & bottom accents
    drawFourPointStar(ctx, w * 0.14, h * 0.16, unit * 0.025, hexToRgba(accent, 0.65));
    drawFourPointStar(ctx, w * 0.86, h * 0.16, unit * 0.025, hexToRgba(accent, 0.65));
    ctx.fillStyle = hexToRgba(accent, 0.25);
    ctx.fillRect(w * 0.1, h * 0.08, w * 0.8, 3);
    ctx.fillRect(w * 0.1, h * 0.92, w * 0.8, 3);
  } else if (motif === 'books') {
    // Minimal open book & glowing star at bottom/top corner
    if (!card.photoUrl) {
      const bx = w / 2;
      const by = h * 0.88;
      ctx.strokeStyle = hexToRgba(accent, 0.65);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 28, by - 14, bx - 54, by - 4);
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + 28, by - 14, bx + 54, by - 4);
      ctx.moveTo(bx, by + 12);
      ctx.quadraticCurveTo(bx - 28, by - 2, bx - 54, by + 8);
      ctx.moveTo(bx, by + 12);
      ctx.quadraticCurveTo(bx + 28, by - 2, bx + 54, by + 8);
      ctx.stroke();
    }
    drawFourPointStar(ctx, w * 0.16, h * 0.18, 14, hexToRgba(accent, 0.55));
    drawFourPointStar(ctx, w * 0.84, h * 0.18, 14, hexToRgba(secondary, 0.55));
  } else if (motif === 'peace') {
    ctx.strokeStyle = hexToRgba(accent, 0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h * 1.18, unit * 0.55, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, -h * 0.18, unit * 0.55, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFrame(ctx, w, h, card) {
  const style = card.frameStyle || 'classic';
  if (style === 'none') return;

  const accent = card.accentColor || '#D4AF37';
  const secondary = card.secondaryAccent || '#3B82F6';
  const pad = Math.round(Math.min(w, h) * 0.048);

  ctx.save();

  if (style === 'classic') {
    ctx.strokeStyle = hexToRgba(accent, 0.72);
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    ctx.strokeStyle = hexToRgba(accent, 0.32);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
  } else if (style === 'minimal') {
    ctx.strokeStyle = hexToRgba(accent, 0.45);
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 24);
    ctx.stroke();
  } else if (style === 'ornate') {
    ctx.strokeStyle = hexToRgba(accent, 0.65);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.strokeStyle = hexToRgba(accent, 0.28);
    ctx.lineWidth = 1.25;
    ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);

    // Filigree L-corners
    const len = Math.round(Math.min(w, h) * 0.058);
    const corners = [
      { x: pad, y: pad, dx: 1, dy: 1 },
      { x: w - pad, y: pad, dx: -1, dy: 1 },
      { x: pad, y: h - pad, dx: 1, dy: -1 },
      { x: w - pad, y: h - pad, dx: -1, dy: -1 },
    ];
    corners.forEach((c) => {
      ctx.strokeStyle = hexToRgba(accent, 0.95);
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y + c.dy * len);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(c.x + c.dx * len, c.y);
      ctx.stroke();

      // Corner diamond
      ctx.fillStyle = accent;
      ctx.save();
      ctx.translate(c.x + c.dx * 14, c.y + c.dy * 14);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    });
  } else if (style === 'arch') {
    const aw = w - pad * 2.2;
    const ah = h - pad * 2.2;
    const ax = (w - aw) / 2;
    const ay = (h - ah) / 2;
    const r = aw / 2;

    const drawArch = (x, y, width, height, radius) => {
      const clampedR = Math.min(radius, width * 0.42, height * 0.36);
      ctx.beginPath();
      ctx.moveTo(x, y + height);
      ctx.lineTo(x, y + clampedR);
      ctx.arcTo(x, y, x + width / 2, y, clampedR);
      ctx.arcTo(x + width, y, x + width, y + clampedR, clampedR);
      ctx.lineTo(x + width, y + height);
      ctx.closePath();
    };

    ctx.strokeStyle = hexToRgba(accent, 0.72);
    ctx.lineWidth = 3;
    drawArch(ax, ay, aw, ah, r);
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(accent, 0.3);
    ctx.lineWidth = 1.5;
    drawArch(ax + 14, ay + 14, aw - 28, ah - 28, r - 14);
    ctx.stroke();
  } else if (style === 'editorial') {
    // Bold vertical left accent bar + clean horizontal rule
    ctx.fillStyle = accent;
    ctx.fillRect(pad, pad, 10, h - pad * 2);
    ctx.fillStyle = hexToRgba(secondary, 0.55);
    ctx.fillRect(pad + 18, pad, 3, h - pad * 2);
    ctx.strokeStyle = hexToRgba(accent, 0.3);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(w - pad, pad);
    ctx.moveTo(pad, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.stroke();
  } else if (style === 'ribbon') {
    const len = Math.round(Math.min(w, h) * 0.085);
    const drawBracket = (x, y, dx, dy) => {
      ctx.strokeStyle = hexToRgba(accent, 0.85);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(secondary, 0.45);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + dx * (len * 0.72), y + dy * 12);
      ctx.lineTo(x + dx * 12, y + dy * 12);
      ctx.lineTo(x + dx * 12, y + dy * (len * 0.72));
      ctx.stroke();
    };
    drawBracket(pad, pad, 1, 1);
    drawBracket(w - pad, pad, -1, 1);
    drawBracket(pad, h - pad, 1, -1);
    drawBracket(w - pad, h - pad, -1, -1);
  } else if (style === 'diamond') {
    ctx.strokeStyle = hexToRgba(accent, 0.65);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    const midTop = { x: w / 2, y: pad };
    const midBot = { x: w / 2, y: h - pad };
    [midTop, midBot].forEach((pt) => {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = card.bgColor || '#0B1B3B';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
    });
  }

  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  if (!text) return [];
  const paragraphs = String(text).split('\n');
  const lines = [];

  paragraphs.forEach((paragraph) => {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      return;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const testLine = `${currentLine} ${words[i]}`;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  });

  return lines;
}

function drawPhoto(ctx, w, h, card, photoImg) {
  if (!photoImg) return null;
  const unit = Math.min(w, h);
  const sizePct = Math.max(12, Math.min(55, Number(card.photoSize) || 24));
  const boxW = unit * (sizePct / 100);
  const boxH = card.photoShape === 'arch' ? boxW * 1.18 : boxW;
  const cx = w * ((card.photoX ?? 50) / 100);
  const cy = h * ((card.photoY ?? 22) / 100);
  const x = cx - boxW / 2;
  const y = cy - boxH / 2;

  ctx.save();

  const makeClip = () => {
    if (card.photoShape === 'circle') {
      ctx.beginPath();
      ctx.arc(cx, cy, boxW / 2, 0, Math.PI * 2);
      ctx.closePath();
    } else if (card.photoShape === 'arch') {
      const r = boxW / 2;
      ctx.beginPath();
      ctx.moveTo(x, y + boxH);
      ctx.lineTo(x, y + r);
      ctx.arc(cx, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + boxW, y + boxH);
      ctx.closePath();
    } else if (card.photoShape === 'square') {
      ctx.beginPath();
      ctx.rect(x, y, boxW, boxH);
      ctx.closePath();
    } else {
      drawRoundedRectPath(ctx, x, y, boxW, boxH, boxW * 0.14);
    }
  };

  // Soft shadow behind photo
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  makeClip();
  ctx.fillStyle = card.accentColor || '#D4AF37';
  ctx.fill();
  ctx.restore();

  // Clip and draw photo
  ctx.save();
  makeClip();
  ctx.clip();
  drawImageCover(ctx, photoImg, x, y, boxW, boxH);
  ctx.restore();

  // Optional accent border
  if (card.photoBorder !== false) {
    makeClip();
    ctx.strokeStyle = card.accentColor || '#D4AF37';
    ctx.lineWidth = Math.max(4, unit * 0.0055);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.restore();

  return {
    type: 'photo',
    x: x / w,
    y: y / h,
    w: boxW / w,
    h: boxH / h,
  };
}

function drawLogoAndOrg(ctx, w, h, card, logoImg) {
  const hasLogo = Boolean(logoImg);
  const hasOrgText = Boolean(card.showOrg && (card.orgName || card.orgTagline));
  if (!hasLogo && !hasOrgText) return null;

  const unit = Math.min(w, h);
  const accent = card.accentColor || '#D4AF37';
  const textColor = card.textColor || '#F1F5F9';

  if (hasLogo) {
    const sizePct = Math.max(5, Math.min(28, Number(card.logoSize) || 11));
    const maxW = unit * (sizePct / 100);
    const maxH = maxW;
    const cx = w * ((card.logoX ?? 50) / 100);
    const cy = h * ((card.logoY ?? 12) / 100);
    drawImageContain(ctx, logoImg, cx - maxW / 2, cy - maxH / 2, maxW, maxH);

    if (hasOrgText) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = hexToRgba(textColor, 0.92);
      ctx.font = `700 ${Math.round(unit * 0.019)}px "Montserrat", sans-serif`;
      ctx.fillText(String(card.orgName || '').toUpperCase(), cx, cy + maxH / 2 + 10);
      if (card.orgTagline) {
        ctx.fillStyle = hexToRgba(accent, 0.9);
        ctx.font = `500 ${Math.round(unit * 0.014)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(card.orgTagline, cx, cy + maxH / 2 + 10 + Math.round(unit * 0.025));
      }
      ctx.restore();
    }

    return {
      type: 'logo',
      x: (cx - maxW / 2) / w,
      y: (cy - maxH / 2) / h,
      w: maxW / w,
      h: maxH / h,
    };
  }

  // Text-only org identity badge
  const isTop = card.orgPosition === 'top';
  const cx = w / 2;
  const cy = isTop ? h * 0.1 : h * 0.89;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hexToRgba(accent, 0.95);
  ctx.font = `700 ${Math.round(unit * 0.019)}px "Montserrat", sans-serif`;
  ctx.fillText(String(card.orgName || '').toUpperCase(), cx, cy);
  if (card.orgTagline) {
    ctx.fillStyle = hexToRgba(textColor, 0.72);
    ctx.font = `500 ${Math.round(unit * 0.015)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(card.orgTagline, cx, cy + Math.round(unit * 0.026));
  }
  ctx.restore();
  return null;
}

/**
 * Pure WYSIWYG high-res renderer.
 * Returns normalized bounding boxes for interactive drag handles.
 */
export function renderCardToCanvas(canvas, card, options = {}) {
  const { width, height } = getCardDimensions(card.format);
  const scale = options.scale || 1;
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(scale, scale);

  const bgImg = options.bgImg ?? getCachedImage(card.backgroundImageUrl);
  const photoImg = options.photoImg ?? getCachedImage(card.photoUrl);
  const logoImg = options.logoImg ?? getCachedImage(card.logoUrl);

  // 1. Background + lighting
  drawBackground(ctx, width, height, card, bgImg);

  // 2. Pattern overlay
  drawPattern(ctx, width, height, card);

  // 3. Motifs
  drawMotifs(ctx, width, height, card);

  // 4. Frame
  drawFrame(ctx, width, height, card);

  // 5. Photo (if uploaded)
  const bounds = {};
  const photoBounds = drawPhoto(ctx, width, height, card, photoImg);
  if (photoBounds) bounds.photo = photoBounds;

  // 6. Logo / Org identity
  const logoBounds = drawLogoAndOrg(ctx, width, height, card, logoImg);
  if (logoBounds) bounds.logo = logoBounds;

  // 7. Typography block
  const unit = Math.min(width, height);
  const isLandscape = width > height;
  const sidePad = isLandscape ? width * 0.14 : width * 0.125;
  const maxTextW = width - sidePad * 2;
  const align = card.textAlign || 'center';

  let anchorX = width / 2;
  if (align === 'left') anchorX = sidePad;
  if (align === 'right') anchorX = width - sidePad;
  anchorX += ((Number(card.textOffsetX) || 0) / 100) * width;

  const titleFontCss = getFontCss(card.titleFont || 'Playfair Display');
  const bodyFontCss = getFontCss(card.bodyFont || 'Plus Jakarta Sans');
  const titleSize = Math.round((Number(card.titleSize) || 64) * (unit / 1080));
  const msgSize = Math.round((Number(card.messageSize) || 28) * (unit / 1080));
  const senderSize = Math.round((Number(card.senderSize) || 24) * (unit / 1080));
  const eyebrowSize = Math.round(unit * 0.02);

  // Measure blocks first for exact vertical positioning
  const eyebrowText = (card.eyebrow || '').trim().toUpperCase();
  const titleText = (card.title || '').trim();
  const recipientText = (card.recipient || '').trim();
  const messageText = (card.message || '').trim();
  const senderText = (card.sender || '').trim();
  const senderRoleText = (card.senderRole || '').trim();

  ctx.font = `600 ${eyebrowSize}px "Montserrat", sans-serif`;
  const eyebrowH = eyebrowText ? eyebrowSize * 1.4 : 0;

  ctx.font = `700 ${titleSize}px ${titleFontCss}`;
  const titleLines = wrapText(ctx, titleText, maxTextW);
  const titleLineH =
    card.titleFont === 'Great Vibes' ? titleSize * 1.08 : titleSize * 1.16;
  const titleH = titleLines.length * titleLineH;

  const recipientSize = Math.round(msgSize * 0.96);
  const recipientH = recipientText ? recipientSize * 1.6 : 0;

  const dividerH = card.showDivider !== false ? 36 * (unit / 1080) : 14 * (unit / 1080);

  ctx.font = `400 ${msgSize}px ${bodyFontCss}`;
  const msgLines = wrapText(ctx, messageText, maxTextW * (isLandscape ? 0.86 : 0.94));
  const msgLineH = msgSize * 1.54;
  const msgH = msgLines.length * msgLineH;

  const senderBlockH = senderText ? senderSize * 1.6 + (senderRoleText ? senderSize * 1.05 : 0) : 0;

  const eyebrowGap = card.titleFont === 'Great Vibes' ? 28 : 20;

  const totalTextH =
    eyebrowH +
    (eyebrowH ? eyebrowGap : 0) +
    titleH +
    (recipientH ? 16 + recipientH : 0) +
    dividerH +
    msgH +
    (senderBlockH ? 34 + senderBlockH : 0);

  let baseCenterY = height * 0.5;
  if (card.textPosition === 'top') baseCenterY = height * 0.34;
  if (card.textPosition === 'bottom') baseCenterY = height * 0.64;

  // Nudge down automatically if photo sits near top & no manual drag offset
  if (photoImg && (card.photoY ?? 22) < 38 && card.textPosition === 'center' && !(card.textOffsetY)) {
    baseCenterY = Math.max(baseCenterY, height * 0.62);
  }

  baseCenterY += ((Number(card.textOffsetY) || 0) / 100) * height;
  let y = baseCenterY - totalTextH / 2;
  const blockStartY = y;

  const accent = card.accentColor || '#D4AF37';
  const titleColor = card.titleColor || '#F8E39A';
  const textColor = card.textColor || '#F1F5F9';

  ctx.textAlign = align;
  ctx.textBaseline = 'top';

  // Draw eyebrow with subtle tracking (manual letter spacing on canvas)
  if (eyebrowText) {
    ctx.save();
    ctx.font = `600 ${eyebrowSize}px "Montserrat", sans-serif`;
    ctx.fillStyle = hexToRgba(accent, 0.96);
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = `${Math.round(eyebrowSize * 0.24)}px`;
    }
    ctx.fillText(eyebrowText, anchorX, y);
    ctx.restore();
    y += eyebrowH + eyebrowGap;
  }

  // Draw title
  if (titleLines.length > 0) {
    ctx.save();
    ctx.font = `700 ${titleSize}px ${titleFontCss}`;
    ctx.fillStyle = titleColor;
    if (isDarkColor(card.bgColor || '#0B1B3B')) {
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
    }
    titleLines.forEach((line) => {
      ctx.fillText(line, anchorX, y);
      y += titleLineH;
    });
    ctx.restore();
  }

  // Draw recipient
  if (recipientText) {
    y += 16;
    ctx.save();
    ctx.font = `italic 500 ${recipientSize}px "Lora", Georgia, serif`;
    ctx.fillStyle = hexToRgba(accent, 0.95);
    ctx.fillText(`Kepada: ${recipientText}`, anchorX, y);
    ctx.restore();
    y += recipientH;
  }

  // Draw decorative divider
  if (card.showDivider !== false) {
    const dy = y + dividerH * 0.5;
    const halfLen = Math.min(110, maxTextW * 0.18);
    let dx = anchorX;
    if (align === 'left') dx = anchorX + halfLen;
    if (align === 'right') dx = anchorX - halfLen;

    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, 0.65);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx - halfLen, dy);
    ctx.lineTo(dx - 16, dy);
    ctx.moveTo(dx + 16, dy);
    ctx.lineTo(dx + halfLen, dy);
    ctx.stroke();

    ctx.translate(dx, dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = accent;
    ctx.fillRect(-5.5, -5.5, 11, 11);
    ctx.restore();
  }
  y += dividerH;

  // Draw message
  if (msgLines.length > 0) {
    ctx.save();
    ctx.font = `400 ${msgSize}px ${bodyFontCss}`;
    ctx.fillStyle = hexToRgba(textColor, 0.94);
    msgLines.forEach((line) => {
      if (line) ctx.fillText(line, anchorX, y);
      y += msgLineH;
    });
    ctx.restore();
  }

  // Draw sender
  if (senderText) {
    y += 34;
    ctx.save();
    ctx.font = `700 ${senderSize}px ${bodyFontCss}`;
    ctx.fillStyle = accent;
    ctx.fillText(`— ${senderText}`, anchorX, y);
    y += senderSize * 1.38;
    if (senderRoleText) {
      ctx.font = `500 ${Math.round(senderSize * 0.78)}px ${bodyFontCss}`;
      ctx.fillStyle = hexToRgba(textColor, 0.74);
      ctx.fillText(senderRoleText, anchorX, y);
      y += senderSize * 1.05;
    }
    ctx.restore();
  }

  // Store normalized text bounding box for drag interaction
  const boxLeft =
    align === 'center'
      ? anchorX - maxTextW * 0.44
      : align === 'left'
        ? anchorX
        : anchorX - maxTextW * 0.88;
  bounds.text = {
    type: 'text',
    x: Math.max(0.03, boxLeft / width),
    y: Math.max(0.03, blockStartY / height),
    w: Math.min(0.92, (maxTextW * 0.88) / width),
    h: Math.min(0.9, Math.max(totalTextH, 80) / height),
  };

  ctx.restore();
  return bounds;
}

export async function ensureCardAssets(card) {
  const [bgImg, photoImg, logoImg] = await Promise.all([
    loadImage(card.backgroundImageUrl),
    loadImage(card.photoUrl),
    loadImage(card.logoUrl),
  ]);
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }
  return { bgImg, photoImg, logoImg };
}

export async function exportCardToDataUrl(card, format = 'png', quality = 0.94) {
  const offscreen = document.createElement('canvas');
  const assets = await ensureCardAssets(card);
  renderCardToCanvas(offscreen, card, { scale: 1, ...assets });
  const mime = format === 'jpg' || format === 'jpeg' ? 'image/jpeg' : 'image/png';
  return offscreen.toDataURL(mime, quality);
}

export async function downloadCardImage(card, format = 'png', quality = 0.94) {
  const dataUrl = await exportCardToDataUrl(card, format, quality);
  const safeName = (card.title || 'kartu-ucapan')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const ext = format === 'jpg' || format === 'jpeg' ? 'jpg' : 'png';
  const link = document.createElement('a');
  link.download = `dgc-${safeName || 'kartu'}-${card.format}.${ext}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
