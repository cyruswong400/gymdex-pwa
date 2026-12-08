import React from 'react';
import { ChevronRight, Star } from 'lucide-react';
import type { AppSettings, Exercise } from '../types';
import {
  formatTitleCase,
  getEquipmentShortZh,
  getSubTargetShortZh,
  getTargetShortZh,
} from '../data/taxonomy';
import { ExerciseMedia } from './ExerciseMedia';

interface ExerciseListCardProps {
  exercise: Exercise;
  isFavorite: boolean;
  settings: AppSettings;
  onSelect: (ex: Exercise) => void;
  onToggleFavorite: (id: string) => void;
}

export const ExerciseListCard: React.FC<ExerciseListCardProps> = React.memo(
  ({ exercise, isFavorite, settings, onSelect, onToggleFavorite }) => {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(exercise)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(exercise);
          }
        }}
        className={`group flex items-center gap-3 p-2.5 rounded-2xl border active:scale-[0.985] active:bg-[#1A1D27] transition cursor-pointer select-none ${
          isFavorite
            ? 'bg-[#171C15] border-[#C8FF2E]/30'
            : 'bg-[#13151C] border-white/[0.06]'
        }`}
      >
        <ExerciseMedia
          exercise={exercise}
          mode="thumb"
          settings={settings}
          className="w-[66px] h-[66px]"
        />

        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold text-[#F4F6FA] leading-snug line-clamp-2">
            {formatTitleCase(exercise.name)}
          </div>

          {exercise.zhName && (
            <div className="text-xs text-zinc-400 truncate mt-0.5">{exercise.zhName}</div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#FF6B4A]/15 text-[#FF8A70] border border-[#FF6B4A]/20">
              {exercise.sub ? getSubTargetShortZh(exercise.sub) : getTargetShortZh(exercise.tg)}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.06] text-zinc-300 border border-white/[0.06]">
              {getEquipmentShortZh(exercise.eq)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            aria-label={isFavorite ? '取消收藏' : '加入收藏'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(exercise.id);
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center active:scale-90 transition"
          >
            <Star
              className={`w-[18px] h-[18px] transition ${
                isFavorite ? 'text-[#C8FF2E] fill-[#C8FF2E]' : 'text-zinc-600'
              }`}
            />
          </button>
          <ChevronRight className="w-4 h-4 text-zinc-600 -ml-1" />
        </div>
      </div>
    );
  }
);
