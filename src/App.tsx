import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  Home,
  RotateCcw,
  Search,
  Settings,
  Star,
  Target,
  WifiOff,
  X,
} from 'lucide-react';
import type { AppSettings, BeforeInstallPromptEvent, Exercise, QuickTab } from './types';
import type { BodyGender, BodySide } from './data/bodyMapPaths';
import {
  SUB_TARGETS,
  getEquipmentShortZh,
  getSubTargetShortZh,
  getTargetShortZh,
  getWholeTargetLabel,
} from './data/taxonomy';
import {
  buildSearchIndex,
  filterAndRankExercises,
  findAlternatives,
  getSortedEquipments,
  getSortedTargets,
} from './utils/search';
import { BodyMapHome } from './components/BodyMapHome';
import { ExerciseListCard } from './components/ExerciseListCard';
import { FilterSheet } from './components/FilterSheet';
import { ExerciseDetailSheet } from './components/ExerciseDetailSheet';
import { AlternativeSheet } from './components/AlternativeSheet';
import { RestTimerPill } from './components/RestTimerPill';
import { SettingsSheet } from './components/SettingsSheet';

const STORAGE_FAVS = 'gymdex_favs_v1';
const STORAGE_RECENT = 'gymdex_recent_v1';
const STORAGE_SETTINGS = 'gymdex_settings_v1';
const STORAGE_GENDER = 'gymdex_gender_v1';

