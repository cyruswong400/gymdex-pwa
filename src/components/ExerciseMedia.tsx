import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Sun, Moon, WifiOff } from 'lucide-react';
import type { AppSettings, Exercise } from '../types';
import { fetchRapidApiGifBlobUrl, getMediaCandidates } from '../utils/media';
import { getTargetShortZh } from '../data/taxonomy';
import { MuscleSilhouette } from './MuscleSilhouette';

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
  const [isPaused, setIsPaused] = useState(false);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [rapidBlobUrl, setRapidBlobUrl] = useState<string | null>(null);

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

  // Reset pause when switching exercise
  useEffect(() => {
    setIsPaused(false);
  }, [exercise.id]);

  // Optional RapidAPI HD GIF loader (only when user manually sets their own RapidAPI key in Settings)
  useEffect(() => {
    if (mode !== 'detail' || isPaused || !settings.rapidApiKey.trim()) {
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
  }, [exercise.id, mode, isPaused, settings.rapidApiKey, settings.rapidApiResolution]);

  const activeSrc = rapidBlobUrl ?? candidates[candidateIdx];
  const allFailed = !activeSrc;
  const darkBlend = settings.darkBlendMedia;

  const surfaceBg = darkBlend ? 'bg-[#12141A]' : 'bg-[#F2F4F8]';

  if (mode === 'thumb') {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-xl border border-white/[0.08] flex items-center justify-center ${surfaceBg} ${className}`}
      >
        {allFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#141720]">
            <MuscleSilhouette target={exercise.tg} bodyPart={exercise.bp} className="w-9 h-12" />
          </div>
        ) : (
          <img
            src={activeSrc}
            alt={exercise.name}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setCandidateIdx((i) => i + 1)}
            className={`w-full h-full object-contain p-1 transition-opacity duration-150 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${darkBlend ? 'media-dark-blend' : ''}`}
          />
        )}
      </div>
    );
  }

  // Detail stage (animated GIF + controls + clean fallback)
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/[0.08] ${surfaceBg} ${className}`}
    >
      <div className="relative flex items-center justify-center h-56 sm:h-64 w-full">
        {allFailed ? (
          <div className="flex flex-col items-center justify-center gap-2.5 text-center px-6 py-4 bg-[#12141A] w-full h-full">
            <MuscleSilhouette target={exercise.tg} bodyPart={exercise.bp} className="w-20 h-28" />
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <WifiOff className="w-3.5 h-3.5 text-[#FF6B4A]" />
              <span>示範圖暫無法載入 · 目標：{getTargetShortZh(exercise.tg)}</span>
            </div>
            <p className="text-[11px] text-zinc-500">下方已完整保留中文發力步驟</p>
          </div>
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-[#C8FF2E]/30 border-t-[#C8FF2E] animate-spin" />
              </div>
            )}
            <img
              src={activeSrc}
              alt={exercise.name}
              onLoad={() => setLoaded(true)}
              onError={() => {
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

      {/* Overlay utility controls */}
      {!allFailed && (
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onToggleDarkBlend && (
            <button
              type="button"
              onClick={onToggleDarkBlend}
              aria-label={darkBlend ? '切換白底原圖' : '切換暗黑融合'}
              className="h-9 px-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-200 text-xs font-medium flex items-center gap-1 active:scale-95 transition"
            >
              {darkBlend ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-indigo-300" />}
              <span>{darkBlend ? '白底' : '暗黑'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? '播放動畫' : '暫停動作'}
            className="h-9 px-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-100 text-xs font-medium flex items-center gap-1 active:scale-95 transition"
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

      {/* Subtle status & required Gym visual attribution */}
      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm ${
            darkBlend ? 'bg-black/50 text-zinc-400' : 'bg-black/10 text-zinc-600'
          }`}
        >
          {rapidBlobUrl ? `HD ${settings.rapidApiResolution}p` : isPaused ? '靜態定格' : 'GIF 循環示範'}
        </span>
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded ${
            darkBlend ? 'text-zinc-500' : 'text-zinc-500'
          }`}
        >
          © Gym visual
        </span>
      </div>
    </div>
  );
};
