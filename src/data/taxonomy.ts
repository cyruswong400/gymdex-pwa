export interface TaxonomyMeta {
  id: string;
  zh: string;
  en: string;
  group?: string;
  priority: number;
}

export const TARGET_GROUPS = [
  { id: 'push', label: '推系 · 胸與肩' },
  { id: 'pull', label: '拉系 · 背與斜方' },
  { id: 'arms', label: '手臂 · 二三頭與前臂' },
  { id: 'legs', label: '下肢 · 臀腿與小腿' },
  { id: 'core', label: '核心 · 心肺與其他' },
] as const;

export const TARGET_META: Record<string, TaxonomyMeta> = {
  pectorals: { id: 'pectorals', zh: '胸大肌', en: 'Pectorals', group: 'push', priority: 1 },
  delts: { id: 'delts', zh: '三角肌 / 肩', en: 'Delts', group: 'push', priority: 2 },
  'serratus anterior': { id: 'serratus anterior', zh: '前鋸肌', en: 'Serratus', group: 'push', priority: 3 },

  lats: { id: 'lats', zh: '背闊肌', en: 'Lats', group: 'pull', priority: 4 },
  'upper back': { id: 'upper back', zh: '上背 / 菱形肌', en: 'Upper Back', group: 'pull', priority: 5 },
  traps: { id: 'traps', zh: '斜方肌', en: 'Traps', group: 'pull', priority: 6 },
  spine: { id: 'spine', zh: '下背 / 豎脊肌', en: 'Spine', group: 'pull', priority: 7 },
  'levator scapulae': { id: 'levator scapulae', zh: '提肩胛肌 / 頸', en: 'Neck', group: 'pull', priority: 8 },

  biceps: { id: 'biceps', zh: '二頭肌', en: 'Biceps', group: 'arms', priority: 9 },
  triceps: { id: 'triceps', zh: '三頭肌', en: 'Triceps', group: 'arms', priority: 10 },
  forearms: { id: 'forearms', zh: '前臂', en: 'Forearms', group: 'arms', priority: 11 },

  glutes: { id: 'glutes', zh: '臀肌', en: 'Glutes', group: 'legs', priority: 12 },
  quads: { id: 'quads', zh: '股四頭肌 / 大腿前', en: 'Quads', group: 'legs', priority: 13 },
  hamstrings: { id: 'hamstrings', zh: '膕繩肌 / 大腿後', en: 'Hamstrings', group: 'legs', priority: 14 },
  calves: { id: 'calves', zh: '小腿', en: 'Calves', group: 'legs', priority: 15 },
  adductors: { id: 'adductors', zh: '大腿內收肌', en: 'Adductors', group: 'legs', priority: 16 },
  abductors: { id: 'abductors', zh: '髖外展肌', en: 'Abductors', group: 'legs', priority: 17 },

  abs: { id: 'abs', zh: '腹肌 / 核心', en: 'Abs', group: 'core', priority: 18 },
  'cardiovascular system': { id: 'cardiovascular system', zh: '心肺有氧', en: 'Cardio', group: 'core', priority: 19 },
};

