import React, { useEffect, useRef, useState } from 'react';
import { Move } from 'lucide-react';
import {
  ensureCardAssets,
  getCardDimensions,
  renderCardToCanvas,
} from '../../utils/canvasRenderer';

export function CardCanvas({
  card,
  className = '',
  interactive = false,
  showGuides = false,
  selectedElement = null,
  onSelectElement,
  onUpdateCard,
  scale = 1,
  shadow = true,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const dragRef = useRef(null);
  const [bounds, setBounds] = useState({});
  const [assetsVersion, setAssetsVersion] = useState(0);

  const dims = getCardDimensions(card.format);

  // Load web fonts & external/uploaded images and trigger crisp re-render
  useEffect(() => {
    let active = true;
    ensureCardAssets(card).then(() => {
      if (active) setAssetsVersion((v) => v + 1);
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

  // Draw card whenever properties change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderScale = Math.min(1, Math.max(0.5, scale));
    const nextBounds = renderCardToCanvas(canvas, card, { scale: renderScale });
    if (interactive) {
      setBounds(nextBounds);
    }
  }, [card, scale, interactive, assetsVersion]);

  const handlePointerDown = (e, elementType) => {
    if (!interactive || !onUpdateCard || !wrapRef.current) return;
    e.stopPropagation();
    e.preventDefault();
    const rect = wrapRef.current.getBoundingClientRect();
    dragRef.current = {
      type: elementType,
      startX: e.clientX,
      startY: e.clientY,
      rectW: rect.width,
      rectH: rect.height,
      origTextX: Number(card.textOffsetX) || 0,
      origTextY: Number(card.textOffsetY) || 0,
      origPhotoX: card.photoX ?? 50,
      origPhotoY: card.photoY ?? 22,
      origLogoX: card.logoX ?? 50,
      origLogoY: card.logoY ?? 11,
      moved: false,
    };
    onSelectElement?.(elementType);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d || !onUpdateCard) return;
    const dxPct = ((e.clientX - d.startX) / d.rectW) * 100;
    const dyPct = ((e.clientY - d.startY) / d.rectH) * 100;
    if (Math.abs(dxPct) > 0.2 || Math.abs(dyPct) > 0.2) {
      d.moved = true;
    }

    if (d.type === 'text') {
      const nextX = Math.max(-35, Math.min(35, Math.round((d.origTextX + dxPct) * 2) / 2));
      const nextY = Math.max(-38, Math.min(38, Math.round((d.origTextY + dyPct) * 2) / 2));
      onUpdateCard({ textOffsetX: nextX, textOffsetY: nextY }, { replace: true });
    } else if (d.type === 'photo') {
      const nextX = Math.max(8, Math.min(92, Math.round((d.origPhotoX + dxPct) * 2) / 2));
      const nextY = Math.max(8, Math.min(92, Math.round((d.origPhotoY + dyPct) * 2) / 2));
      onUpdateCard({ photoX: nextX, photoY: nextY }, { replace: true });
    } else if (d.type === 'logo') {
      const nextX = Math.max(8, Math.min(92, Math.round((d.origLogoX + dxPct) * 2) / 2));
      const nextY = Math.max(6, Math.min(94, Math.round((d.origLogoY + dyPct) * 2) / 2));
      onUpdateCard({ logoX: nextX, logoY: nextY }, { replace: true });
    }
  };

  const handlePointerUp = () => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    if (d.moved && onUpdateCard) {
      // Commit a clean history checkpoint on drop
      onUpdateCard({});
    }
  };

  const renderHandle = (type, label, box) => {
    if (!box) return null;
    const isSelected = selectedElement === type;
    return (
      <div
        key={type}
        role="button"
        tabIndex={0}
        aria-label={`Geser ${label}`}
        onPointerDown={(e) => handlePointerDown(e, type)}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          left: `${box.x * 100}%`,
          top: `${box.y * 100}%`,
          width: `${box.w * 100}%`,
          height: `${box.h * 100}%`,
        }}
        className={`group absolute touch-none rounded-lg transition-colors ${
          isSelected
            ? 'ring-2 ring-electric-500 ring-offset-2 ring-offset-transparent bg-electric-500/5'
            : 'hover:ring-1.5 hover:ring-electric-400/80'
        } cursor-grab active:cursor-grabbing`}
      >
        <span
          className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-navy-900/90 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm transition-opacity ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <Move className="h-2.5 w-2.5 text-gold-400" />
          {label}
        </span>
      </div>
    );
  };

  return (
    <div
      ref={wrapRef}
      onClick={() => interactive && onSelectElement?.(null)}
      style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
      className={`relative select-none overflow-hidden rounded-xl ${
        shadow ? 'shadow-[0_24px_60px_-15px_rgba(11,27,59,0.28)]' : ''
      } ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label={`Preview kartu ucapan: ${card.title}`}
      />

      {showGuides && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-electric-400/60" />
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-electric-400/60" />
          <div className="absolute inset-[8%] rounded-md border border-dashed border-gold-400/45" />
        </div>
      )}

      {interactive && (
        <div className="absolute inset-0">
          {renderHandle('text', 'Teks Ucapan', bounds.text)}
          {card.photoUrl && renderHandle('photo', 'Foto', bounds.photo)}
          {card.logoUrl && renderHandle('logo', 'Logo', bounds.logo)}
        </div>
      )}
    </div>
  );
}
