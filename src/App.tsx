import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CommandPalette } from './components/CommandPalette';
import { DiscussionView } from './components/DiscussionView';
import { DynamicStudyPill } from './components/DynamicStudyPill';
import { ImportExportModal } from './components/ImportExportModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ScheduleView } from './components/ScheduleView';
import { SharedQuizModal } from './components/SharedQuizModal';
import { NavTab, SidebarRail } from './components/SidebarRail';
import { SubjectDetailView } from './components/SubjectDetailView';
import { SubjectsView } from './components/SubjectsView';
import { TipsView } from './components/TipsView';
import { TopBar } from './components/TopBar';
import { SUBJECTS_BY_SLUG } from './data/subjects';
import { decodeSharedQuizParam } from './lib/share';
import {
  addImportedPack,
  appendQuizHistory,
  loadProgress,
  mergeImportedContent,
  removeImportedPack,
  saveProgress
} from './lib/storage';
import {
  deleteCommunityItem,
  deleteOwnedCommunityItem,
  fetchCommunityItems,
  isSupabaseConfigured,
  subscribeCommunityChanges
} from './lib/supabase';
import { getActivePackId, getResolvedSubject, getSubjectPacks } from './lib/subjectUtils';
import {
  Chapter,
  ClassId,
  CommunityItem,
  KisiKisiItem,
  MaterialPack,
  QuizHistoryEntry,
  QuizQuestion,
  SharedQuizPayload,
  SubjectSlug,
  UserProgress
} from './types';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<NavTab>('schedule');
  const [activeSubjectSlug, setActiveSubjectSlug] = useState<SubjectSlug | null>(null);
  const [subjectInitialTab, setSubjectInitialTab] = useState<'kisi' | 'materi' | 'kuis'>('kisi');
  const [communityItems, setCommunityItems] = useState<CommunityItem[]>([]);
  const [loadingCommunity, setLoadingCommunity] = useState(false);
  const [communityError, setCommunityError] = useState('');

  const [cmdOpen, setCmdOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importTargetSlug, setImportTargetSlug] = useState<SubjectSlug>('bahasa-indonesia');
  const [sharedPayload, setSharedPayload] = useState<SharedQuizPayload | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 4200);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  const refreshCommunity = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoadingCommunity(true);
    const res = await fetchCommunityItems();
    setLoadingCommunity(false);
    if (res.error) {
      setCommunityError(res.error);
    } else {
      setCommunityError('');
      setCommunityItems(res.items);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void refreshCommunity();
    const unsubscribe = subscribeCommunityChanges(() => {
      void refreshCommunity();
    });
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshCommunity();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshCommunity();
      }
    }, 30000);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.clearInterval(intervalId);
    };
  }, [refreshCommunity]);

  useEffect(() => {
    if (activeSubjectSlug && isSupabaseConfigured) {
      void refreshCommunity();
    }
  }, [activeSubjectSlug, refreshCommunity]);

  // Keep Crisp Light Mode active and persist progress
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    saveProgress(progress);
  }, [progress]);

  // Parse ?sharedQuiz=... from URL on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get('sharedQuiz');
    if (encoded) {
      const decoded = decodeSharedQuizParam(encoded);
      if (decoded) setSharedPayload(decoded);
    }
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectClass = (cls: ClassId) => {
    setProgress((p) => ({ ...p, selectedClass: cls }));
    if (activeSubjectSlug) {
      const subj = SUBJECTS_BY_SLUG[activeSubjectSlug];
      if (subj && !subj.classes.includes(cls)) {
        setActiveSubjectSlug(null);
      }
    }
  };

  const handleOpenSubject = (
    slug: SubjectSlug,
    tab: 'kisi' | 'materi' | 'kuis' = 'kisi'
  ) => {
    setActiveSubjectSlug(slug);
    setSubjectInitialTab(tab);
    setActiveTab('subjects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleKisi = (kisiId: string) => {
    setProgress((p) => {
      const exists = p.checkedKisiIds.includes(kisiId);
      return {
        ...p,
        checkedKisiIds: exists
          ? p.checkedKisiIds.filter((id) => id !== kisiId)
          : [...p.checkedKisiIds, kisiId]
      };
    });
  };

  const handleToggleBookmark = (slug: SubjectSlug) => {
    setProgress((p) => {
      const exists = p.bookmarkedSlugs.includes(slug);
      return {
        ...p,
        bookmarkedSlugs: exists
          ? p.bookmarkedSlugs.filter((s) => s !== slug)
          : [...p.bookmarkedSlugs, slug]
      };
    });
  };

  const handleTogglePin = (slug: SubjectSlug) => {
    setProgress((p) => {
      const exists = p.pinnedSlugs.includes(slug);
      const next = exists
        ? p.pinnedSlugs.filter((s) => s !== slug)
        : [slug, ...p.pinnedSlugs].slice(0, 3);
      return { ...p, pinnedSlugs: next };
    });
  };

  const handleToggleH1Item = (itemId: string) => {
    setProgress((p) => {
      const exists = p.h1Checklist.includes(itemId);
      return {
        ...p,
        h1Checklist: exists
          ? p.h1Checklist.filter((id) => id !== itemId)
          : [...p.h1Checklist, itemId]
      };
    });
  };

  const handleRecordQuizResult = (entry: QuizHistoryEntry) => {
    setProgress((p) => ({
      ...p,
      quizHistory: appendQuizHistory(p.quizHistory, entry)
    }));
  };

  const handleImportToSubject = (
    slug: SubjectSlug,
    incoming: {
      chapters?: Chapter[];
      quizzes?: QuizQuestion[];
      kisiKisi?: KisiKisiItem[];
    }
  ) => {
    setProgress((p) => ({
      ...p,
      importedContent: mergeImportedContent(p.importedContent, slug, incoming)
    }));
  };

  const handleSaveMaterialPack = (pack: MaterialPack) => {
    setProgress((p) => ({
      ...p,
      importedPacks: addImportedPack(p.importedPacks, pack),
      selectedPackBySubject: {
        ...(p.selectedPackBySubject || {}),
        [pack.subjectSlug]: pack.id
      }
    }));
  };

  const handleDeleteLocalPack = (slug: SubjectSlug, packId: string) => {
    setProgress((p) => {
      const nextPacks = removeImportedPack(p.importedPacks, slug, packId);
      const nextSelected = { ...(p.selectedPackBySubject || {}) };
      if (nextSelected[slug] === packId) {
        delete nextSelected[slug];
      }
      return {
        ...p,
        importedPacks: nextPacks,
        selectedPackBySubject: nextSelected
      };
    });
  };

  const handleSelectPack = (slug: SubjectSlug, packId: string) => {
    setProgress((p) => ({
      ...p,
      selectedPackBySubject: {
        ...(p.selectedPackBySubject || {}),
        [slug]: packId
      }
    }));
  };

  const handleRecordOwnedCommunityId = (id: string) => {
    if (!id) return;
    setProgress((p) => {
      const prev = p.ownedCommunityIds || [];
      if (prev.includes(id)) return p;
      return {
        ...p,
        ownedCommunityIds: [id, ...prev]
      };
    });
  };

  const handleDeleteCommunityPack = async (slug: SubjectSlug, packId: string) => {
    const rawId = packId.replace(/^community-/, '');
    const isOwned = (progress.ownedCommunityIds || []).includes(rawId);

    let ok = false;
    let errMsg = '';

    if (isOwned) {
      const confirmed = window.confirm(
        'Tarik dan hapus kiriman ini dari Bank Komunitas? Semua teman tidak akan melihat materi ini lagi.'
      );
      if (!confirmed) return;
      const res = await deleteOwnedCommunityItem(rawId);
      ok = res.ok;
      errMsg = res.error || '';
    } else {
      const passcode = window.prompt(
        'Masukkan Admin Passcode untuk menghapus kiriman komunitas ini dari server:'
      );
      if (!passcode || !passcode.trim()) return;
      const res = await deleteCommunityItem(rawId, passcode.trim());
      ok = res.ok;
      errMsg = res.error || '';
    }

    if (!ok) {
      showToast(errMsg || 'Gagal menghapus kiriman dari Bank Komunitas.');
      return;
    }

    setCommunityItems((prev) => prev.filter((item) => item.id !== rawId));
    setProgress((p) => {
      const nextSelected = { ...(p.selectedPackBySubject || {}) };
      if (nextSelected[slug] === packId) {
        delete nextSelected[slug];
      }
      return {
        ...p,
        ownedCommunityIds: (p.ownedCommunityIds || []).filter((id) => id !== rawId),
        selectedPackBySubject: nextSelected
      };
    });
    void refreshCommunity();
    showToast('Kiriman berhasil ditarik dan dihapus dari komunitas.');
  };

  const handleChangeChatDisplayName = (name: string) => {
    setProgress((p) => ({
      ...p,
      chatDisplayName: name
    }));
  };

  const handleRecordOwnedDiscussionId = (id: string) => {
    if (!id) return;
    setProgress((p) => {
      const prev = p.ownedDiscussionIds || [];
      if (prev.includes(id)) return p;
      return {
        ...p,
        ownedDiscussionIds: [id, ...prev.slice(0, 199)]
      };
    });
  };

  const handleRemoveOwnedDiscussionId = (id: string) => {
    setProgress((p) => ({
      ...p,
      ownedDiscussionIds: (p.ownedDiscussionIds || []).filter((item) => item !== id)
    }));
  };

  const handleAcceptSharedQuiz = (payload: SharedQuizPayload) => {
    const newPack: MaterialPack = {
      id: `shared-${Date.now()}`,
      origin: 'local',
      subjectSlug: payload.subjectSlug,
      title: payload.title || `Paket ${payload.subjectSlug}`,
      authorName: payload.author || 'Teman',
      classId: payload.classId,
      roleNote: payload.roleNote,
      createdAt: new Date().toISOString(),
      kisiKisi: payload.kisiKisi || [],
      chapters: payload.chapters || [],
      quizzes: payload.quizzes || []
    };
    handleSaveMaterialPack(newPack);
    const url = new URL(window.location.href);
    url.searchParams.delete('sharedQuiz');
    window.history.replaceState({}, '', url.toString());
    setSharedPayload(null);
    const bestTab =
      newPack.kisiKisi.length > 0
        ? 'kisi'
        : newPack.chapters.length > 0
          ? 'materi'
          : 'kuis';
    handleOpenSubject(payload.subjectSlug, bestTab);
  };

  const rawActiveSubject = activeSubjectSlug ? SUBJECTS_BY_SLUG[activeSubjectSlug] : null;
  const activeSubject = rawActiveSubject
    ? getResolvedSubject(rawActiveSubject, progress, communityItems)
    : null;
  const activeSubjectPacks = rawActiveSubject
    ? getSubjectPacks(rawActiveSubject, progress, communityItems)
    : [];
  const activeSubjectPackId = rawActiveSubject
    ? getActivePackId(rawActiveSubject, progress, communityItems)
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EE] text-[#23171A]">
      <TopBar
        selectedClass={progress.selectedClass}
        onSelectClass={handleSelectClass}
        onOpenCommandPalette={() => setCmdOpen(true)}
      />

      {/* Dynamic Study Pill (Floating Dynamic Island Capsule) */}
      <DynamicStudyPill
        selectedClass={progress.selectedClass}
        progress={progress}
        communityItems={communityItems}
        activeSubjectSlug={activeSubjectSlug}
        onOpenSubject={(slug) => handleOpenSubject(slug, 'kisi')}
      />

      <div className="flex-1 flex w-full">
        <SidebarRail
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setActiveSubjectSlug(null);
          }}
          onOpenImportModal={() => {
            setImportTargetSlug(activeSubjectSlug || 'bahasa-indonesia');
            setImportModalOpen(true);
          }}
        />

        <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 pb-24 md:pb-10">
          <motion.div
            key={activeSubject ? `subj-${activeSubject.slug}` : activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            {activeSubject ? (
              <SubjectDetailView
                subject={activeSubject}
                selectedClass={progress.selectedClass}
                progress={progress}
                initialTab={subjectInitialTab}
                packs={activeSubjectPacks}
                activePackId={activeSubjectPackId}
                onSelectPack={handleSelectPack}
                onDeleteLocalPack={handleDeleteLocalPack}
                ownedCommunityIds={progress.ownedCommunityIds || []}
                onDeleteCommunityPack={(slug, packId) => void handleDeleteCommunityPack(slug, packId)}
                onRefreshCommunity={isSupabaseConfigured ? () => void refreshCommunity() : undefined}
                loadingCommunity={loadingCommunity}
                communityError={communityError}
                onBack={() => setActiveSubjectSlug(null)}
                onToggleKisi={handleToggleKisi}
                onToggleBookmark={handleToggleBookmark}
                onTogglePin={handleTogglePin}
                onRecordQuizResult={handleRecordQuizResult}
                onOpenImportModal={(slug) => {
                  setImportTargetSlug(slug);
                  setImportModalOpen(true);
                }}
              />
            ) : activeTab === 'schedule' ? (
              <ScheduleView
                selectedClass={progress.selectedClass}
                progress={progress}
                communityItems={communityItems}
                onOpenSubject={(slug, tab) => handleOpenSubject(slug, tab || 'kisi')}
              />
            ) : activeTab === 'subjects' ? (
              <SubjectsView
                selectedClass={progress.selectedClass}
                progress={progress}
                communityItems={communityItems}
                onOpenSubject={(slug) => handleOpenSubject(slug, 'kisi')}
                onTogglePin={handleTogglePin}
              />
            ) : activeTab === 'discussion' ? (
              <DiscussionView
                selectedClass={progress.selectedClass}
                chatDisplayName={progress.chatDisplayName || ''}
                ownedDiscussionIds={progress.ownedDiscussionIds || []}
                onChangeDisplayName={handleChangeChatDisplayName}
                onRecordOwnedMessageId={handleRecordOwnedDiscussionId}
                onRemoveOwnedMessageId={handleRemoveOwnedDiscussionId}
                onToast={showToast}
              />
            ) : (
              <TipsView
                checkedH1Ids={progress.h1Checklist}
                onToggleH1Item={handleToggleH1Item}
              />
            )}
          </motion.div>
        </main>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setActiveSubjectSlug(null);
        }}
        onOpenSearch={() => setCmdOpen(true)}
      />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        selectedClass={progress.selectedClass}
        progress={progress}
        communityItems={communityItems}
        onOpenSubject={(slug, tab) => handleOpenSubject(slug, tab)}
      />

      <ImportExportModal
        open={importModalOpen}
        defaultSubjectSlug={importTargetSlug}
        progress={progress}
        onClose={() => setImportModalOpen(false)}
        onImportToSubject={handleImportToSubject}
        onSaveMaterialPack={handleSaveMaterialPack}
        onRecordOwnedCommunityId={handleRecordOwnedCommunityId}
        onCommunityChanged={refreshCommunity}
        onSuccessToast={showToast}
        onReplaceProgress={(next) => setProgress(next)}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 max-w-sm rounded-2xl border border-[#C1DFCB] bg-[#EBF4EE] text-[#1F5E3B] shadow-xl px-4 py-3 text-xs font-semibold flex items-center gap-2"
        >
          <span>✓</span>
          <span>{toastMsg}</span>
        </div>
      )}

      <SharedQuizModal
        payload={sharedPayload}
        onClose={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('sharedQuiz');
          window.history.replaceState({}, '', url.toString());
          setSharedPayload(null);
        }}
        onAcceptAndStart={handleAcceptSharedQuiz}
      />
    </div>
  );
};

export default App;
