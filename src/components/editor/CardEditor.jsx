import React, { useEffect, useState } from 'react';
import {
  FolderHeart,
  Image as ImageIcon,
  LayoutTemplate,
  Move,
  Palette,
  Sparkles,
  Type,
  Wand2,
  X,
} from 'lucide-react';
import { CardCanvas } from '../card/CardCanvas';
import { EditorToolbar } from './EditorToolbar';
import {
  ElementsTabContent,
  LeftPanel,
  SavedTabContent,
  TemplateTabContent,
} from './LeftPanel';
import {
  BackgroundTabContent,
  ColorTabContent,
  RightPanel,
  StyleTabContent,
  TextTabContent,
} from './RightPanel';
import { PreviewModal } from './PreviewModal';
import { DownloadModal } from './DownloadModal';
import { ShareModal } from './ShareModal';
import { FORMAT_MAP } from '../../constants/cardConfig';

const MOBILE_TABS = [
  { id: 'text', label: 'Teks', icon: Type },
  { id: 'templates', label: 'Template', icon: LayoutTemplate },
  { id: 'elements', label: 'Elemen', icon: Sparkles },
  { id: 'style', label: 'Font', icon: Wand2 },
  { id: 'color', label: 'Warna', icon: Palette },
  { id: 'bg', label: 'Latar', icon: ImageIcon },
  { id: 'saved', label: 'Simpan', icon: FolderHeart },
];

