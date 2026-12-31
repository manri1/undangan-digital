import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { LandingPage } from './components/landing/LandingPage';
import { TemplatesPage } from './components/templates/TemplatesPage';
import { CardEditor } from './components/editor/CardEditor';
import { LiveSiteEditor } from './components/live/LiveSiteEditor';
import { LiveSiteViewer } from './components/live/LiveSiteViewer';
import { PreviewModal } from './components/editor/PreviewModal';
import { DownloadModal } from './components/editor/DownloadModal';
import { ShareModal } from './components/editor/ShareModal';
import {
  TEMPLATES,
  createCardFromTemplate,
  getTemplateById,
} from './constants/templates';
import {
  LIVE_THEMES,
  createLiveSiteFromTheme,
  getLiveThemeById,
} from './constants/liveThemes';
import { useHistory } from './hooks/useHistory';
import { useToast } from './hooks/useToast';
import { generateId } from './utils/id';
import {
  deleteSavedDesign,
  getSavedDesigns,
  loadDraft,
  saveDesign,
  saveDraft,
} from './utils/storage';
import {
  deleteSavedLiveSite,
  getSavedLiveSites,
  loadLiveDraft,
  saveLiveDraft,
  saveLiveSite,
} from './utils/liveStorage';
import { parseSharedCardFromHash } from './utils/share';
import { parseLiveFromHash } from './utils/liveShare';
import {
  fetchInvitationBySlug,
  parseShortUrlParams,
} from './utils/cloudInvitations';
import { isSupabaseConfigured } from './lib/supabase';

function getInitialCard() {
  const shared = parseSharedCardFromHash();
  if (shared) {
    const base = getTemplateById(shared.templateId);
    return createCardFromTemplate(base, { ...shared, id: generateId('shared') });
  }
  const draft = loadDraft();
  if (draft && typeof draft === 'object' && draft.templateId) return draft;
  return createCardFromTemplate(TEMPLATES[0], { id: generateId('card') });
}

function getInitialLiveSite() {
  const live = parseLiveFromHash();
  if (live?.data) {
    const base = getLiveThemeById(live.data.themeId);
    return createLiveSiteFromTheme(base, { ...live.data, id: generateId('live') });
  }
  const draft = loadLiveDraft();
  if (draft && typeof draft === 'object' && draft.themeId) return draft;
  return createLiveSiteFromTheme(LIVE_THEMES[0], { id: generateId('live') });
}

