import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  Play,
  RefreshCw,
  Star,
  Target,
  X,
} from 'lucide-react';
import type { AppSettings, Exercise } from '../types';
import {
  formatTitleCase,
  getEquipmentZh,
  getSecondaryZh,
  getSubTargetShortZh,
  getTargetZh,
} from '../data/taxonomy';
import { ExerciseMedia } from './ExerciseMedia';

interface ExerciseDetailSheetProps {
  exercise: Exercise | null;
  previousExercise: Exercise | null;
  isFavorite: boolean;
  alternativeCount: number;
  settings: AppSettings;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenAlternatives: () => void;
  onReturnPrevious: () => void;
  onToggleDarkBlend: () => void;
}

export const ExerciseDetailSheet: React.FC<ExerciseDetailSheetProps> = ({
  exercise,
  previousExercise,
  isFavorite,
  alternativeCount,
  settings,
  onClose,
  onToggleFavorite,
  onOpenAlternatives,
  onReturnPrevious,
  onToggleDarkBlend,
}) => {
  const [stepLang, setStepLang] = useState<'zh' | 'en'>(settings.stepLang);
  const [checkedSteps, setCheckedSteps] = useState<Set<number>>(new Set());

  useEffect(() => {
    setStepLang(settings.stepLang);
  }, [settings.stepLang]);

  useEffect(() => {
    setCheckedSteps(new Set());
  }, [exercise?.id]);

  if (!exercise) return null;

  // Always default to instruction_steps.zh when stepLang === 'zh'
  const steps = stepLang === 'zh' ? (exercise.zh.length ? exercise.zh : exercise.en) : (exercise.en.length ? exercise.en : exercise.zh);

  // Clean exercise name for crisp YouTube Shorts demonstration search
  const ytQuery = exercise.name
    .replace(/\((male|female|back pov|side pov)\)/gi, '')
    .replace(/\bv\.\s*\d+\b/gi, '')
    .replace(/в°/g, ' degree')
    .replace(/\s+/g, ' ')
    .trim();
  const youtubeShortsUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${ytQuery} exercise form #shorts`
  )}`;

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0B0E] flex flex-col animate-sheet-up">
      {/* Subtle Top Bar (minimal; main actions are in the bottom thumb bar!) */}
      <header className="pt-safe px-4 pb-2.5 flex items-center justify-between border-b border-white/[0.06] bg-[#0A0B0E]/95 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {previousExercise ? (
            <button
              type="button"
              onClick={onReturnPrevious}
              className="h-9 px-3 rounded-full bg-white/[0.07] text-xs font-medium text-zinc-200 flex items-center gap-1.5 active:scale-95 transition truncate max-w-[230px]"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 text-[#C8FF2E]" />
              <span className="truncate">返回：{formatTitleCase(previousExercise.name)}</span>
            </button>
          ) : (
            <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              動作步驟卡 · #{exercise.id}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="關閉步驟卡"
          className="w-9 h-9 rounded-full bg-white/[0.07] flex items-center justify-center text-zinc-300 active:scale-95 transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-4 max-w-lg w-full mx-auto">
        {/* Animated GIF / HD Real Photo Stage */}
        <ExerciseMedia
          exercise={exercise}
          mode="detail"
          settings={settings}
          onToggleDarkBlend={onToggleDarkBlend}
        />

        {/* 1-Tap YouTube Shorts Real-Person Demo Shortcut */}
        <a
          href={youtubeShortsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-11 px-4 rounded-2xl bg-[#FF0033]/14 border border-[#FF2E54]/35 text-[#FF6B81] font-bold text-[13.5px] flex items-center justify-between active:scale-[0.985] transition"
        >
          <span className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#FF0033] text-white flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </span>
            <span className="text-white">YouTube Shorts 真人示範</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A9B]">
            <span>開啟短片</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        </a>

        {/* Title & Muscle/Equipment Badges */}
        <div className="space-y-2.5">
          <div>
            <h1 className="text-[22px] font-bold text-white leading-tight tracking-tight">
              {formatTitleCase(exercise.name)}
            </h1>
            {exercise.zhName && (
              <p className="text-sm font-medium text-zinc-400 mt-1">{exercise.zhName}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FF6B4A]/15 text-[#FF8A70] border border-[#FF6B4A]/25">
              <Target className="w-3.5 h-3.5" />
              <span>
                {getTargetZh(exercise.tg)}
                {exercise.sub ? ` · ${getSubTargetShortZh(exercise.sub)}` : ''}
              </span>
              <span className="opacity-65 font-normal">({exercise.tg})</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#C8FF2E]/12 text-[#D8FF6B] border border-[#C8FF2E]/25">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>{getEquipmentZh(exercise.eq)}</span>
            </span>
          </div>

          {exercise.sm.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <span className="text-zinc-500">輔助肌群：</span>
              {exercise.sm.map((m) => (
                <span
                  key={m}
                  className="px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300 text-[11px]"
                >
                  {getSecondaryZh(m)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Minimalist Step Cards (Default: instruction_steps.zh) */}
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-200 tracking-wide flex items-center gap-2">
              <span>發力步驟</span>
              <span className="text-[11px] font-medium text-zinc-500">
                共 {steps.length} 步
              </span>
            </h2>

            <div className="inline-flex rounded-full bg-[#161922] border border-white/[0.08] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setStepLang('zh')}
                className={`px-3 py-1 rounded-full font-semibold transition ${
                  stepLang === 'zh'
                    ? 'bg-[#C8FF2E] text-[#0A0B0E]'
                    : 'text-zinc-400'
                }`}
              >
                中文
              </button>
              <button
                type="button"
                onClick={() => setStepLang('en')}
                className={`px-3 py-1 rounded-full font-semibold transition ${
                  stepLang === 'en'
                    ? 'bg-[#C8FF2E] text-[#0A0B0E]'
                    : 'text-zinc-400'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <ol className="space-y-2.5">
            {steps.map((step, idx) => {
              const isDone = checkedSteps.has(idx);
              return (
                <li
                  key={idx}
                  onClick={() => toggleStep(idx)}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border transition cursor-pointer select-none active:scale-[0.99] ${
                    isDone
                      ? 'bg-[#141A12] border-[#C8FF2E]/30 opacity-65'
                      : 'bg-[#13151C] border-white/[0.07]'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center text-xs font-extrabold tabular-nums mt-0.5 ${
                      isDone
                        ? 'bg-[#C8FF2E] text-[#0A0B0E]'
                        : 'bg-white/[0.07] text-[#C8FF2E]'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      String(idx + 1).padStart(2, '0')
                    )}
                  </div>
                  <p
                    className={`text-[16px] leading-[1.65] font-normal ${
                      isDone ? 'text-zinc-400 line-through' : 'text-[#F1F4FA]'
                    }`}
                  >
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Sticky Bottom Thumb Action Bar — One-Handed Gym Control */}
      <div className="shrink-0 border-t border-white/[0.08] bg-[#0F1117]/95 backdrop-blur-xl px-4 pt-3 pb-safe">
        <div className="max-w-lg mx-auto flex items-center gap-2.5">
          {/* Thumb Back Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="返回列表"
            className="h-13 w-13 rounded-2xl bg-[#191C26] border border-white/[0.08] flex items-center justify-center text-zinc-200 active:scale-95 transition shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Primary CTA: 「排隊換動作」一鍵替換 */}
          <button
            type="button"
            onClick={onOpenAlternatives}
            disabled={alternativeCount === 0}
            className={`flex-1 h-13 px-4 rounded-2xl font-bold text-[15px] flex items-center justify-center gap-2 transition active:scale-[0.98] ${
              alternativeCount > 0
                ? 'bg-[#C8FF2E] text-[#0A0B0E] shadow-[0_0_24px_rgba(200,255,46,0.22)]'
                : 'bg-white/[0.06] text-zinc-500 cursor-not-allowed'
            }`}
          >
            <RefreshCw className="w-[18px] h-[18px] stroke-[2.5]" />
            <span>搵替代動作</span>
            {alternativeCount > 0 && (
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-black/15 tabular-nums">
                {alternativeCount}
              </span>
            )}
          </button>

          {/* Thumb Favorite Button */}
          <button
            type="button"
            onClick={() => onToggleFavorite(exercise.id)}
            aria-label={isFavorite ? '取消收藏' : '加入收藏'}
            className={`h-13 w-13 rounded-2xl border flex items-center justify-center active:scale-95 transition shrink-0 ${
              isFavorite
                ? 'bg-[#C8FF2E]/15 border-[#C8FF2E]/40 text-[#C8FF2E]'
                : 'bg-[#191C26] border-white/[0.08] text-zinc-300'
            }`}
          >
            <Star className={`w-5 h-5 ${isFavorite ? 'fill-[#C8FF2E]' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