export function CardEditor({
  card,
  onUpdateCard,
  onSelectTemplate,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onDuplicate,
  onReset,
  savedDesigns,
  onLoadSaved,
  onDuplicateSaved,
  onDeleteSaved,
  onBack,
  onToast,
  initialLeftTab = 'templates',
}) {
  const [leftTab, setLeftTab] = useState(initialLeftTab);
  const [rightTab, setRightTab] = useState('text');
  const [mobileSheetTab, setMobileSheetTab] = useState(null);
  const [keepText, setKeepText] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showGuides, setShowGuides] = useState(false);
  const [selectedElement, setSelectedElement] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    setLeftTab(initialLeftTab);
  }, [initialLeftTab]);

  // Keyboard shortcuts for Undo / Redo / Save
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isInput) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        onRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onUndo, onRedo, onSave]);

  const handleApplyTemplate = (tpl) => {
    onSelectTemplate(tpl, keepText);
    if (mobileSheetTab === 'templates') {
      setMobileSheetTab(null);
    }
  };

  const fmt = FORMAT_MAP[card.format] || FORMAT_MAP.square;

  const canvasMaxWidthClass =
    card.format === 'landscape'
      ? 'w-full max-w-[660px]'
      : card.format === 'story'
        ? 'w-full max-w-[310px]'
        : card.format === 'portrait'
          ? 'w-full max-w-[420px]'
          : 'w-full max-w-[490px]';

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col bg-slate-100 lg:overflow-hidden">
      <EditorToolbar
        card={card}
        onBack={onBack}
        onUpdateName={(name) => onUpdateCard({ name }, { replace: true })}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
        zoom={zoom}
        onZoomChange={setZoom}
        showGuides={showGuides}
        onToggleGuides={() => setShowGuides((g) => !g)}
        onSave={onSave}
        onDuplicate={onDuplicate}
        onReset={onReset}
        onPreview={() => setPreviewOpen(true)}
        onDownload={() => setDownloadOpen(true)}
        onShare={() => setShareOpen(true)}
      />

      {/* Main 3-column workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Panel (Desktop) */}
        <LeftPanel
          activeTab={leftTab}
          onTabChange={setLeftTab}
          card={card}
          onSelectTemplate={handleApplyTemplate}
          keepText={keepText}
          onToggleKeepText={setKeepText}
          onUpdateCard={onUpdateCard}
          savedDesigns={savedDesigns}
          onLoadSaved={onLoadSaved}
          onDuplicateSaved={onDuplicateSaved}
          onDeleteSaved={onDeleteSaved}
          onToast={onToast}
        />

        {/* Center Canvas Area */}
        <main className="canvas-backdrop custom-scroll relative flex flex-1 flex-col items-center justify-center overflow-auto px-4 pb-24 pt-6 lg:p-8">
          {/* Quick format badge & drag hint */}
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-navy-900 shadow-xs backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-gold-500" />
              {fmt.label} • {fmt.width}×{fmt.height} px
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-electric-100 bg-electric-50/90 px-3 py-1 text-[11px] font-medium text-electric-700">
              <Move className="h-3 w-3" />
              Seret teks, foto, atau logo langsung di kartu
            </span>
          </div>

          {/* Scaled Card Container */}
          <div
            className={`${canvasMaxWidthClass} transition-transform duration-200`}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center top',
            }}
          >
            <CardCanvas
              card={card}
              interactive
              showGuides={showGuides}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
              onUpdateCard={onUpdateCard}
              scale={0.85}
            />
          </div>
        </main>

        {/* Right Panel (Desktop) */}
        <RightPanel
          activeTab={rightTab}
          onTabChange={setRightTab}
          card={card}
          onUpdateCard={onUpdateCard}
          onToast={onToast}
        />
      </div>

      {/* Mobile Bottom Navigation Tabs */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
        <div className="custom-scroll flex items-center gap-1 overflow-x-auto px-2 py-1.5">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mobileSheetTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setMobileSheetTab((cur) => (cur === tab.id ? null : tab.id))
                }
                className={`flex min-w-[60px] flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-bold transition ${
                  active
                    ? 'bg-electric-50 text-electric-700'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer Sheet */}
      {mobileSheetTab && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end lg:hidden">
          <div
            className="flex-1 bg-navy-950/35 backdrop-blur-[1px]"
            onClick={() => setMobileSheetTab(null)}
          />
          <div className="animate-fade-in-up flex max-h-[62vh] flex-col rounded-t-3xl border-t border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-bold text-navy-900">
                {MOBILE_TABS.find((t) => t.id === mobileSheetTab)?.label}
              </h3>
              <button
                type="button"
                onClick={() => setMobileSheetTab(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                aria-label="Tutup panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="custom-scroll overflow-y-auto px-4 pb-8 pt-4">
              {mobileSheetTab === 'templates' && (
                <TemplateTabContent
                  card={card}
                  onSelectTemplate={handleApplyTemplate}
                  keepText={keepText}
                  onToggleKeepText={setKeepText}
                />
              )}
              {mobileSheetTab === 'elements' && (
                <ElementsTabContent
                  card={card}
                  onUpdateCard={onUpdateCard}
                  onToast={onToast}
                />
              )}
              {mobileSheetTab === 'saved' && (
                <SavedTabContent
                  savedDesigns={savedDesigns}
                  onLoadSaved={(item) => {
                    onLoadSaved(item);
                    setMobileSheetTab(null);
                  }}
                  onDuplicateSaved={onDuplicateSaved}
                  onDeleteSaved={onDeleteSaved}
                />
              )}
              {mobileSheetTab === 'text' && (
                <TextTabContent card={card} onUpdateCard={onUpdateCard} />
              )}
              {mobileSheetTab === 'style' && (
                <StyleTabContent card={card} onUpdateCard={onUpdateCard} />
              )}
              {mobileSheetTab === 'color' && (
                <ColorTabContent card={card} onUpdateCard={onUpdateCard} />
              )}
              {mobileSheetTab === 'bg' && (
                <BackgroundTabContent
                  card={card}
                  onUpdateCard={onUpdateCard}
                  onToast={onToast}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <PreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        card={card}
        onDownload={() => setDownloadOpen(true)}
        onShare={() => setShareOpen(true)}
      />

      <DownloadModal
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        card={card}
        onSuccess={(msg) => onToast?.(msg, 'success')}
        onError={(msg) => onToast?.(msg, 'error')}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        card={card}
        onToast={onToast}
        onDownload={() => setDownloadOpen(true)}
      />
    </div>
  );
}