export default function App() {
  const [view, setView] = useState('home'); // 'home' | 'templates' | 'editor' | 'live-editor' | 'live-preview'
  const [templateCategory, setTemplateCategory] = useState('semua');
  const [editorInitialLeftTab, setEditorInitialLeftTab] = useState('templates');

  // Static PNG/JPG Card state
  const [savedDesigns, setSavedDesigns] = useState(() => getSavedDesigns());
  const [previewCard, setPreviewCard] = useState(null);
  const [quickDownloadCard, setQuickDownloadCard] = useState(null);
  const [quickShareCard, setQuickShareCard] = useState(null);
  const {
    present: activeCard,
    set: setActiveCard,
    undo,
    redo,
    reset: resetHistory,
    canUndo,
    canRedo,
  } = useHistory(getInitialCard);

  // Interactive Indoinvite-style Live Site state
  const [savedLiveSites, setSavedLiveSites] = useState(() => getSavedLiveSites());
  const [activeLiveSite, setActiveLiveSite] = useState(getInitialLiveSite);
  const [fullscreenSite, setFullscreenSite] = useState(null);
  const [fullscreenGuest, setFullscreenGuest] = useState('');
  const [loadingCloudSite, setLoadingCloudSite] = useState(false);

  const { toast, showToast, hideToast } = useToast();

  // Open shared link automatically if ?u=slug OR #live= OR #card= present
  useEffect(() => {
    const shortParams = parseShortUrlParams();
    if (shortParams && isSupabaseConfigured) {
      setLoadingCloudSite(true);
      fetchInvitationBySlug(shortParams.slug).then((res) => {
        setLoadingCloudSite(false);
        if (res.ok && res.data) {
          const base = getLiveThemeById(res.data.themeId);
          const siteObj = createLiveSiteFromTheme(base, {
            ...res.data,
            slug: shortParams.slug,
            id: `cloud_${shortParams.slug}`,
          });
          setFullscreenSite(siteObj);
          setFullscreenGuest(shortParams.guestName || '');
          setView('live-preview');
        } else {
          showToast(
            res.error || 'Undangan tidak ditemukan atau sudah dihapus.',
            'error',
            4000
          );
        }
      });
      return;
    }

    const live = parseLiveFromHash();
    if (live?.data) {
      const base = getLiveThemeById(live.data.themeId);
      const siteObj = createLiveSiteFromTheme(base, {
        ...live.data,
        id: generateId('live'),
      });
      setFullscreenSite(siteObj);
      setFullscreenGuest(live.guestName || '');
      setView('live-preview');
      return;
    }
    const shared = parseSharedCardFromHash();
    if (shared) {
      const base = getTemplateById(shared.templateId);
      setPreviewCard(
        createCardFromTemplate(base, { ...shared, id: generateId('shared') })
      );
      showToast('Kartu ucapan bersama berhasil dibuka!', 'success');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save drafts
  useEffect(() => {
    const t = setTimeout(() => saveDraft(activeCard), 350);
    return () => clearTimeout(t);
  }, [activeCard]);

  useEffect(() => {
    const t = setTimeout(() => saveLiveDraft(activeLiveSite), 350);
    return () => clearTimeout(t);
  }, [activeLiveSite]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleNavigate = (target) => {
    if (target === 'about') {
      if (view !== 'home') {
        setView('home');
        setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    setView(target);
    scrollTop();
  };

  // Live Site handlers
  const handleUpdateLiveSite = useCallback((patch) => {
    setActiveLiveSite((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectLiveTheme = (theme) => {
    setActiveLiveSite((prev) =>
      createLiveSiteFromTheme(theme, {
        id: prev.id || generateId('live'),
        name: theme.name,
      })
    );
    setView('live-editor');
    scrollTop();
    showToast(`Tema web "${theme.name}" siap disesuaikan!`, 'success', 2200);
  };

  const handlePreviewLiveTheme = (theme, guest = 'Bapak Budi & Keluarga') => {
    setFullscreenSite(theme);
    setFullscreenGuest(guest);
    setView('live-preview');
    scrollTop();
  };

  const handleSaveLiveSite = () => {
    const res = saveLiveSite({
      ...activeLiveSite,
      id: activeLiveSite.id || generateId('live'),
    });
    if (res.ok) {
      setSavedLiveSites(res.list);
      setActiveLiveSite(res.saved);
      showToast('Undangan / kartu web berhasil disimpan!', 'success');
    } else {
      showToast(res.error, 'error');
    }
  };

  const handleDeleteSavedLive = (id) => {
    setSavedLiveSites(deleteSavedLiveSite(id));
    showToast('Undangan tersimpan dihapus', 'info');
  };

  // Static Card Studio handlers
  const handleUpdateCard = useCallback(
    (patch, options = {}) => {
      setActiveCard((prev) => {
        if (!patch || Object.keys(patch).length === 0) return { ...prev };
        return { ...prev, ...patch };
      }, options);
    },
    [setActiveCard]
  );

  const handleStartWithTemplate = (tpl, keepText = false) => {
    if (view === 'editor' && keepText) {
      setActiveCard((prev) => ({
        ...createCardFromTemplate(tpl),
        id: prev.id || generateId('card'),
        name: prev.name || tpl.name,
        eyebrow: prev.eyebrow,
        title: prev.title,
        recipient: prev.recipient,
        message: prev.message,
        sender: prev.sender,
        senderRole: prev.senderRole,
        photoUrl: prev.photoUrl,
        photoShape: prev.photoShape,
        photoSize: prev.photoSize,
        photoX: prev.photoX,
        photoY: prev.photoY,
        logoUrl: prev.logoUrl,
        logoSize: prev.logoSize,
        logoX: prev.logoX,
        logoY: prev.logoY,
        showOrg: prev.showOrg,
        orgName: prev.orgName,
        orgTagline: prev.orgTagline,
      }));
      showToast(`Template diubah ke "${tpl.name}" (teks dipertahankan)`, 'info');
      return;
    }
    const next = createCardFromTemplate(tpl, { id: generateId('card'), name: tpl.name });
    if (view === 'editor') setActiveCard(next);
    else {
      resetHistory(next);
      setEditorInitialLeftTab('templates');
      setView('editor');
      scrollTop();
    }
    showToast(`Template "${tpl.name}" siap diedit`, 'success', 2000);
  };

  const handleDuplicateTemplate = (tpl) => {
    const copy = createCardFromTemplate(tpl, {
      id: generateId('copy'),
      name: `Salinan ${tpl.name || tpl.title || 'Kartu'}`,
    });
    const res = saveDesign(copy);
    if (res.ok) {
      setSavedDesigns(res.designs);
      resetHistory(res.saved);
      setEditorInitialLeftTab('saved');
      setView('editor');
      scrollTop();
      showToast('Template diduplikasi & disimpan!', 'success');
    } else {
      showToast(res.error, 'error');
    }
  };

  const handleSaveCurrentCard = useCallback(() => {
    const res = saveDesign({
      ...activeCard,
      id: activeCard.id || generateId('card'),
      name: activeCard.name || activeCard.title || 'Kartu Ucapan',
    });
    if (res.ok) {
      setSavedDesigns(res.designs);
      setActiveCard(res.saved, { replace: true });
      showToast('Desain kartu disimpan di perangkat Anda!', 'success');
    } else {
      showToast(res.error, 'error');
    }
  }, [activeCard, setActiveCard, showToast]);

  const handleDuplicateCurrentCard = () => {
    const res = saveDesign({
      ...activeCard,
      id: generateId('copy'),
      name: `Salinan ${activeCard.name || activeCard.title || 'Kartu'}`,
    });
    if (res.ok) {
      setSavedDesigns(res.designs);
      setActiveCard(res.saved);
      showToast('Desain diduplikasi!', 'success');
    } else {
      showToast(res.error, 'error');
    }
  };

  const handleResetCurrentCard = () => {
    const base = getTemplateById(activeCard.templateId);
    setActiveCard(createCardFromTemplate(base, { id: activeCard.id || generateId('card'), name: base.name }));
    showToast('Desain direset ke awal template (bisa di-Undo)', 'info');
  };

  const showChrome = view === 'home' || view === 'templates';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-navy-900">
      {showChrome && (
        <Navbar
          activeView={view}
          onNavigate={handleNavigate}
          savedCount={savedLiveSites.length + savedDesigns.length}
        />
      )}

      {view === 'home' && (
        <>
          <LandingPage
            onStartLiveCreate={() => handleNavigate('live-editor')}
            onUseLiveTheme={handleSelectLiveTheme}
            onPreviewLiveTheme={handlePreviewLiveTheme}
            onStartPosterCreate={() => handleNavigate('editor')}
            onUseTemplate={(tpl) => handleStartWithTemplate(tpl, false)}
            onSelectCategory={(cat) => {
              setTemplateCategory(cat);
              handleNavigate('templates');
            }}
            onOpenTemplates={() => {
              setTemplateCategory('semua');
              handleNavigate('templates');
            }}
            onToast={showToast}
          />
          <Footer
            onNavigate={handleNavigate}
            onSelectCategory={(cat) => {
              setTemplateCategory(cat);
              handleNavigate('templates');
            }}
          />
        </>
      )}

      {view === 'templates' && (
        <>
          <TemplatesPage
            initialCategory={templateCategory}
            onUseTemplate={(tpl) => handleStartWithTemplate(tpl, false)}
            onDuplicateTemplate={handleDuplicateTemplate}
            onPreviewCard={(tpl) => setPreviewCard(tpl)}
          />
          <Footer
            onNavigate={handleNavigate}
            onSelectCategory={(cat) => {
              setTemplateCategory(cat);
              handleNavigate('templates');
            }}
          />
        </>
      )}

      {view === 'live-editor' && (
        <LiveSiteEditor
          site={activeLiveSite}
          onUpdateSite={handleUpdateLiveSite}
          onSelectTheme={handleSelectLiveTheme}
          onSave={handleSaveLiveSite}
          savedSites={savedLiveSites}
          onLoadSaved={(item) => {
            setActiveLiveSite(item);
            showToast(`Membuka "${item.name || item.headline}"`, 'info');
          }}
          onDeleteSaved={handleDeleteSavedLive}
          onOpenFullscreen={(guest) => handlePreviewLiveTheme(activeLiveSite, guest)}
          onSwitchToPosterStudio={() => handleNavigate('editor')}
          onBack={() => handleNavigate('home')}
          onToast={showToast}
        />
      )}

      {view === 'live-preview' && fullscreenSite && (
        <LiveSiteViewer
          site={fullscreenSite}
          guestName={fullscreenGuest}
          embedded={false}
          onCloseFullscreen={() => {
            if (
              window.location.hash.startsWith('#live=') ||
              window.location.search.includes('u=')
            ) {
              history.replaceState(null, '', window.location.pathname);
            }
            setView('home');
          }}
          onEditSite={() => handleSelectLiveTheme(fullscreenSite)}
          onToast={showToast}
        />
      )}

      {view === 'editor' && (
        <CardEditor
          card={activeCard}
          onUpdateCard={handleUpdateCard}
          onSelectTemplate={handleStartWithTemplate}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          onSave={handleSaveCurrentCard}
          onDuplicate={handleDuplicateCurrentCard}
          onReset={handleResetCurrentCard}
          savedDesigns={savedDesigns}
          onLoadSaved={(item) => {
            resetHistory(item);
            setView('editor');
            showToast(`Membuka "${item.name || item.title}"`, 'info');
          }}
          onDuplicateSaved={handleDuplicateTemplate}
          onDeleteSaved={(id) => {
            setSavedDesigns(deleteSavedDesign(id));
            showToast('Desain tersimpan dihapus', 'info');
          }}
          onBack={() => handleNavigate('home')}
          onToast={showToast}
          initialLeftTab={editorInitialLeftTab}
        />
      )}

      <PreviewModal
        open={Boolean(previewCard)}
        onClose={() => setPreviewCard(null)}
        card={previewCard}
        closeLabel="Tutup"
        onEdit={() => {
          if (previewCard) handleStartWithTemplate(previewCard, false);
        }}
        onDownload={() => {
          setQuickDownloadCard(previewCard);
          setPreviewCard(null);
        }}
        onShare={() => {
          setQuickShareCard(previewCard);
          setPreviewCard(null);
        }}
      />

      <DownloadModal
        open={Boolean(quickDownloadCard)}
        onClose={() => setQuickDownloadCard(null)}
        card={quickDownloadCard}
        onSuccess={(msg) => showToast(msg, 'success')}
        onError={(msg) => showToast(msg, 'error')}
      />

      <ShareModal
        open={Boolean(quickShareCard)}
        onClose={() => setQuickShareCard(null)}
        card={quickShareCard}
        onToast={showToast}
        onDownload={() => {
          setQuickDownloadCard(quickShareCard);
          setQuickShareCard(null);
        }}
      />

      {loadingCloudSite && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-navy-950 text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-gold-500/30 border-t-gold-400" />
          <p className="mt-4 text-sm font-semibold text-gold-300">
            Membuka undangan digital...
          </p>
        </div>
      )}

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