const DEFAULT_SETTINGS: AppSettings = {
  darkBlendMedia: true,
  stepLang: 'zh',
  rapidApiKey: '',
  rapidApiResolution: '360',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Primary View Mode: MuscleWiki-style interactive Body Map Home vs Exercise List
  const [viewMode, setViewMode] = useState<'bodymap' | 'list'>('bodymap');
  const [gender, setGender] = useState<BodyGender>(() =>
    loadJson<BodyGender>(STORAGE_GENDER, 'male')
  );
  const [bodySide, setBodySide] = useState<BodySide>('front');

  // Filters & Search (Target + Sub-Target + Equipment + Fuzzy Search)
  const [target, setTarget] = useState<string | null>(null);
  const [subTarget, setSubTarget] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [quickTab, setQuickTab] = useState<QuickTab>('all');

  // Persisted user data (no login required!)
  const [favorites, setFavorites] = useState<string[]>(() => loadJson<string[]>(STORAGE_FAVS, []));
  const [recentIds, setRecentIds] = useState<string[]>(() => loadJson<string[]>(STORAGE_RECENT, []));
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<AppSettings>>(STORAGE_SETTINGS, {}),
  }));

  // Drawers & Modals
  const [filterSheet, setFilterSheet] = useState<'target' | 'equipment' | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [previousExercise, setPreviousExercise] = useState<Exercise | null>(null);
  const [altSheetOpen, setAltSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Online / PWA Install
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Incremental list rendering for 60fps Android/iOS scrolling
  const [visibleCount, setVisibleCount] = useState(40);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch local bundled exercises dataset (precached by Service Worker)
  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/exercises.min.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Exercise[]>;
      })
      .then((data) => {
        if (!active) return;
        setExercises(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : '無法讀取動作資料庫');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Online / offline status, persistent storage request, & Android PWA install prompt capture
  useEffect(() => {
    if (navigator.storage && 'persist' in navigator.storage) {
      navigator.storage.persist().catch(() => {});
    }
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Persist favorites, recent, settings, gender
  useEffect(() => {
    localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT, JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_GENDER, JSON.stringify(gender));
  }, [gender]);

  // Android physical/gesture Back button closes layers cleanly instead of exiting PWA
  useEffect(() => {
    const onPopState = () => {
      if (altSheetOpen) {
        setAltSheetOpen(false);
      } else if (selectedExercise) {
        setSelectedExercise(null);
        setPreviousExercise(null);
      } else if (filterSheet) {
        setFilterSheet(null);
      } else if (settingsOpen) {
        setSettingsOpen(false);
      } else if (viewMode === 'list') {
        setViewMode('bodymap');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [altSheetOpen, selectedExercise, filterSheet, settingsOpen, viewMode]);

  const pushModalHistory = useCallback(() => {
    window.history.pushState({ gymdexModal: true }, '');
  }, []);

  // Pre-build search index once
  const searchIndex = useMemo(() => buildSearchIndex(exercises), [exercises]);
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const recentSet = useMemo(() => new Set(recentIds), [recentIds]);

  const activeOnlyIds = useMemo(() => {
    if (quickTab === 'favorites') return favoriteSet;
    if (quickTab === 'recent') return recentSet;
    return null;
  }, [quickTab, favoriteSet, recentSet]);

  // Body Map live muscle & sub-muscle counts (respects selected equipment!)
  const bodyMapStats = useMemo(() => {
    const counts = new Map<string, number>();
    const subCounts = new Map<string, number>();
    let total = 0;
    for (const ex of exercises) {
      if (equipment && ex.eq !== equipment) continue;
      counts.set(ex.tg, (counts.get(ex.tg) ?? 0) + 1);
      if (ex.sub) subCounts.set(ex.sub, (subCounts.get(ex.sub) ?? 0) + 1);
      total++;
    }
    return { counts, subCounts, total };
  }, [exercises, equipment]);

  // Main filtered results for List view (Favorites first, then Popular & Effective -> Obscure)
  const filteredExercises = useMemo(() => {
    return filterAndRankExercises(searchIndex, {
      target,
      subTarget,
      equipment,
      query,
      favoriteIds: favoriteSet,
      onlyIds: activeOnlyIds,
      recentOrder: quickTab === 'recent' ? recentIds : null,
    });
  }, [searchIndex, target, subTarget, equipment, query, favoriteSet, activeOnlyIds, quickTab, recentIds]);

  // Smart Global Fallback: if user typed a query and got 0 matches under current filter, search across ALL 1,324 exercises!
  const globalSearchFallback = useMemo(() => {
    if (filteredExercises.length > 0 || !query.trim()) return [];
    if (!target && !subTarget && !equipment && quickTab === 'all') return [];
    return filterAndRankExercises(searchIndex, {
      target: null,
      subTarget: null,
      equipment: null,
      query,
      favoriteIds: favoriteSet,
    });
  }, [filteredExercises.length, query, target, subTarget, equipment, quickTab, searchIndex, favoriteSet]);

  // Cross-filtered counts for Target & Sub-Target drawer
  const targetDrawerData = useMemo(() => {
    const base = filterAndRankExercises(searchIndex, {
      target: null,
      subTarget: null,
      equipment,
      query: viewMode === 'bodymap' ? '' : query,
      onlyIds: viewMode === 'bodymap' ? null : activeOnlyIds,
    });
    const counts = new Map<string, number>();
    const subCounts = new Map<string, number>();
    for (const ex of base) {
      counts.set(ex.tg, (counts.get(ex.tg) ?? 0) + 1);
      if (ex.sub) subCounts.set(ex.sub, (subCounts.get(ex.sub) ?? 0) + 1);
    }
    return { items: getSortedTargets(counts), subCounts, total: base.length };
  }, [searchIndex, equipment, query, activeOnlyIds, viewMode]);

  // Cross-filtered counts for Equipment drawer
  const equipDrawerData = useMemo(() => {
    const base = filterAndRankExercises(searchIndex, {
      target: viewMode === 'bodymap' ? null : target,
      subTarget: viewMode === 'bodymap' ? null : subTarget,
      equipment: null,
      query: viewMode === 'bodymap' ? '' : query,
      onlyIds: viewMode === 'bodymap' ? null : activeOnlyIds,
    });
    const counts = new Map<string, number>();
    for (const ex of base) counts.set(ex.eq, (counts.get(ex.eq) ?? 0) + 1);
    return { items: getSortedEquipments(counts), total: base.length };
  }, [searchIndex, target, subTarget, query, activeOnlyIds, viewMode]);

  // Alternative count for currently open exercise
  const currentAltCount = useMemo(() => {
    if (!selectedExercise) return 0;
    return findAlternatives(exercises, selectedExercise).items.length;
  }, [exercises, selectedExercise]);

  // Reset scroll and pagination when filters or view change
  useEffect(() => {
    setVisibleCount(40);
    listContainerRef.current?.scrollTo({ top: 0 });
  }, [target, subTarget, equipment, query, quickTab, viewMode]);

  // Infinite scroll sentinel
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || viewMode !== 'list') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 40, filteredExercises.length));
        }
      },
      { rootMargin: '280px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [filteredExercises.length, viewMode]);

  const recordRecent = useCallback((id: string) => {
    setRecentIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 30));
  }, []);

  const enterListView = useCallback(
    (opts?: {
      target?: string | null;
      subTarget?: string | null;
      quickTab?: QuickTab;
      focusSearch?: boolean;
      clearQuery?: boolean;
    }) => {
      if (viewMode === 'bodymap') {
        pushModalHistory();
      }
      if (opts && 'target' in opts) setTarget(opts.target ?? null);
      if (opts && 'subTarget' in opts) setSubTarget(opts.subTarget ?? null);
      else if (opts && 'target' in opts) setSubTarget(null);
      if (opts?.quickTab) setQuickTab(opts.quickTab);
      if (opts?.clearQuery) setQuery('');
      setViewMode('list');
      if (opts?.focusSearch) {
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 80);
      }
    },
    [viewMode, pushModalHistory]
  );

  const handleSelectExercise = useCallback(
    (ex: Exercise) => {
      pushModalHistory();
      setPreviousExercise(null);
      setSelectedExercise(ex);
      recordRecent(ex.id);
    },
    [pushModalHistory, recordRecent]
  );

  const handleSelectAlternative = useCallback(
    (alt: Exercise) => {
      setPreviousExercise(selectedExercise);
      setSelectedExercise(alt);
      setAltSheetOpen(false);
      recordRecent(alt.id);
    },
    [selectedExercise, recordRecent]
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const resetAllFilters = () => {
    setTarget(null);
    setSubTarget(null);
    setEquipment(null);
    setQuery('');
    setQuickTab('all');
  };

  const hasAnyFilter = Boolean(target || subTarget || equipment || query.trim() || quickTab !== 'all');
  const visibleExercises = filteredExercises.slice(0, visibleCount);
  const activeSubChips = target ? SUB_TARGETS[target] ?? null : null;

  const activeTargetLabel = subTarget
    ? getSubTargetShortZh(subTarget)
    : target
    ? getTargetShortZh(target)
    : null;

  return (
    <>
      {viewMode === 'bodymap' ? (
        <BodyMapHome
          gender={gender}
          side={bodySide}
          equipment={equipment}
          targetCounts={bodyMapStats.counts}
          subTargetCounts={bodyMapStats.subCounts}
          totalCount={bodyMapStats.total}
          favoritesCount={favorites.length}
          isOnline={isOnline}
          hasInstallPrompt={Boolean(installPrompt)}
          onToggleGender={() => setGender((g) => (g === 'male' ? 'female' : 'male'))}
          onToggleSide={() => setBodySide((s) => (s === 'front' ? 'back' : 'front'))}
          onSelectMuscle={(muscleTarget, sub) =>
            enterListView({
              target: muscleTarget,
              subTarget: sub ?? null,
              quickTab: 'all',
              clearQuery: true,
            })
          }
          onOpenEquipmentSheet={() => {
            pushModalHistory();
            setFilterSheet('equipment');
          }}
          onClearEquipment={() => setEquipment(null)}
          onOpenTargetSheet={() => {
            pushModalHistory();
            setFilterSheet('target');
          }}
          onOpenSearch={() =>
            enterListView({ target: null, subTarget: null, quickTab: 'all', focusSearch: true })
          }
          onGoToList={() => enterListView({ target: null, subTarget: null, quickTab: 'all' })}
          onGoToFavorites={() =>
            enterListView({ target: null, subTarget: null, quickTab: 'favorites' })
          }
          onGoToRecent={() => enterListView({ target: null, subTarget: null, quickTab: 'recent' })}
          onOpenSettings={() => {
            pushModalHistory();
            setSettingsOpen(true);
          }}
        />
      ) : (
        <div className="h-dvh w-full flex flex-col bg-[#0A0B0E] text-[#F4F6FA] overflow-hidden">
          {/* Compact Minimal Top Bar with 1-tap Back to Body Map */}
          <header className="pt-safe px-3.5 pb-2.5 shrink-0 border-b border-white/[0.06] bg-[#0A0B0E]/95 backdrop-blur-md z-10">
            <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setViewMode('bodymap')}
                  aria-label="返回人體肌肉圖"
                  className="h-9 px-2.5 rounded-full bg-[#161922] border border-white/[0.09] text-zinc-100 text-xs font-bold flex items-center gap-1 active:scale-95 transition shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#C8FF2E]" />
                  <span>人體圖</span>
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14.5px] font-extrabold tracking-tight text-white truncate">
                      {quickTab === 'favorites'
                        ? '收藏動作'
                        : quickTab === 'recent'
                        ? '最近瀏覽'
                        : activeTargetLabel ?? '全部動作庫'}
                    </span>
                    {!isOnline && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FF6B4A]/20 text-[#FF8A70] text-[10px] font-bold shrink-0">
                        <WifiOff className="w-2.5 h-2.5" />
                        離線
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-400 tabular-nums leading-none mt-0.5">
                    {loading
                      ? '載入動作庫…'
                      : `顯示 ${filteredExercises.length} / ${exercises.length} 動作`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <RestTimerPill />
                <button
                  type="button"
                  onClick={() => {
                    pushModalHistory();
                    setSettingsOpen(true);
                  }}
                  aria-label="設定與離線管理"
                  className="w-9 h-9 rounded-full bg-[#161922] border border-white/[0.08] flex items-center justify-center text-zinc-300 active:scale-95 transition relative"
                >
                  <Settings className="w-4 h-4" />
                  {installPrompt && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#C8FF2E] border-2 border-[#0A0B0E]" />
                  )}
                </button>
              </div>
            </div>

            {/* Instant Sub-Muscle Quick Strip for Chest / Shoulders / Abs */}
            {activeSubChips && target && (
              <div className="max-w-lg mx-auto mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSubTarget(null)}
                  className={`h-8 px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition active:scale-95 ${
                    !subTarget
                      ? 'bg-[#FF6B4A] border-[#FF6B4A] text-[#0A0B0E]'
                      : 'bg-[#161922] border-white/[0.08] text-zinc-300'
                  }`}
                >
                  {getWholeTargetLabel(target)}{' '}
                  <span className="opacity-75 tabular-nums">
                    {targetDrawerData.items.find((i) => i.id === target)?.count ?? 0}
                  </span>
                </button>
                {activeSubChips.map((sub) => {
                  const cnt = targetDrawerData.subCounts.get(sub.id) ?? 0;
                  const active = subTarget === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      disabled={cnt === 0 && !active}
                      onClick={() => setSubTarget(active ? null : sub.id)}
                      className={`h-8 px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition active:scale-95 ${
                        active
                          ? 'bg-[#FF6B4A] border-[#FF6B4A] text-[#0A0B0E]'
                          : cnt === 0
                          ? 'bg-[#13151C] border-white/[0.04] text-zinc-600 opacity-45'
                          : 'bg-[#161922] border-white/[0.08] text-zinc-200'
                      }`}
                    >
                      {sub.shortZh}{' '}
                      <span className="opacity-75 tabular-nums">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </header>

          {/* Scrollable Exercise List Area */}
          <main
            ref={listContainerRef}
            className="flex-1 overflow-y-auto px-3.5 py-3 scroll-smooth"
          >
            <div className="max-w-lg mx-auto space-y-2 pb-4">
              {loading ? (
                <div className="space-y-2.5 pt-2">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-[86px] rounded-2xl bg-[#13151C] border border-white/[0.04] animate-pulse"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <div className="py-16 text-center space-y-3">
                  <p className="text-sm text-red-400">資料載入失敗：{loadError}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 rounded-xl bg-[#C8FF2E] text-[#0A0B0E] font-bold text-sm"
                  >
                    重新載入
                  </button>
                </div>
              ) : visibleExercises.length === 0 ? (
                globalSearchFallback.length > 0 ? (
                  /* SMART GLOBAL FALLBACK: never dead-end when searching while another muscle/equipment pill is active! */
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-2xl bg-[#171A24] border border-[#C8FF2E]/30 flex items-center justify-between gap-2">
                      <div className="text-xs text-zinc-300 leading-relaxed">
                        目前篩選內無「<span className="text-white font-bold">{query.trim()}</span>」，已自動顯示<span className="text-[#C8FF2E] font-bold">全肌群相符動作 ({globalSearchFallback.length})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTarget(null);
                          setSubTarget(null);
                          setEquipment(null);
                          setQuickTab('all');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-[#C8FF2E] text-[#0A0B0E] text-[11px] font-extrabold shrink-0 active:scale-95 transition"
                      >
                        清除篩選
                      </button>
                    </div>
                    {globalSearchFallback.slice(0, 40).map((ex) => (
                      <ExerciseListCard
                        key={ex.id}
                        exercise={ex}
                        isFavorite={favoriteSet.has(ex.id)}
                        settings={settings}
                        onSelect={handleSelectExercise}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="py-16 px-6 text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#161922] border border-white/[0.08] flex items-center justify-center text-zinc-500">
                      <Search className="w-5 h-5" />
                    </div>
                    <div className="text-base font-bold text-zinc-200">
                      {quickTab === 'favorites'
                        ? '尚未收藏任何動作'
                        : quickTab === 'recent'
                        ? '尚無最近瀏覽紀錄'
                        : '找不到符合條件的動作'}
                    </div>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      {quickTab === 'favorites'
                        ? '點擊動作右側星星，建立你的常用課表動作清單'
                        : '試試常用中文詞如「面拉、臥推、上胸、後肩、划船」或英文如 bench、row、curl'}
                    </p>
                    {hasAnyFilter && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#C8FF2E] text-[#0A0B0E] text-xs font-bold active:scale-95 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>重設全部篩選</span>
                      </button>
                    )}
                  </div>
                )
              ) : (
                <>
                  {visibleExercises.map((ex) => (
                    <ExerciseListCard
                      key={ex.id}
                      exercise={ex}
                      isFavorite={favoriteSet.has(ex.id)}
                      settings={settings}
                      onSelect={handleSelectExercise}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                  {visibleCount < filteredExercises.length && (
                    <div ref={sentinelRef} className="py-5 text-center text-xs text-zinc-500">
                      載入更多動作…
                    </div>
                  )}
                </>
              )}
            </div>
          </main>

          {/* BOTTOM THUMB ZONE DOCK (One-Handed Gym Control Center) */}
          <nav
            aria-label="單手拇指操作區"
            className="shrink-0 border-t border-white/[0.09] bg-[#0F1117]/96 backdrop-blur-xl px-3.5 pt-2.5 pb-safe z-20 shadow-[0_-12px_32px_rgba(0,0,0,0.55)]"
          >
            <div className="max-w-lg mx-auto space-y-2.5">
              {/* Row 1: Body Map Shortcut + Dual Instant Filters + Quick Tabs */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode('bodymap')}
                  aria-label="返回人體肌肉圖"
                  className="h-11 w-11 rounded-2xl bg-[#171A23] border border-white/[0.08] flex items-center justify-center text-[#C8FF2E] shrink-0 active:scale-95 transition"
                >
                  <Home className="w-[18px] h-[18px]" />
                </button>

                {/* Target / Sub-Target Muscle Trigger */}
                <div className="flex-1 min-w-0 flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      pushModalHistory();
                      setFilterSheet('target');
                    }}
                    className={`w-full h-11 px-2.5 rounded-2xl border flex items-center justify-between gap-1 text-[13px] font-bold transition active:scale-[0.97] ${
                      target
                        ? 'bg-[#FF6B4A]/20 border-[#FF6B4A] text-white'
                        : 'bg-[#171A23] border-white/[0.08] text-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      <Target
                        className={`w-3.5 h-3.5 shrink-0 ${
                          target ? 'text-[#FF8A70]' : 'text-zinc-400'
                        }`}
                      />
                      <span className="truncate">{activeTargetLabel ?? '目標肌群'}</span>
                    </span>
                    {target ? (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label="清除肌群篩選"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTarget(null);
                          setSubTarget(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            setTarget(null);
                            setSubTarget(null);
                          }
                        }}
                        className="w-5 h-5 rounded-full bg-[#FF6B4A]/30 flex items-center justify-center shrink-0"
                      >
                        <X className="w-3 h-3 text-white" />
                      </span>
                    ) : null}
                  </button>
                </div>

                {/* Equipment Trigger */}
                <div className="flex-1 min-w-0 flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      pushModalHistory();
                      setFilterSheet('equipment');
                    }}
                    className={`w-full h-11 px-2.5 rounded-2xl border flex items-center justify-between gap-1 text-[13px] font-bold transition active:scale-[0.97] ${
                      equipment
                        ? 'bg-[#C8FF2E]/18 border-[#C8FF2E] text-white'
                        : 'bg-[#171A23] border-white/[0.08] text-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      <Dumbbell
                        className={`w-3.5 h-3.5 shrink-0 ${
                          equipment ? 'text-[#C8FF2E]' : 'text-zinc-400'
                        }`}
                      />
                      <span className="truncate">
                        {equipment ? getEquipmentShortZh(equipment) : '手頭器材'}
                      </span>
                    </span>
                    {equipment ? (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label="清除器材篩選"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEquipment(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            setEquipment(null);
                          }
                        }}
                        className="w-5 h-5 rounded-full bg-[#C8FF2E]/25 flex items-center justify-center shrink-0"
                      >
                        <X className="w-3 h-3 text-[#C8FF2E]" />
                      </span>
                    ) : null}
                  </button>
                </div>

                {/* Quick Favorites Toggle */}
                <button
                  type="button"
                  onClick={() => setQuickTab((t) => (t === 'favorites' ? 'all' : 'favorites'))}
                  aria-label="收藏清單"
                  className={`h-11 w-10 rounded-2xl border flex items-center justify-center shrink-0 transition active:scale-95 ${
                    quickTab === 'favorites'
                      ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#0A0B0E]'
                      : 'bg-[#171A23] border-white/[0.08] text-zinc-400'
                  }`}
                >
                  <Star
                    className={`w-[17px] h-[17px] ${
                      quickTab === 'favorites' ? 'fill-[#0A0B0E]' : ''
                    }`}
                  />
                </button>

                {/* Quick Recent Toggle */}
                <button
                  type="button"
                  onClick={() => setQuickTab((t) => (t === 'recent' ? 'all' : 'recent'))}
                  aria-label="最近瀏覽"
                  className={`h-11 w-10 rounded-2xl border flex items-center justify-center shrink-0 transition active:scale-95 ${
                    quickTab === 'recent'
                      ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#0A0B0E]'
                      : 'bg-[#171A23] border-white/[0.08] text-zinc-400'
                  }`}
                >
                  <Clock className="w-[17px] h-[17px]" />
                </button>
              </div>

              {/* Row 2: Instant Bilingual Fuzzy Search Bar */}
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜動作：面拉、上胸、臥推、bench…"
                  className="w-full h-12 pl-10 pr-10 rounded-2xl bg-[#171A23] border border-white/[0.09] text-[16px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C8FF2E] focus:bg-[#1B1F2B] transition"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="清除搜尋文字"
                    onClick={() => {
                      setQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-zinc-300 active:scale-90 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}

      {/* Dual Filter Bottom Sheet (with Chest / Shoulders / Abs Sub-Muscle Subdivision!) */}
      <FilterSheet
        mode={filterSheet}
        selected={filterSheet === 'target' ? target : equipment}
        selectedSub={filterSheet === 'target' ? subTarget : null}
        items={filterSheet === 'target' ? targetDrawerData.items : equipDrawerData.items}
        subCounts={filterSheet === 'target' ? targetDrawerData.subCounts : undefined}
        totalMatchingAll={
          filterSheet === 'target' ? targetDrawerData.total : equipDrawerData.total
        }
        onSelect={(val, subVal) => {
          if (filterSheet === 'target') {
            setTarget(val);
            setSubTarget(subVal ?? null);
            if (viewMode === 'bodymap') {
              enterListView({
                target: val,
                subTarget: subVal ?? null,
                quickTab: 'all',
                clearQuery: true,
              });
            }
          } else if (filterSheet === 'equipment') {
            setEquipment(val);
          }
        }}
        onClose={() => setFilterSheet(null)}
      />

      {/* Minimalist Step Card Detail Sheet */}
      <ExerciseDetailSheet
        exercise={selectedExercise}
        previousExercise={previousExercise}
        isFavorite={selectedExercise ? favoriteSet.has(selectedExercise.id) : false}
        alternativeCount={currentAltCount}
        settings={settings}
        onClose={() => {
          setSelectedExercise(null);
          setPreviousExercise(null);
          setAltSheetOpen(false);
        }}
        onToggleFavorite={handleToggleFavorite}
        onOpenAlternatives={() => {
          pushModalHistory();
          setAltSheetOpen(true);
        }}
        onReturnPrevious={() => {
          if (previousExercise) {
            setSelectedExercise(previousExercise);
            setPreviousExercise(null);
          }
        }}
        onToggleDarkBlend={() =>
          handleUpdateSettings({ darkBlendMedia: !settings.darkBlendMedia })
        }
      />

      {/* 「排隊換動作」一鍵替換 Sheet */}
      <AlternativeSheet
        open={altSheetOpen}
        currentExercise={selectedExercise}
        allExercises={exercises}
        favoriteIds={favoriteSet}
        settings={settings}
        onSelectAlternative={handleSelectAlternative}
        onClose={() => setAltSheetOpen(false)}
      />

      {/* Settings & Offline Pack Sheet */}
      <SettingsSheet
        open={settingsOpen}
        settings={settings}
        exercises={exercises}
        isOnline={isOnline}
        installPrompt={installPrompt}
        onInstallApp={handleInstallApp}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}
