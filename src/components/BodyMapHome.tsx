import React, { useState } from 'react';
import {
  ChevronDown,
  Clock,
  Dumbbell,
  HeartPulse,
  Home,
  LayoutList,
  RefreshCw,
  Search,
  Settings,
  Star,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import type { BodyGender, BodySide } from '../data/bodyMapPaths';
import { getEquipmentShortZh, getTargetShortZh } from '../data/taxonomy';
import { InteractiveBodyMap } from './InteractiveBodyMap';
import { RestTimerPill } from './RestTimerPill';

interface BodyMapHomeProps {
  gender: BodyGender;
  side: BodySide;
  equipment: string | null;
  targetCounts: Map<string, number>;
  totalCount: number;
  favoritesCount: number;
  isOnline: boolean;
  hasInstallPrompt: boolean;
  onToggleGender: () => void;
  onToggleSide: () => void;
  onSelectMuscle: (target: string) => void;
  onOpenEquipmentSheet: () => void;
  onClearEquipment: () => void;
  onOpenTargetSheet: () => void;
  onOpenSearch: () => void;
  onGoToList: () => void;
  onGoToFavorites: () => void;
  onGoToRecent: () => void;
  onOpenSettings: () => void;
}

export const BodyMapHome: React.FC<BodyMapHomeProps> = ({
  gender,
  side,
  equipment,
  targetCounts,
  totalCount,
  favoritesCount,
  isOnline,
  hasInstallPrompt,
  onToggleGender,
  onToggleSide,
  onSelectMuscle,
  onOpenEquipmentSheet,
  onClearEquipment,
  onOpenTargetSheet,
  onOpenSearch,
  onGoToList,
  onGoToFavorites,
  onGoToRecent,
  onOpenSettings,
}) => {
  const [hoveredTarget, setHoveredTarget] = useState<string | null>(null);
  const [flashingTarget, setFlashingTarget] = useState<string | null>(null);

  const handleMuscleClick = (targetId: string) => {
    setFlashingTarget(targetId);
    window.setTimeout(() => {
      setFlashingTarget(null);
      onSelectMuscle(targetId);
    }, 150);
  };

  const oppositeSide: BodySide = side === 'front' ? 'back' : 'front';
  const previewTarget = flashingTarget ?? hoveredTarget;
  const previewCount = previewTarget ? (targetCounts.get(previewTarget) ?? 0) : 0;

  return (
    <div className="h-dvh w-full flex flex-col bg-[#08090C] text-[#F4F6FA] overflow-hidden">
      {/* Main Interactive Body Map Stage */}
      <div className="relative flex-1 min-h-0 w-full max-w-lg mx-auto overflow-hidden">
        {/* TOP-LEFT FLOATING PILLS (MuscleWiki signature: Male/Female + Body Map / List) */}
        <div className="absolute top-0 left-3 pt-safe z-20 flex flex-col gap-2 w-[132px]">
          <button
            type="button"
            onClick={onToggleGender}
            aria-label="切換男生或女生人體圖"
            className="h-11 px-3.5 rounded-full bg-[#101218]/90 backdrop-blur-md border-[1.5px] border-white/80 text-white text-[13.5px] font-semibold flex items-center justify-between active:scale-95 transition shadow-lg"
          >
            <span className="flex items-center gap-1.5">
              <span className="text-base leading-none text-[#C8FF2E]">
                {gender === 'male' ? '♂' : '♀'}
              </span>
              <span>{gender === 'male' ? '男生' : '女生'}</span>
            </span>
            <ChevronDown className="w-4 h-4 text-zinc-300" />
          </button>

          <button
            type="button"
            onClick={onOpenTargetSheet}
            className="h-11 px-3.5 rounded-full bg-[#101218]/90 backdrop-blur-md border-[1.5px] border-white/75 text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition shadow-lg"
          >
            <User className="w-4 h-4 text-zinc-200 shrink-0" />
            <span>全部肌群</span>
          </button>
        </div>

        {/* TOP-RIGHT FLOATING PILLS (MuscleWiki signature: Equipment selector + Rest Timer) */}
        <div className="absolute top-0 right-3 pt-safe z-20 flex flex-col items-end gap-2 w-[144px]">
          <div
            className={`w-full h-11 rounded-full backdrop-blur-md border-[1.5px] flex items-center shadow-lg overflow-hidden ${
              equipment
                ? 'bg-[#C8FF2E]/18 border-[#C8FF2E] text-[#E6FF96]'
                : 'bg-[#101218]/90 border-white/80 text-white'
            }`}
          >
            <button
              type="button"
              onClick={onOpenEquipmentSheet}
              aria-label="選擇手頭器材"
              className="flex-1 min-w-0 h-full pl-3 pr-2 text-[13px] font-semibold flex items-center justify-between gap-1 active:scale-95 transition"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <Dumbbell
                  className={`w-4 h-4 shrink-0 ${equipment ? 'text-[#C8FF2E]' : 'text-white'}`}
                />
                <span className="truncate">
                  {equipment ? getEquipmentShortZh(equipment) : '全部器材'}
                </span>
              </span>
              {!equipment && <ChevronDown className="w-4 h-4 text-zinc-300 shrink-0" />}
            </button>
            {equipment && (
              <button
                type="button"
                aria-label="清除器材"
                onClick={onClearEquipment}
                className="w-8 h-full pr-1.5 flex items-center justify-center shrink-0 active:scale-90 transition"
              >
                <span className="w-5 h-5 rounded-full bg-[#C8FF2E]/30 flex items-center justify-center">
                  <X className="w-3 h-3 text-[#C8FF2E]" />
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {!isOnline && (
              <span className="h-9 px-2.5 rounded-full bg-[#FF6B4A]/20 border border-[#FF6B4A]/40 text-[#FF8A70] text-[11px] font-bold flex items-center gap-1">
                <WifiOff className="w-3 h-3" />
                離線
              </span>
            )}
            <RestTimerPill />
          </div>
        </div>

        {/* CENTER INTERACTIVE BODY MAP */}
        <div className="h-full w-full flex items-center justify-center pt-10 pb-6 px-2">
          <InteractiveBodyMap
            gender={gender}
            side={side}
            activeTarget={flashingTarget}
            hoveredTarget={hoveredTarget}
            targetCounts={targetCounts}
            onSelectTarget={handleMuscleClick}
            onHoverTarget={setHoveredTarget}
            className="h-full max-h-[calc(100%-8px)] w-auto max-w-full"
          />
        </div>

        {/* FLOATING MUSCLE FEEDBACK PILL (Bottom-center above nav / when tapping or hovering) */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
          {previewTarget ? (
            <div className="px-4 py-1.5 rounded-full bg-[#FF5A3C] text-white text-xs font-bold shadow-[0_0_24px_rgba(255,90,60,0.5)] whitespace-nowrap animate-fade-in">
              {getTargetShortZh(previewTarget)} · {previewCount} 動作
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-[#13161E]/85 backdrop-blur-md border border-white/10 text-[11px] text-zinc-400 whitespace-nowrap">
              {equipment
                ? `${getEquipmentShortZh(equipment)}（${totalCount} 動作）· 點選部位`
                : `點選部位查看訓練（${side === 'front' ? '正面' : '背面'}）`}
            </div>
          )}
        </div>

        {/* BOTTOM-LEFT FLOATING SEARCH + CARDIO PILLS (MuscleWiki signature bottom-left Search) */}
        <div className="absolute bottom-11 left-3 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleMuscleClick('cardiovascular system')}
            className="h-9 px-3 rounded-full bg-[#141720]/90 backdrop-blur-md border border-white/15 text-zinc-300 text-xs font-medium flex items-center gap-1.5 active:scale-95 transition"
          >
            <HeartPulse className="w-3.5 h-3.5 text-[#FF6B4A]" />
            <span>心肺有氧</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="h-10 px-4 rounded-full bg-[#161922]/92 backdrop-blur-md border border-white/25 text-zinc-100 text-[13.5px] font-semibold flex items-center gap-2 active:scale-95 transition shadow-lg"
          >
            <Search className="w-4 h-4 text-[#C8FF2E]" />
            <span>搜尋動作</span>
          </button>
        </div>

        {/* BOTTOM-RIGHT MINIATURE OPPOSITE-SIDE FLIP BUTTON (Exact MuscleWiki signature!) */}
        <button
          type="button"
          onClick={onToggleSide}
          aria-label={side === 'front' ? '切換至背面肌肉圖' : '切換至正面肌肉圖'}
          className="absolute bottom-10 right-3 z-20 flex flex-col items-center gap-1 p-2 rounded-2xl bg-[#11131B]/85 backdrop-blur-md border border-white/15 active:scale-90 transition shadow-xl"
        >
          <div className="relative h-[88px] w-[52px] flex items-center justify-center">
            <InteractiveBodyMap
              gender={gender}
              side={oppositeSide}
              activeTarget={null}
              hoveredTarget={null}
              targetCounts={targetCounts}
              mini
              className="h-full w-full"
            />
          </div>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#C8FF2E] tracking-wide">
            <RefreshCw className="w-2.5 h-2.5" />
            <span>{oppositeSide === 'back' ? '轉背面' : '轉正面'}</span>
          </span>
        </button>
      </div>

      {/* CLEAN BOTTOM NAVIGATION BAR (Zero Ads! MuscleWiki-style 5-tab bottom bar) */}
      <nav
        aria-label="主導覽列"
        className="shrink-0 border-t border-white/[0.08] bg-[#0B0D12]/96 backdrop-blur-xl px-2 pt-1.5 pb-safe z-30"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
          <button
            type="button"
            className="flex flex-col items-center justify-center py-1.5 gap-1 text-[#C8FF2E]"
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-bold">人體圖</span>
          </button>

          <button
            type="button"
            onClick={onGoToList}
            className="flex flex-col items-center justify-center py-1.5 gap-1 text-zinc-400 active:text-white transition"
          >
            <LayoutList className="w-5 h-5" />
            <span className="text-[11px] font-medium">動作庫</span>
          </button>

          <button
            type="button"
            onClick={onGoToFavorites}
            className="relative flex flex-col items-center justify-center py-1.5 gap-1 text-zinc-400 active:text-white transition"
          >
            <div className="relative">
              <Star className="w-5 h-5" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#C8FF2E] text-[#0A0B0E] text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                  {favoritesCount > 99 ? '99+' : favoritesCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium">收藏</span>
          </button>

          <button
            type="button"
            onClick={onGoToRecent}
            className="flex flex-col items-center justify-center py-1.5 gap-1 text-zinc-400 active:text-white transition"
          >
            <Clock className="w-5 h-5" />
            <span className="text-[11px] font-medium">最近</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative flex flex-col items-center justify-center py-1.5 gap-1 text-zinc-400 active:text-white transition"
          >
            <div className="relative">
              <Settings className="w-5 h-5" />
              {hasInstallPrompt && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#C8FF2E]" />
              )}
            </div>
            <span className="text-[11px] font-medium">設定</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