export const EQUIPMENT_META: Record<string, TaxonomyMeta> = {
  dumbbell: { id: 'dumbbell', zh: '啞鈴', en: 'Dumbbell', priority: 1 },
  cable: { id: 'cable', zh: '繩索 / 龍門架', en: 'Cable', priority: 2 },
  barbell: { id: 'barbell', zh: '槓鈴', en: 'Barbell', priority: 3 },
  'body weight': { id: 'body weight', zh: '徒手', en: 'Body Weight', priority: 4 },
  'leverage machine': { id: 'leverage machine', zh: '固定器械', en: 'Machine', priority: 5 },
  'smith machine': { id: 'smith machine', zh: '史密斯機', en: 'Smith Machine', priority: 6 },
  kettlebell: { id: 'kettlebell', zh: '壺鈴', en: 'Kettlebell', priority: 7 },
  'ez barbell': { id: 'ez barbell', zh: 'W槓 / 曲槓', en: 'EZ Bar', priority: 8 },
  band: { id: 'band', zh: '彈力帶', en: 'Band', priority: 9 },
  weighted: { id: 'weighted', zh: '負重片/腰帶', en: 'Weighted', priority: 10 },
  'sled machine': { id: 'sled machine', zh: '滑橇 / 腿推機', en: 'Sled Machine', priority: 11 },
  assisted: { id: 'assisted', zh: '助力器械', en: 'Assisted', priority: 12 },
  'stability ball': { id: 'stability ball', zh: '健身球', en: 'Stability Ball', priority: 13 },
  'medicine ball': { id: 'medicine ball', zh: '藥球', en: 'Medicine Ball', priority: 14 },
  rope: { id: 'rope', zh: '繩索 / 戰繩', en: 'Rope', priority: 15 },
  'resistance band': { id: 'resistance band', zh: '阻力帶', en: 'Resistance Band', priority: 16 },
  roller: { id: 'roller', zh: '泡棉滾筒', en: 'Roller', priority: 17 },
  'bosu ball': { id: 'bosu ball', zh: '波速球', en: 'Bosu Ball', priority: 18 },
  'wheel roller': { id: 'wheel roller', zh: '健腹輪', en: 'Ab Wheel', priority: 19 },
  'olympic barbell': { id: 'olympic barbell', zh: '奧林匹克槓', en: 'Olympic Bar', priority: 20 },
  'trap bar': { id: 'trap bar', zh: '六角槓', en: 'Trap Bar', priority: 21 },
  'stationary bike': { id: 'stationary bike', zh: '飛輪車', en: 'Bike', priority: 22 },
  'elliptical machine': { id: 'elliptical machine', zh: '橢圓機', en: 'Elliptical', priority: 23 },
  'stepmill machine': { id: 'stepmill machine', zh: '樓梯機', en: 'Stepmill', priority: 24 },
  'skierg machine': { id: 'skierg machine', zh: '滑雪機', en: 'SkiErg', priority: 25 },
  'upper body ergometer': { id: 'upper body ergometer', zh: '手搖有氧機', en: 'Arm Ergometer', priority: 26 },
  hammer: { id: 'hammer', zh: '重錘', en: 'Hammer', priority: 27 },
  tire: { id: 'tire', zh: '輪胎', en: 'Tire', priority: 28 },
};

export const BODY_PART_ZH: Record<string, string> = {
  chest: '胸部',
  back: '背部',
  shoulders: '肩部',
  'upper arms': '上臂',
  'lower arms': '前臂',
  'upper legs': '大腿 / 臀',
  'lower legs': '小腿',
  waist: '腰腹核心',
  cardio: '心肺',
  neck: '頸部',
};

export const SECONDARY_MUSCLE_ZH: Record<string, string> = {
  triceps: '三頭肌',
  biceps: '二頭肌',
  shoulders: '三角肌',
  deltoids: '三角肌',
  'front deltoids': '前三角肌',
  'rear deltoids': '後三角肌',
  forearms: '前臂',
  abs: '腹肌',
  core: '核心',
  obliques: '腹斜肌',
  'lower back': '下背',
  'upper back': '上背',
  lats: '背闊肌',
  rhomboids: '菱形肌',
  traps: '斜方肌',
  trapezius: '斜方肌',
  chest: '胸肌',
  pectorals: '胸大肌',
  glutes: '臀肌',
  quadriceps: '股四頭肌',
  quads: '股四頭肌',
  hamstrings: '膕繩肌',
  calves: '小腿',
  'hip flexors': '髖屈肌',
  brachialis: '肱肌',
  'rotator cuff': '旋轉肌群',
  'serratus anterior': '前鋸肌',
  grip: '握力',
  wrists: '手腕',
  ankles: '腳踝',
  adductors: '大腿內側',
  abductors: '髖外展',
  neck: '頸部',
  shins: '脛前肌',
  feet: '足部',
  'inner thighs': '大腿內側',
};

