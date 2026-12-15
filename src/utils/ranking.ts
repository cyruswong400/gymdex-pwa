import type { Exercise } from '../types';

/**
 * Curated gym-proven staple patterns per target muscle.
 * Higher bonus = universally recognized, high-effectiveness compound / primary hypertrophy staple.
 * Matched against lowercased exercise `name`.
 */
const TARGET_STAPLE_RULES: Record<string, Array<[string, number]>> = {
  pectorals: [
    ['barbell bench press', 150],
    ['dumbbell bench press', 148],
    ['barbell incline bench press', 142],
    ['dumbbell incline bench press', 140],
    ['lever chest press', 132],
    ['cable standing fly', 128],
    ['cable crossover', 128],
    ['chest dip', 124],
    ['push-up', 120],
    ['dumbbell fly', 118],
    ['smith bench press', 116],
    ['smith incline bench press', 114],
    ['lever seated fly', 114],
    ['cable incline fly', 110],
    ['cable low fly', 108],
    ['dumbbell incline fly', 108],
    ['barbell decline bench press', 102],
    ['dumbbell decline bench press', 100],
    ['cable seated chest press', 98],
    ['dumbbell pullover', 90],
  ],
  lats: [
    ['cable lat pulldown', 150],
    ['pull-up', 148],
    ['chin-up', 140],
    ['cable pulldown', 136],
    ['lever front pulldown', 132],
    ['reverse grip machine lat pulldown', 126],
    ['twin handle parallel grip lat pulldown', 124],
    ['cable straight arm pulldown', 130],
    ['cable straight-arm pulldown', 128],
    ['cable pushdown (straight arm)', 118],
    ['cable lateral pulldown', 120],
    ['cable one arm lat pulldown', 116],
    ['assisted pull-up', 114],
    ['cable pullover', 110],
    ['dumbbell pullover', 104],
    ['barbell pullover', 96],
  ],
  'upper back': [
    ['barbell bent over row', 150],
    ['dumbbell bent over row', 146],
    ['dumbbell one arm bent-over row', 145],
    ['cable low seated row', 142],
    ['cable seated row', 140],
    ['lever seated row', 134],
    ['lever reverse t-bar row', 132],
    ['lever t-bar row', 132],
    ['barbell pendlay row', 126],
    ['cable rope seated row', 124],
    ['barbell incline row', 118],
    ['dumbbell incline row', 118],
    ['cable wide-grip row', 114],
    ['inverted row', 110],
    ['rear delt row', 106],
    ['face pull', 125],
  ],
  delts: [
    ['dumbbell lateral raise', 150],
    ['barbell seated overhead press', 146],
    ['dumbbell shoulder press', 145],
    ['dumbbell standing overhead press', 140],
    ['cable lateral raise', 138],
    ['dumbbell arnold press', 134],
    ['lever shoulder press', 130],
    ['smith shoulder press', 126],
    ['barbell military press', 126],
    ['dumbbell rear delt fly', 124],
    ['cable rear delt', 120],
    ['dumbbell front raise', 114],
    ['cable one arm lateral raise', 112],
    ['barbell upright row', 108],
    ['cable shoulder press', 104],
    ['cable front raise', 100],
  ],
  biceps: [
    ['barbell curl', 150],
    ['dumbbell biceps curl', 148],
    ['dumbbell alternate biceps curl', 145],
    ['dumbbell hammer curl', 144],
    ['ez barbell curl', 140],
    ['barbell preacher curl', 136],
    ['dumbbell incline biceps curl', 134],
    ['cable curl', 130],
    ['cable hammer curl', 126],
    ['dumbbell concentration curl', 124],
    ['lever preacher curl', 122],
    ['dumbbell preacher curl', 120],
    ['ez-bar biceps curl', 128],
    ['barbell alternate biceps curl', 122],
    ['cable biceps curl', 122],
    ['dumbbell spider curl', 112],
  ],
  triceps: [
    ['cable pushdown', 150],
    ['cable triceps pushdown', 150],
    ['barbell close-grip bench press', 144],
    ['barbell lying triceps extension', 142],
    ['triceps dip', 138],
    ['cable overhead triceps extension', 134],
    ['dumbbell overhead triceps extension', 132],
    ['cable one arm tricep pushdown', 128],
    ['skullcrusher', 128],
    ['cable incline triceps extension', 124],
    ['dumbbell lying triceps extension', 122],
    ['close-grip push-up', 118],
    ['bench dip', 116],
    ['cable triceps extension', 114],
    ['dumbbell kickback', 106],
    ['cable kickback', 104],
  ],
  quads: [
    ['lever leg extension', 150],
    ['dumbbell goblet squat', 146],
    ['barbell front squat', 144],
    ['barbell single leg split squat', 138],
    ['dumbbell single leg split squat', 138],
    ['lever alternate leg press', 136],
    ['barbell bench squat', 124],
    ['barbell overhead squat', 118],
    ['barbell wide squat', 116],
    ['sissy squat', 108],
    ['split squat', 120],
    ['step-up', 110],
  ],
  glutes: [
    ['barbell full squat', 150],
    ['barbell deadlift', 148],
    ['barbell romanian deadlift', 146],
    ['dumbbell romanian deadlift', 142],
    ['sled 45', 140],
    ['barbell glute bridge', 138],
    ['barbell hip thrust', 144],
    ['barbell front squat', 136],
    ['smith full squat', 132],
    ['sled hack squat', 130],
    ['barbell lunge', 126],
    ['dumbbell lunge', 126],
    ['walking lunge', 124],
    ['smith hack squat', 120],
    ['kettlebell swing', 118],
    ['barbell hack squat', 116],
    ['cable pull through', 114],
    ['glute bridge', 110],
  ],
  hamstrings: [
    ['lever lying leg curl', 150],
    ['lever seated leg curl', 148],
    ['barbell straight leg deadlift', 144],
    ['barbell good morning', 136],
    ['lever kneeling leg curl', 130],
    ['inverse leg curl', 118],
    ['standing single leg curl', 110],
  ],
  abs: [
    ['cable kneeling crunch', 148],
    ['hanging leg raise', 146],
    ['wheel rollerout', 140],
    ['hanging knee raise', 134],
    ['decline crunch', 130],
    ['bicycle crunch', 126],
    ['russian twist', 124],
    ['plank', 122],
    ['crunch', 114],
    ['leg raise', 112],
    ['mountain climber', 108],
    ['sit-up', 102],
  ],
  calves: [
    ['lever standing calf raise', 150],
    ['lever seated calf raise', 146],
    ['barbell standing calf raise', 140],
    ['dumbbell standing calf raise', 138],
    ['dumbbell seated calf raise', 134],
    ['bodyweight standing calf raise', 128],
    ['barbell seated calf raise', 126],
    ['cable standing calf raise', 122],
    ['donkey calf raise', 116],
  ],
  traps: [
    ['barbell shrug', 150],
    ['dumbbell shrug', 148],
    ['smith shrug', 136],
    ['cable shrug', 132],
    ['lever shrug', 130],
    ['barbell upright row', 120],
  ],
  spine: [
    ['hyperextension', 150],
    ['lever back extension', 146],
    ['back extension', 130],
    ['good morning', 124],
    ['superman', 116],
  ],
  forearms: [
    ['barbell wrist curl', 148],
    ['barbell palms up wrist curl', 146],
    ['dumbbell wrist curl', 144],
    ['barbell reverse wrist curl', 138],
    ['dumbbell reverse wrist curl', 134],
    ['cable wrist curl', 128],
    ['smith seated wrist curl', 122],
  ],
  'cardiovascular system': [
    ['burpee', 140],
    ['mountain climber', 136],
    ['jumping jack', 130],
    ['jump rope', 130],
    ['stationary bike', 126],
    ['elliptical', 122],
    ['stepmill', 122],
    ['high knee', 116],
  ],
  adductors: [
    ['lever seated hip adduction', 150],
    ['cable hip adduction', 136],
    ['side lying hip adduction', 122],
  ],
  abductors: [
    ['lever seated hip abduction', 150],
    ['cable hip abduction', 136],
    ['side hip abduction', 122],
  ],
  'serratus anterior': [
    ['incline scapula push up', 140],
    ['barbell pullover', 136],
    ['dumbbell pullover', 134],
    ['cable punch', 124],
  ],
  'levator scapulae': [
    ['neck', 120],
  ],
};

