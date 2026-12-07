import type { Exercise } from '../types';
import {
  BODY_PART_ZH,
  EQUIPMENT_META,
  TARGET_META,
  getEquipmentZh,
  getTargetZh,
  normalizeQuery,
} from '../data/taxonomy';
import { getExercisePopularityScore } from './ranking';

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
    favoriteIds?: Set<string> | null;
    onlyIds?: Set<string> | null;
    recentOrder?: string[] | null;
  }
): Exercise[] {
  const { target, equipment, query, favoriteIds, onlyIds, recentOrder } = opts;
  const normQ = normalizeQuery(query);
  const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];

  const scored: Array<{ ex: Exercise; isFav: boolean; relevance: number; popularity: number }> = [];

  for (let i = 0; i < index.length; i++) {
    const item = index[i];
    const ex = item.ex;

    if (onlyIds && !onlyIds.has(ex.id)) continue;
    if (target && ex.tg !== target) continue;
    if (equipment && ex.eq !== equipment) continue;

    const isFav = Boolean(favoriteIds?.has(ex.id));
    const popularity = getExercisePopularityScore(ex);

    if (tokens.length === 0) {
      scored.push({ ex, isFav, relevance: 0, popularity });
      continue;
    }

    let relevance = 0;
    let allMatched = true;

    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (item.nameLower === tok || item.zhNameNorm === tok) {
        relevance += 140;
      } else if (item.nameLower.startsWith(tok) || item.zhNameNorm.startsWith(tok)) {
        relevance += 90;
      } else if (item.nameLower.includes(tok) || item.zhNameNorm.includes(tok)) {
        relevance += 60;
      } else if (item.metaText.includes(tok)) {
        relevance += 35;
      } else if (item.stepsNorm.includes(tok)) {
        relevance += 10;
      } else {
        allMatched = false;
        break;
      }
    }

    if (allMatched) {
      scored.push({ ex, isFav, relevance, popularity });
    }
  }

  if (recentOrder && tokens.length === 0) {
    // On the "最近瀏覽" tab, preserve chronological recency
    const pos = new Map(recentOrder.map((id, idx) => [id, idx]));
    scored.sort((a, b) => (pos.get(a.ex.id) ?? 9999) - (pos.get(b.ex.id) ?? 9999));
  } else if (tokens.length === 0) {
    // Muscle / equipment browse:
    // 1. User favorites ALWAYS first
    // 2. Most popular & effective exercises -> least obscure
    scored.sort((a, b) => {
      if (a.isFav !== b.isFav) return a.isFav ? -1 : 1;
      return b.popularity - a.popularity || a.ex.name.localeCompare(b.ex.name);
    });
  } else {
    // Active search query:
    // 1. Matching user favorites ALWAYS first
    // 2. Combined search relevance + gym popularity so staples beat obscure variations
    scored.sort((a, b) => {
      if (a.isFav !== b.isFav) return a.isFav ? -1 : 1;
      const totalA = a.relevance + a.popularity * 0.45;
      const totalB = b.relevance + b.popularity * 0.45;
      return totalB - totalA || a.ex.name.localeCompare(b.ex.name);
    });
  }

  return scored.map((s) => s.ex);
}

/**
 * 「排隊換動作」一鍵替換：
 * Find exercises targeting the EXACT SAME primary target muscle (`tg`),
 * using DIFFERENT equipment (`eq !== current.eq`).
 * Sorted by:
 *   1. User favorites ALWAYS first
 *   2. Most popular & effective gym staples (+ slight movement-pattern match bonus) -> least obscure
 */
export function findAlternatives(
  allExercises: Exercise[],
  current: Exercise,
  filterEquipment: string | null = null,
  favoriteIds?: Set<string> | null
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
    const favA = Boolean(favoriteIds?.has(a.id));
    const favB = Boolean(favoriteIds?.has(b.id));
    if (favA !== favB) return favA ? -1 : 1;

    const scoreOf = (ex: Exercise) => {
      let s = getExercisePopularityScore(ex);
      if (ex.bp === current.bp) s += 15;
      // Gentle boost if it's a closely related movement (e.g. bench press -> dumbbell bench press)
      let overlap = 0;
      for (const w of ex.name.toLowerCase().split(/[\s\-()]+/)) {
        if (currentWords.has(w)) overlap++;
      }
      s += Math.min(24, overlap * 8);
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
