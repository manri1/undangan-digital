import React, { useEffect, useRef, useState } from 'react';
import {
  ensureCardAssets,
  getCardDimensions,
  renderCardToCanvas,
} from '../../utils/canvasRenderer';

export function CardThumbnail({ card, className = '', maxWidth = 420 }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(0);
  const dims = getCardDimensions(card.format);
  const scale = Math.min(0.48, maxWidth / dims.width);

  useEffect(() => {
    let active = true;
    ensureCardAssets(card).then(() => {
      if (active) setReady((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [
    card.backgroundImageUrl,
    card.photoUrl,
    card.logoUrl,
    card.titleFont,
    card.bodyFont,
  ]);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCardToCanvas(canvasRef.current, card, { scale });
  }, [card, scale, ready]);

  return (
    <div
      style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
      className={`relative overflow-hidden rounded-lg bg-navy-900/5 ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