export function getTargetZh(target: string): string {
  return TARGET_META[target]?.zh ?? target;
}

export function getTargetShortZh(target: string): string {
  const full = TARGET_META[target]?.zh ?? target;
  return full.split(' / ')[0];
}

export function getEquipmentZh(equipment: string): string {
  return EQUIPMENT_META[equipment]?.zh ?? equipment;
}

export function getEquipmentShortZh(equipment: string): string {
  const full = EQUIPMENT_META[equipment]?.zh ?? equipment;
  return full.split(' / ')[0];
}

export function getSecondaryZh(muscle: string): string {
  return SECONDARY_MUSCLE_ZH[muscle.toLowerCase()] ?? muscle;
}

export function formatTitleCase(name: string): string {
  return name.replace(/(^|\s|[-/(])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/**
 * Simplified -> Traditional normalization map for instant HK/TW/CN search matching.
 * Also maps common Cantonese / Taiwan / Mainland gym slang into canonical searchable tokens.
 */
const SIMP_TO_TRAD: Record<string, string> = {
  卧: '臥', 哑: '啞', 铃: '鈴', 杠: '槓', 绳: '繩', 龙: '龍', 门: '門',
  举: '舉', 飞: '飛', 鸟: '鳥', 头: '頭', 侧: '側', 弯: '彎', 阔: '闊',
  竖: '豎', 腘: '膕', 绳肌: '繩肌', 腹: '腹', 卷: '捲', 撑: '撐', 耸: '聳',
  双: '雙', 单: '單', 壶: '壺', 弹: '彈', 带: '帶', 轮: '輪', 药: '藥',
  练: '練', 习: '習', 体: '體', 压: '壓', 动: '動', 紧: '緊', 缓: '緩',
  脚: '腳', 腿: '腿', 髋: '髖', 颈: '頸', 背: '背', 胸: '胸', 肩: '肩',
  机: '機', 器: '器', 械: '械', 划: '划', 锤: '錘', 摆: '擺', 荡: '盪',
  锯: '鋸', 跃: '躍', 冲: '衝', 转: '轉', 悬: '懸', 挂: '掛', 负: '負',
  阶: '階', 扑: '撲', 玛: '瑪', 亚: '亞', 诺: '諾', 斯: '斯', 迈: '邁',
};

export function normalizeQuery(input: string): string {
  let out = input.trim().toLowerCase();
  if (!out) return '';
  let result = '';
  for (const ch of out) {
    result += SIMP_TO_TRAD[ch] ?? ch;
  }
  // Gym slang & abbreviation expansions
  const aliases: Array<[RegExp, string]> = [
    [/\bdb\b/g, 'dumbbell'],
    [/\bbb\b/g, 'barbell'],
    [/\bkb\b/g, 'kettlebell'],
    [/\bbw\b/g, 'body weight'],
    [/硬拉/g, '硬舉 deadlift'],
    [/俯臥撐/g, '伏地挺身 push-up'],
    [/掌上壓/g, '伏地挺身 push-up'],
    [/龍門架/g, '繩索 cable'],
    [/滑輪/g, '繩索 cable'],
    [/蝴蝶機/g, '夾胸 fly pec'],
    [/二頭/g, '二頭肌 biceps'],
    [/三頭/g, '三頭肌 triceps'],
    [/胸推/g, '臥推 bench press'],
    [/推胸/g, '臥推 chest press'],
    [/背肌/g, '背闊肌 lats'],
    [/練背/g, '背闊肌 上背'],
    [/練胸/g, '胸大肌 pectorals'],
    [/練肩/g, '三角肌 delts'],
    [/練腿/g, '股四頭肌 臀肌 膕繩肌'],
    [/練臀/g, '臀肌 glutes'],
    [/練腹/g, '腹肌 abs'],
  ];
  for (const [pattern, replacement] of aliases) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
