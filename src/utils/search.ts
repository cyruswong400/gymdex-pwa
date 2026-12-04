import type { Exercise } from '../types';
import {
  BODY_PART_ZH,
  EQUIPMENT_META,
  TARGET_META,
  getEquipmentZh,
  getTargetZh,
  normalizeQuery,
} from '../data/taxonomy';

export interface SearchIndexedExercise {
  ex: Exercise;
  nameLower: string;
  zhNameNorm: string;
  metaText: string;
  stepsNorm: string;
}

export function buildSearchIndex(exercises: Exercise[]): SearchIndexedExercise[] {
  return exercises.map((ex) => {
    const targetZh = getTargetZh(ex.tg);
    const equipZh = getEquipmentZh(ex.eq);
    const bpZh = BODY_PART_ZH[ex.bp] ?? '';
    return {
      ex,
      nameLower: ex.name.toLowerCase(),
      zhNameNorm: normalizeQuery(ex.zhName),
      metaText: normalizeQuery(`${ex.name} ${ex.zhName} ${ex.tg} ${targetZh} ${ex.eq} ${equipZh} ${ex.bp} ${bpZh}`),
      stepsNorm: normalizeQuery(ex.zh.join(' ')),
    };
  });
}

export function filterAndRankExercises(
  index: SearchIndexedExercise[],
  opts: {
    target: string | null;
    equipment: string | null;
    query: string;
    onlyIds?: Set<string> | null;
    recentOrder?: string[] | null;
  }
): Exercise[] {
  const { target, equipment, query, onlyIds, recentOrder } = opts;
  const normQ = normalizeQuery(query);
  const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];

  const scored: Array<{ ex: Exercise; score: number }> = [];

  for (let i = 0; i < index.length; i++) {
    const item = index[i];
    const ex = item.ex;

    if (onlyIds && !onlyIds.has(ex.id)) continue;
    if (target && ex.tg !== target) continue;
    if (equipment && ex.eq !== equipment) continue;

    if (tokens.length === 0) {
      // Prioritize common gym equipment when browsing unfiltered
      const eqPri = EQUIPMENT_META[ex.eq]?.priority ?? 50;
      scored.push({ ex, score: 100 - eqPri });
      continue;
    }

    let score = 0;
    let allMatched = true;

    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (item.nameLower === tok || item.zhNameNorm === tok) {
        score += 120;
      } else if (item.nameLower.startsWith(tok) || item.zhNameNorm.startsWith(tok)) {
        score += 80;
      } else if (item.nameLower.includes(tok) || item.zhNameNorm.includes(tok)) {
        score += 55;
      } else if (item.metaText.includes(tok)) {
        score += 35;
      } else if (item.stepsNorm.includes(tok)) {
        score += 12;
      } else {
        allMatched = false;
        break;
      }
    }

    if (allMatched) {
      const eqPri = EQUIPMENT_META[ex.eq]?.priority ?? 50;
      scored.push({ ex, score: score + Math.max(0, 20 - eqPri) * 0.25 });
    }
  }

  if (recentOrder && tokens.length === 0) {
    const pos = new Map(recentOrder.map((id, idx) => [id, idx]));
    scored.sort((a, b) => (pos.get(a.ex.id) ?? 9999) - (pos.get(b.ex.id) ?? 9999));
  } else {
    scored.sort((a, b) => b.score - a.score || a.ex.name.localeCompare(b.ex.name));
  }

  return scored.map((s) => s.ex);
}

/**
 * 「排隊換動作」一鍵替換：
 * Find exercises targeting the EXACT SAME primary target muscle (`tg`),
 * using DIFFERENT equipment (`eq !== current.eq`).
 */
export function findAlternatives(
  allExercises: Exercise[],
  current: Exercise,
  filterEquipment: string | null = null
): {
  items: Exercise[];
  equipmentCounts: Array<{ id: string; count: number }>;
} {
  const sameTargetDiffEquip: Exercise[] = [];
  const eqCountMap = new Map<string, number>();

  for (const ex of allExercises) {
    if (ex.id === current.id) continue;
    if (ex.tg !== current.tg) continue;
    if (ex.eq === current.eq) continue;

    sameTargetDiffEquip.push(ex);
    eqCountMap.set(ex.eq, (eqCountMap.get(ex.eq) ?? 0) + 1);
  }

  const equipmentCounts = Array.from(eqCountMap.entries())
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => {
      const pa = EQUIPMENT_META[a.id]?.priority ?? 99;
      const pb = EQUIPMENT_META[b.id]?.priority ?? 99;
      return pa - pb || b.count - a.count;
    });

  // Rank alternatives: prefer same body_part + common gym equipment + overlapping movement keywords
  const currentWords = new Set(
    current.name
      .toLowerCase()
      .split(/[\s\-()]+/)
      .filter((w) => w.length > 3)
  );

  const filtered = filterEquipment
    ? sameTargetDiffEquip.filter((ex) => ex.eq === filterEquipment)
    : sameTargetDiffEquip;

  filtered.sort((a, b) => {
    const scoreOf = (ex: Exercise) => {
      let s = 0;
      if (ex.bp === current.bp) s += 30;
      const eqPri = EQUIPMENT_META[ex.eq]?.priority ?? 40;
      s += Math.max(0, 35 - eqPri * 2);
      for (const w of ex.name.toLowerCase().split(/[\s\-()]+/)) {
        if (currentWords.has(w)) s += 15;
      }
      return s;
    };
    return scoreOf(b) - scoreOf(a) || a.name.localeCompare(b.name);
  });

  return { items: filtered, equipmentCounts };
}

export function getSortedTargets(counts: Map<string, number>) {
  return Object.values(TARGET_META)
    .map((m) => ({ ...m, count: counts.get(m.id) ?? 0 }))
    .sort((a, b) => a.priority - b.priority);
}

export function getSortedEquipments(counts: Map<string, number>) {
  return Object.values(EQUIPMENT_META)
    .map((m) => ({ ...m, count: counts.get(m.id) ?? 0 }))
    .sort((a, b) => a.priority - b.priority);
}