/** Mainstream gym equipment preference bonus */
const EQUIPMENT_POPULARITY: Record<string, number> = {
  barbell: 38,
  dumbbell: 38,
  cable: 34,
  'leverage machine': 32,
  'body weight': 28,
  'smith machine': 26,
  'ez barbell': 26,
  'sled machine': 24,
  kettlebell: 22,
  weighted: 20,
  'trap bar': 18,
  'olympic barbell': 18,
  'wheel roller': 16,
  assisted: 12,
  band: 8,
  'resistance band': 6,
  rope: 8,
  'stationary bike': 12,
  'elliptical machine': 10,
  'stepmill machine': 10,
  'skierg machine': 8,
  'medicine ball': 2,
  'stability ball': -6,
  'bosu ball': -12,
  roller: -10,
  hammer: -12,
  tire: -12,
  'upper body ergometer': -14,
};

/**
 * Obscure, gimmicky, duplicate-angle, or non-hypertrophy variations get demoted cleanly
 * so the most effective classic training movements always appear first.
 */
const OBSCURE_PENALTIES: Array<[RegExp, number]> = [
  [/\b(back pov|side pov)\b/i, -70],
  [/\bv\.\s*[23]\b/i, -55],
  [/\((male|female)\)/i, -35],
  [/\bstretch\b/i, -55],
  [/\b(bosu|stability ball|exercise ball|swiss ball|medicine ball)\b/i, -38],
  [/\b(with towel|with arm blaster|with partner|on knees|on floor|against wall)\b/i, -26],
  [/\b(twisting|around|clock|clap|clapping|judo|wind sprint|alternate twisting|guillotine|l-pull-up|rear pull-up|behind neck)\b/i, -26],
  [/\bassisted\b/i, -16],
  [/\b(one leg|single leg)\b/i, -6],
  [/\b(one arm|single arm)\b/i, -4],
];

