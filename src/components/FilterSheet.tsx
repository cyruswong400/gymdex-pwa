import React from 'react';
import { Check, Dumbbell, RotateCcw, Target, X } from 'lucide-react';
import { SUB_TARGETS, TARGET_GROUPS, getWholeTargetLabel } from '../data/taxonomy';

interface FilterItem {
  id: string;
  zh: string;
  en: string;
  group?: string;
  count: number;
}

interface FilterSheetProps {
  mode: 'target' | 'equipment' | null;
  selected: string | null;
  selectedSub?: string | null;
  items: FilterItem[];
  subCounts?: Map<string, number>;
  totalMatchingAll: number;
  onSelect: (id: string | null, subId?: string | null) => void;
  onClose: () => void;
}

export const FilterSheet: React.FC<FilterSheetProps> = ({
  mode,
  selected,
  selectedSub = null,
  items,
  subCounts,
  totalMatchingAll,
  onSelect,
  onClose,
}) => {
  if (!mode) return null;

  const isTarget = mode === 'target';

  const handlePick = (id: string | null, subId: string | null = null) => {
    onSelect(id, subId);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col justify-end bg-black/70 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg mx-auto bg-[#12141B] border-t border-white/10 rounded-t-3xl max-h-[82vh] flex flex-col animate-sheet-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            {isTarget ? (
              <Target className="w-5 h-5 text-[#FF6B4A]" />
            ) : (
              <Dumbbell className="w-5 h-5 text-[#C8FF2E]" />
            )}
            <h2 className="text-base font-bold text-white">
              {isTarget ? '選擇目標肌群（含細分部位）' : '選擇手頭器材 (Equipment)'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {selected && (
              <button
                type="button"
                onClick={() => handlePick(null, null)}
                className="h-9 px-3 rounded-full bg-white/[0.08] text-xs font-medium text-zinc-200 flex items-center gap-1 active:scale-95 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重設</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉"
              className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-zinc-300 active:scale-95 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Chips */}
        <div className="overflow-y-auto px-4 py-3.5 pb-safe space-y-4">
          {/* "All" button */}
          <button
            type="button"
            onClick={() => handlePick(null, null)}
            className={`w-full h-12 px-4 rounded-2xl flex items-center justify-between font-semibold text-sm border transition active:scale-[0.985] ${
              selected === null
                ? 'bg-[#C8FF2E] text-[#0A0B0E] border-[#C8FF2E]'
                : 'bg-[#191C26] text-zinc-200 border-white/[0.07]'
            }`}
          >
            <span>{isTarget ? '全部肌群' : '全部器材'}</span>
            <span className="flex items-center gap-2 text-xs font-bold tabular-nums opacity-80">
              {totalMatchingAll} 動作
              {selected === null && <Check className="w-4 h-4" />}
            </span>
          </button>

          {isTarget ? (
            <div className="space-y-4">
              {TARGET_GROUPS.map((grp) => {
                const grpItems = items.filter((it) => it.group === grp.id);
                if (grpItems.length === 0) return null;
                return (
                  <div key={grp.id}>
                    <div className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase mb-2 px-1">
                      {grp.label}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {grpItems.map((item) => {
                        const subList = SUB_TARGETS[item.id];
                        const isWholeSelected = selected === item.id && !selectedSub;
                        const isParentActive = selected === item.id;
                        const disabled = item.count === 0 && !isParentActive;

                        if (subList && subList.length > 0) {
                          // Full-width subdivided card for Chest / Shoulders / Abs!
                          return (
                            <div
                              key={item.id}
                              className={`col-span-2 p-2.5 rounded-2xl border space-y-2 ${
                                isParentActive
                                  ? 'bg-[#FF6B4A]/12 border-[#FF6B4A]/60'
                                  : 'bg-[#171A24] border-white/[0.08]'
                              }`}
                            >
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => handlePick(isWholeSelected ? null : item.id, null)}
                                className="w-full flex items-center justify-between text-left px-1 active:opacity-80"
                              >
                                <div className="flex items-baseline gap-2 min-w-0">
                                  <span className="text-[14px] font-bold text-white">
                                    {item.zh}
                                  </span>
                                  <span className="text-[11px] text-zinc-400">{item.en}</span>
                                </div>
                                <span
                                  className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-md ${
                                    isWholeSelected
                                      ? 'bg-[#FF6B4A] text-[#0A0B0E]'
                                      : 'bg-white/[0.08] text-zinc-300'
                                  }`}
                                >
                                  {getWholeTargetLabel(item.id)} {item.count}
                                </span>
                              </button>

                              <div className="grid grid-cols-3 gap-1.5">
                                {subList.map((sub) => {
                                  const subCnt = subCounts?.get(sub.id) ?? 0;
                                  const isSubSel = selected === item.id && selectedSub === sub.id;
                                  const subDisabled = subCnt === 0 && !isSubSel;
                                  return (
                                    <button
                                      key={sub.id}
                                      type="button"
                                      disabled={subDisabled}
                                      onClick={() =>
                                        handlePick(item.id, isSubSel ? null : sub.id)
                                      }
                                      className={`h-10 px-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-1 transition active:scale-95 ${
                                        isSubSel
                                          ? 'bg-[#FF6B4A] border-[#FF6B4A] text-[#0A0B0E]'
                                          : subDisabled
                                          ? 'bg-[#12141B]/60 border-white/[0.03] text-zinc-600 opacity-45'
                                          : 'bg-[#202432] border-white/[0.08] text-zinc-100'
                                      }`}
                                    >
                                      <span className="truncate">{sub.shortZh}</span>
                                      <span
                                        className={`text-[11px] tabular-nums ${
                                          isSubSel ? 'text-[#0A0B0E]/80' : 'text-zinc-400'
                                        }`}
                                      >
                                        {subCnt}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => handlePick(isParentActive ? null : item.id, null)}
                            className={`min-h-[52px] px-3 py-2 rounded-2xl border text-left flex items-center justify-between gap-2 transition active:scale-[0.97] ${
                              isParentActive
                                ? 'bg-[#FF6B4A]/20 border-[#FF6B4A] text-white'
                                : disabled
                                ? 'bg-[#14161D]/50 border-white/[0.03] text-zinc-600 opacity-45'
                                : 'bg-[#191C26] border-white/[0.07] text-zinc-100'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold truncate">{item.zh}</div>
                              <div className="text-[10.5px] text-zinc-400 truncate">{item.en}</div>
                            </div>
                            <span
                              className={`text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                                isParentActive
                                  ? 'bg-[#FF6B4A] text-[#0A0B0E]'
                                  : 'bg-white/[0.06] text-zinc-400'
                              }`}
                            >
                              {item.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => {
                const isSel = selected === item.id;
                const disabled = item.count === 0 && !isSel;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handlePick(isSel ? null : item.id, null)}
                    className={`min-h-[52px] px-3 py-2 rounded-2xl border text-left flex items-center justify-between gap-2 transition active:scale-[0.97] ${
                      isSel
                        ? 'bg-[#C8FF2E]/18 border-[#C8FF2E] text-white'
                        : disabled
                        ? 'bg-[#14161D]/50 border-white/[0.03] text-zinc-600 opacity-45'
                        : 'bg-[#191C26] border-white/[0.07] text-zinc-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{item.zh}</div>
                      <div className="text-[10.5px] text-zinc-400 truncate">{item.en}</div>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                        isSel
                          ? 'bg-[#C8FF2E] text-[#0A0B0E]'
                          : 'bg-white/[0.06] text-zinc-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
