import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Dumbbell, Star, X } from 'lucide-react';
import type { AppSettings, Exercise } from '../types';
import {
  formatTitleCase,
  getEquipmentShortZh,
  getEquipmentZh,
  getTargetZh,
} from '../data/taxonomy';
import { findAlternatives } from '../utils/search';
import { ExerciseMedia } from './ExerciseMedia';

interface AlternativeSheetProps {
  open: boolean;
  currentExercise: Exercise | null;
  allExercises: Exercise[];
  favoriteIds: Set<string>;
  settings: AppSettings;
  onSelectAlternative: (alt: Exercise) => void;
  onClose: () => void;
}

export const AlternativeSheet: React.FC<AlternativeSheetProps> = ({
  open,
  currentExercise,
  allExercises,
  favoriteIds,
  settings,
  onSelectAlternative,
  onClose,
}) => {
  const [selectedEquip, setSelectedEquip] = useState<string | null>(null);

  const { items, equipmentCounts } = useMemo(() => {
    if (!currentExercise) return { items: [], equipmentCounts: [] };
    return findAlternatives(allExercises, currentExercise, selectedEquip, favoriteIds);
  }, [allExercises, currentExercise, selectedEquip, favoriteIds]);

  if (!open || !currentExercise) return null;

  const totalAllEquip = equipmentCounts.reduce((acc, e) => acc + e.count, 0);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/75 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg mx-auto bg-[#11131A] border-t border-white/12 rounded-t-3xl max-h-[84vh] flex flex-col animate-sheet-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/15" />
        </div>

        {/* Header */}
        <div className="px-4 py-2.5 border-b border-white/[0.07] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[#C8FF2E] text-xs font-bold uppercase tracking-wider">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>排隊換動作 · 同肌群換器材</span>
            </div>
            <h2 className="text-base font-bold text-white mt-1 leading-snug">
              同練「{getTargetZh(currentExercise.tg)}」· 避開{' '}
              <span className="text-[#FF8A70]">{getEquipmentShortZh(currentExercise.eq)}</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉替代動作"
            className="w-9 h-9 rounded-full bg-white/[0.07] flex items-center justify-center text-zinc-300 active:scale-95 transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Alternatives List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {items.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              此肌群暫無其他器材替代動作
            </div>
          ) : (
            items.slice(0, 60).map((alt) => {
              const isFav = favoriteIds.has(alt.id);
              return (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => {
                    setSelectedEquip(null);
                    onSelectAlternative(alt);
                  }}
                  className={`w-full text-left flex items-center gap-3 p-2.5 rounded-2xl border active:scale-[0.985] active:bg-[#202432] transition ${
                    isFav
                      ? 'bg-[#1A1F18] border-[#C8FF2E]/35'
                      : 'bg-[#181B24] border-white/[0.07]'
                  }`}
                >
                  <ExerciseMedia
                    exercise={alt}
                    mode="thumb"
                    settings={settings}
                    className="w-15 h-15"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-[14.5px] font-semibold text-white leading-snug line-clamp-2">
                        {formatTitleCase(alt.name)}
                      </div>
                      {isFav && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#C8FF2E]/18 text-[#C8FF2E] text-[10px] font-bold shrink-0">
                          <Star className="w-2.5 h-2.5 fill-[#C8FF2E]" />
                          收藏
                        </span>
                      )}
                    </div>
                    {alt.zhName && (
                      <div className="text-xs text-zinc-400 truncate mt-0.5">{alt.zhName}</div>
                    )}
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#C8FF2E]/15 text-[#D8FF6B] border border-[#C8FF2E]/25">
                        <Dumbbell className="w-3 h-3" />
                        {getEquipmentZh(alt.eq)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Bottom Thumb Equipment Quick-Switch Strip (reachable with one thumb!) */}
        <div className="shrink-0 border-t border-white/[0.08] bg-[#0D0F15] px-4 pt-2.5 pb-safe">
          <div className="text-[11px] text-zinc-500 font-medium mb-2">
            依手頭空閒器材快速篩選：
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedEquip(null)}
              className={`h-10 px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition active:scale-95 ${
                selectedEquip === null
                  ? 'bg-[#C8FF2E] text-[#0A0B0E] border-[#C8FF2E]'
                  : 'bg-[#191C26] text-zinc-300 border-white/[0.08]'
              }`}
            >
              全部其他器材 ({totalAllEquip})
            </button>
            {equipmentCounts.map((eq) => {
              const active = selectedEquip === eq.id;
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => setSelectedEquip(active ? null : eq.id)}
                  className={`h-10 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition active:scale-95 ${
                    active
                      ? 'bg-[#C8FF2E] text-[#0A0B0E] border-[#C8FF2E]'
                      : 'bg-[#191C26] text-zinc-200 border-white/[0.08]'
                  }`}
                >
                  {getEquipmentShortZh(eq.id)}{' '}
                  <span className="opacity-70 tabular-nums">({eq.count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
