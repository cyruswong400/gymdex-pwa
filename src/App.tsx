import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Dumbbell,
  RotateCcw,
  Search,
  Settings,
  Star,
  Target,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import type { AppSettings, BeforeInstallPromptEvent, Exercise, QuickTab } from './types';
import { getEquipmentShortZh, getTargetShortZh } from './data/taxonomy';
import {
  buildSearchIndex,
  filterAndRankExercises,
  findAlternatives,
  getSortedEquipments,
  getSortedTargets,
} from './utils/search';
import { ExerciseListCard } from './components/ExerciseListCard';
import { FilterSheet } from './components/FilterSheet';
import { ExerciseDetailSheet } from './components/ExerciseDetailSheet';
import { AlternativeSheet } from './components/AlternativeSheet';
import { RestTimerPill } from './components/RestTimerPill';
import { SettingsSheet } from './components/SettingsSheet';

const STORAGE_FAVS = 'gymdex_favs_v1';
const STORAGE_RECENT = 'gymdex_recent_v1';
const STORAGE_SETTINGS = 'gymdex_settings_v1';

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

  // Filters & Search (3-second dual filter + fuzzy search)
  const [target, setTarget] = useState<string | null>(null);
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

  // Incremental list rendering for 60fps Android scrolling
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

  // Persist favorites, recent, settings
  useEffect(() => {
    localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT, JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Android physical/gesture Back button closes sheets cleanly instead of exiting PWA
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
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [altSheetOpen, selectedExercise, filterSheet, settingsOpen]);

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

  // Main filtered results
  const filteredExercises = useMemo(() => {
    return filterAndRankExercises(searchIndex, {
      target,
      equipment,
      query,
      onlyIds: activeOnlyIds,
      recentOrder: quickTab === 'recent' ? recentIds : null,
    });
  }, [searchIndex, target, equipment, query, activeOnlyIds, quickTab, recentIds]);

  // Cross-filtered counts for Target drawer (respecting currently selected equipment & search)
  const targetDrawerData = useMemo(() => {
    const base = filterAndRankExercises(searchIndex, {
      target: null,
      equipment,
      query,
      onlyIds: activeOnlyIds,
    });
    const counts = new Map<string, number>();
    for (const ex of base) counts.set(ex.tg, (counts.get(ex.tg) ?? 0) + 1);
    return { items: getSortedTargets(counts), total: base.length };
  }, [searchIndex, equipment, query, activeOnlyIds]);

  // Cross-filtered counts for Equipment drawer (respecting currently selected target & search)
  const equipDrawerData = useMemo(() => {
    const base = filterAndRankExercises(searchIndex, {
      target,
      equipment: null,
      query,
      onlyIds: activeOnlyIds,
    });
    const counts = new Map<string, number>();
    for (const ex of base) counts.set(ex.eq, (counts.get(ex.eq) ?? 0) + 1);
    return { items: getSortedEquipments(counts), total: base.length };
  }, [searchIndex, target, query, activeOnlyIds]);

  // Alternative count for currently open exercise
  const currentAltCount = useMemo(() => {
    if (!selectedExercise) return 0;
    return findAlternatives(exercises, selectedExercise).items.length;
  }, [exercises, selectedExercise]);

  // Reset scroll and pagination when filters change
  useEffect(() => {
    setVisibleCount(40);
    listContainerRef.current?.scrollTo({ top: 0 });
  }, [target, equipment, query, quickTab]);

  // Infinite scroll sentinel
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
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
  }, [filteredExercises.length]);

  const recordRecent = useCallback((id: string) => {
    setRecentIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 30));
  }, []);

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
    setEquipment(null);
    setQuery('');
    setQuickTab('all');
  };

  const hasAnyFilter = Boolean(target || equipment || query.trim() || quickTab !== 'all');
  const visibleExercises = filteredExercises.slice(0, visibleCount);

  return (
    <div className="h-dvh w-full flex flex-col bg-[#0A0B0E] text-[#F4F6FA] overflow-hidden">
      {/* Compact Minimal Top Bar (Info & Utility only — zero forced top-reaching!) */}
      <header className="pt-safe px-4 pb-2.5 shrink-0 border-b border-white/[0.06] bg-[#0A0B0E]/95 backdrop-blur-md z-10">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#C8FF2E] text-[#0A0B0E] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(200,255,46,0.25)]">
              <Zap className="w-4 h-4 fill-[#0A0B0E]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-extrabold tracking-tight text-white">
                  GymDex
                </span>
                {!isOnline && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#FF6B4A]/20 text-[#FF8A70] text-[10px] font-bold">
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
                  : '試著放寬肌群／器材篩選，或輸入英文名稱如 bench、row、curl'}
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

      {/* ================================================================
          BOTTOM THUMB ZONE DOCK (One-Handed 3-Second Gym Control Center)
          ================================================================ */}
      <nav
        aria-label="單手拇指操作區"
        className="shrink-0 border-t border-white/[0.09] bg-[#0F1117]/96 backdrop-blur-xl px-3.5 pt-2.5 pb-safe z-20 shadow-[0_-12px_32px_rgba(0,0,0,0.55)]"
      >
        <div className="max-w-lg mx-auto space-y-2.5">
          {/* Row 1: Dual Instant Filters (Target + Equipment) + Quick Mode */}
          <div className="flex items-center gap-2">
            {/* Target Muscle Trigger */}
            <div className="flex-1 min-w-0 flex items-center">
              <button
                type="button"
                onClick={() => {
                  pushModalHistory();
                  setFilterSheet('target');
                }}
                className={`w-full h-11 px-3 rounded-2xl border flex items-center justify-between gap-1.5 text-[13px] font-bold transition active:scale-[0.97] ${
                  target
                    ? 'bg-[#FF6B4A]/20 border-[#FF6B4A] text-white'
                    : 'bg-[#171A23] border-white/[0.08] text-zinc-200'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <Target
                    className={`w-4 h-4 shrink-0 ${
                      target ? 'text-[#FF8A70]' : 'text-zinc-400'
                    }`}
                  />
                  <span className="truncate">
                    {target ? getTargetShortZh(target) : '目標肌群'}
                  </span>
                </span>
                {target ? (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label="清除肌群篩選"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTarget(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        setTarget(null);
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
                className={`w-full h-11 px-3 rounded-2xl border flex items-center justify-between gap-1.5 text-[13px] font-bold transition active:scale-[0.97] ${
                  equipment
                    ? 'bg-[#C8FF2E]/18 border-[#C8FF2E] text-white'
                    : 'bg-[#171A23] border-white/[0.08] text-zinc-200'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <Dumbbell
                    className={`w-4 h-4 shrink-0 ${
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
              className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 transition active:scale-95 ${
                quickTab === 'favorites'
                  ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#0A0B0E]'
                  : 'bg-[#171A23] border-white/[0.08] text-zinc-400'
              }`}
            >
              <Star
                className={`w-[18px] h-[18px] ${
                  quickTab === 'favorites' ? 'fill-[#0A0B0E]' : ''
                }`}
              />
            </button>

            {/* Quick Recent Toggle */}
            <button
              type="button"
              onClick={() => setQuickTab((t) => (t === 'recent' ? 'all' : 'recent'))}
              aria-label="最近瀏覽"
              className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 transition active:scale-95 ${
                quickTab === 'recent'
                  ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#0A0B0E]'
                  : 'bg-[#171A23] border-white/[0.08] text-zinc-400'
              }`}
            >
              <Clock className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Row 2: Instant Bilingual Fuzzy Search Bar (Right under the thumb!) */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜動作：臥推、bench、繩索…"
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

      {/* Dual Filter Bottom Sheet (Target or Equipment) */}
      <FilterSheet
        mode={filterSheet}
        selected={filterSheet === 'target' ? target : equipment}
        items={filterSheet === 'target' ? targetDrawerData.items : equipDrawerData.items}
        totalMatchingAll={
          filterSheet === 'target' ? targetDrawerData.total : equipDrawerData.total
        }
        onSelect={(val) => {
          if (filterSheet === 'target') setTarget(val);
          else if (filterSheet === 'equipment') setEquipment(val);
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
    </div>
  );
}
