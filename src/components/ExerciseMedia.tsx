import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Film, Moon, Pause, Play, Sun, WifiOff } from 'lucide-react';
import type { AppSettings, Exercise } from '../types';
import { fetchRapidApiGifBlobUrl, getMediaCandidates } from '../utils/media';
import { getTargetShortZh } from '../data/taxonomy';
import { MuscleSilhouette } from './MuscleSilhouette';

const FREE_EX_PHOTO_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

interface ExerciseMediaProps {
  exercise: Exercise;
  mode: 'thumb' | 'detail';
  settings: AppSettings;
  onToggleDarkBlend?: () => void;
  className?: string;
}

export const ExerciseMedia: React.FC<ExerciseMediaProps> = ({
  exercise,
  mode,
  settings,
  onToggleDarkBlend,
  className = '',
}) => {
  const hasRealPhotos = Boolean(exercise.photos && exercise.photos.length > 0);
  const [viewType, setViewType] = useState<'gif' | 'photos'>('gif');
  const [photoFailed, setPhotoFailed] = useState(false);

  const [isPaused, setIsPaused] = useState(false);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [rapidBlobUrl, setRapidBlobUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const effectiveMode: 'thumb' | 'gif' = mode === 'detail' && !isPaused ? 'gif' : 'thumb';

  const candidates = useMemo(
    () => getMediaCandidates(exercise, effectiveMode, settings),
    [exercise, effectiveMode, settings]
  );

  // Reset state whenever exercise or play/pause changes
  useEffect(() => {
    setCandidateIdx(0);
    setLoaded(false);
  }, [exercise.id, effectiveMode]);

  // Reset view & pause when switching exercise
  useEffect(() => {
    setIsPaused(false);
    setViewType('gif');
    setPhotoFailed(false);
  }, [exercise.id]);

  // Optional RapidAPI HD GIF loader (only when user manually sets their own RapidAPI key in Settings)
  useEffect(() => {
    if (mode !== 'detail' || isPaused || viewType !== 'gif' || !settings.rapidApiKey.trim()) {
      setRapidBlobUrl(null);
      return;
    }
    const ctrl = new AbortController();
    let createdUrl: string | null = null;
    fetchRapidApiGifBlobUrl(exercise.id, settings.rapidApiKey, settings.rapidApiResolution, ctrl.signal).then(
      (url) => {
        if (url) {
          createdUrl = url;
          setRapidBlobUrl(url);
        }
      }
    );
    return () => {
      ctrl.abort();
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [exercise.id, mode, isPaused, viewType, settings.rapidApiKey, settings.rapidApiResolution]);

  const activeSrc = rapidBlobUrl ?? candidates[candidateIdx];
  const allFailed = !activeSrc;
  const darkBlend = settings.darkBlendMedia;

  // Immediately detect cached/already-complete images so opacity never gets stuck at 0
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [activeSrc]);

  // Auto-advance to next fast mirror if a cellular request stalls > 6s without loading or failing
  useEffect(() => {
    if (loaded || allFailed || viewType === 'photos') return;
    if (candidateIdx >= candidates.length - 1) return;
    const timeoutMs = mode === 'thumb' ? 6000 : 10000;
    const id = window.setTimeout(() => {
      setCandidateIdx((i) => i + 1);
    }, timeoutMs);
    return () => window.clearTimeout(id);
  }, [loaded, allFailed, candidateIdx, candidates.length, mode, viewType]);

  const surfaceBg =
    viewType === 'photos'
      ? 'bg-[#101218]'
      : !loaded || darkBlend
      ? 'bg-[#12141A]'
      : 'bg-[#F2F4F8]';

  if (mode === 'thumb') {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-xl border border-white/[0.08] flex items-center justify-center ${
          loaded && !darkBlend ? 'bg-[#F2F4F8]' : 'bg-[#141720]'
        } ${className}`}
      >
        {/* Always show muted silhouette while loading or if all mirrors fail — NEVER a blank white box! */}
        {(!loaded || allFailed) && (
          <div
            className={`absolute inset-0 flex items-center justify-center bg-[#141720] ${
              !allFailed ? 'animate-pulse' : ''
            }`}
          >
            <MuscleSilhouette
              target={exercise.tg}
              bodyPart={exercise.bp}
              className="w-9 h-12 opacity-75"
            />
          </div>
        )}

        {!allFailed && (
          <img
            ref={imgRef}
            src={activeSrc}
            alt={exercise.name}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setLoaded(false);
              setCandidateIdx((i) => i + 1);
            }}
            className={`relative z-10 w-full h-full object-contain p-1 transition-opacity duration-150 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${darkBlend ? 'media-dark-blend' : ''}`}
          />
        )}
      </div>
    );
  }

  // Detail stage (animated GIF + optional HD Public Domain real-person start/finish photos)
  const showingPhotos = viewType === 'photos' && hasRealPhotos && !photoFailed;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/[0.08] ${surfaceBg} ${className}`}
    >
      <div className="relative flex items-center justify-center h-56 sm:h-64 w-full">
        {showingPhotos ? (
          <div className="grid grid-cols-2 gap-1.5 w-full h-full p-2 pt-11 pb-7 bg-[#0E1016]">
            {exercise.photos!.slice(0, 2).map((relPath, idx) => (
              <div
                key={relPath}
                className="relative w-full h-full rounded-xl overflow-hidden bg-[#171A23] border border-white/[0.07]"
              >
                <img
                  src={`${FREE_EX_PHOTO_BASE}/${relPath}`}
                  alt={`${exercise.name} ${idx === 0 ? '起點' : '終點'}`}
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[10px] font-bold text-[#C8FF2E]">
                  {idx === 0 ? '01 起點' : '02 頂峰'}
                </span>
              </div>
            ))}
          </div>
        ) : allFailed ? (
          <div className="flex flex-col items-center justify-center gap-2.5 text-center px-6 py-4 bg-[#12141A] w-full h-full">
            <MuscleSilhouette target={exercise.tg} bodyPart={exercise.bp} className="w-20 h-28" />
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <WifiOff className="w-3.5 h-3.5 text-[#FF6B4A]" />
              <span>示範圖暫無法載入 · 目標：{getTargetShortZh(exercise.tg)}</span>
            </div>
            <p className="text-[11px] text-zinc-500">下方已完整保留繁體中文發力步驟</p>
          </div>
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#12141A]">
                <div className="w-8 h-8 rounded-full border-2 border-[#C8FF2E]/30 border-t-[#C8FF2E] animate-spin" />
                <span className="text-[11px] text-zinc-500">載入示範動畫…</span>
              </div>
            )}
            <img
              ref={imgRef}
              src={activeSrc}
              alt={exercise.name}
              onLoad={() => setLoaded(true)}
              onError={() => {
                setLoaded(false);
                if (rapidBlobUrl) {
                  setRapidBlobUrl(null);
                } else {
                  setCandidateIdx((i) => i + 1);
                }
              }}
              className={`h-full w-full max-w-[260px] object-contain p-2 transition-opacity duration-200 ${
                loaded ? 'opacity-100' : 'opacity-0'
              } ${darkBlend ? 'media-dark-blend' : ''}`}
            />
          </>
        )}
      </div>

      {/* Top-Left Segmented Toggle: GIF vs HD Real-Person Photos (only shown when matched!) */}
      {hasRealPhotos && !photoFailed && (
        <div className="absolute top-2.5 left-2.5 inline-flex rounded-full bg-black/70 backdrop-blur-md border border-white/15 p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setViewType('gif')}
            className={`h-7 px-2.5 rounded-full flex items-center gap-1 transition ${
              viewType === 'gif' ? 'bg-[#C8FF2E] text-[#0A0B0E]' : 'text-zinc-300'
            }`}
          >
            <Film className="w-3 h-3" />
            <span>動畫</span>
          </button>
          <button
            type="button"
            onClick={() => setViewType('photos')}
            className={`h-7 px-2.5 rounded-full flex items-center gap-1 transition ${
              viewType === 'photos' ? 'bg-[#C8FF2E] text-[#0A0B0E]' : 'text-zinc-300'
            }`}
          >
            <Camera className="w-3 h-3" />
            <span>真人實拍</span>
          </button>
        </div>
      )}

      {/* Top-Right GIF Overlay Utility Controls */}
      {!showingPhotos && !allFailed && (
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onToggleDarkBlend && (
            <button
              type="button"
              onClick={onToggleDarkBlend}
              aria-label={darkBlend ? '切換白底原圖' : '切換暗黑融合'}
              className="h-8 px-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-200 text-xs font-medium flex items-center gap-1 active:scale-95 transition"
            >
              {darkBlend ? (
                <Sun className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-300" />
              )}
              <span>{darkBlend ? '白底' : '暗黑'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? '播放動畫' : '暫停動作'}
            className="h-8 px-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-100 text-xs font-medium flex items-center gap-1 active:scale-95 transition"
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#C8FF2E] fill-[#C8FF2E]" />
                <span>播放</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-zinc-200" />
                <span>定格</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Subtle status & attribution */}
      <div className="absolute bottom-1.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm ${
            showingPhotos || !loaded || darkBlend
              ? 'bg-black/50 text-zinc-400'
              : 'bg-black/10 text-zinc-600'
          }`}
        >
          {showingPhotos
            ? '高清真人起止實拍'
            : rapidBlobUrl
            ? `HD ${settings.rapidApiResolution}p`
            : isPaused
            ? '靜態定格'
            : 'GIF 循環示範'}
        </span>
        <span className="text-[10px] px-1.5 py-0.5 rounded text-zinc-500">
          {showingPhotos ? 'Public Domain' : '© Gym visual'}
        </span>
      </div>
    </div>
  );
};