/**
 * Broad foundational movement patterns that remain effective even when not listed verbatim above.
 */
const GENERIC_EFFECTIVE_PATTERNS: Array<[RegExp, number]> = [
  [/\b(bench press|incline.*press|chest press|shoulder press|overhead press|leg press)\b/i, 28],
  [/\b(squat|deadlift|lunge|hip thrust|glute bridge)\b/i, 26],
  [/\b(pulldown|pull-up|chin-up|bent[- ]over row|seated row|t-bar row|face pull)\b/i, 26],
  [/\b(lateral raise|biceps curl|hammer curl|preacher curl|pushdown|triceps extension|leg extension|leg curl|calf raise|shrug)\b/i, 24],
  [/\b(dip|push-up|fly|crossover|crunch|leg raise|plank|hyperextension|back extension|wrist curl)\b/i, 18],
];

const scoreCache = new Map<string, number>();

export function getExercisePopularityScore(ex: Exercise): number {
  const cached = scoreCache.get(ex.id);
  if (cached !== undefined) return cached;

  const low = ex.name.toLowerCase();
  let score = EQUIPMENT_POPULARITY[ex.eq] ?? 0;

  // 1. Target-specific curated staple match (take highest matching staple tier)
  const targetRules = TARGET_STAPLE_RULES[ex.tg];
  let bestStaple = 0;
  if (targetRules) {
    for (const [pattern, bonus] of targetRules) {
      if (low === pattern) {
        bestStaple = Math.max(bestStaple, bonus + 25); // Exact canonical name wins!
      } else if (low.includes(pattern)) {
        // Penalize slightly if name has many extra modifiers beyond the canonical staple
        const extraLen = Math.max(0, low.length - pattern.length);
        bestStaple = Math.max(bestStaple, bonus - Math.min(30, extraLen * 0.8));
      }
    }
  }
  score += bestStaple;

  // 2. Generic effective movement bonus (helps non-listed solid exercises rank above obscure ones)
  let genericBonus = 0;
  for (const [re, bonus] of GENERIC_EFFECTIVE_PATTERNS) {
    if (re.test(low)) {
      genericBonus = Math.max(genericBonus, bonus);
    }
  }
  score += genericBonus;

  // 3. Concise fundamental form bonus (classic exercises rarely have 7+ words)
  const wordCount = low.split(/[\s\-()]+/).filter(Boolean).length;
  if (wordCount <= 3) score += 16;
  else if (wordCount === 4) score += 10;
  else if (wordCount === 5) score += 4;
  else if (wordCount >= 7) score -= (wordCount - 6) * 6;

  // 4. Demote obscure / gimmick / duplicate-angle variants
  for (const [re, penalty] of OBSCURE_PENALTIES) {
    if (re.test(low)) {
      score += penalty;
    }
  }

  scoreCache.set(ex.id, score);
  return score;
}
