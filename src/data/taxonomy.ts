export interface TaxonomyMeta {
  id: string;
  zh: string;
  en: string;
  group?: string;
  priority: number;
}

export interface SubTargetMeta {
  id: string;
  parent: string;
  zh: string;
  shortZh: string;
  en: string;
}

/**
 * Granular sub-muscle subdivisions for Chest, Shoulders, and Abs
 * (used across Body Map quick picker, Target Filter drawer, List sub-tabs, and Search).
 */
export const SUB_TARGETS: Record<string, SubTargetMeta[]> = {
  pectorals: [
    { id: 'upper_chest', parent: 'pectorals', zh: '上胸', shortZh: '上胸', en: 'Upper Chest' },
    { id: 'mid_chest', parent: 'pectorals', zh: '中胸', shortZh: '中胸', en: 'Mid Chest' },
    { id: 'lower_chest', parent: 'pectorals', zh: '下胸', shortZh: '下胸', en: 'Lower Chest' },
  ],
  delts: [
    { id: 'front_delt', parent: 'delts', zh: '前肩 / 前束', shortZh: '前肩', en: 'Front Delt' },
    { id: 'side_delt', parent: 'delts', zh: '中肩 / 側束', shortZh: '中肩', en: 'Side Delt' },
    { id: 'rear_delt', parent: 'delts', zh: '後肩 / 後束', shortZh: '後肩', en: 'Rear Delt' },
  ],
  abs: [
    { id: 'upper_abs', parent: 'abs', zh: '上腹 / 核心', shortZh: '上腹', en: 'Upper Abs' },
    { id: 'lower_abs', parent: 'abs', zh: '下腹', shortZh: '下腹', en: 'Lower Abs' },
    { id: 'obliques', parent: 'abs', zh: '側腹 / 腹斜肌', shortZh: '側腹', en: 'Obliques' },
  ],
};

export const SUB_TARGET_BY_ID: Record<string, SubTargetMeta> = Object.values(SUB_TARGETS)
  .flat()
  .reduce<Record<string, SubTargetMeta>>((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});

export function getSubTargetZh(subId?: string | null): string {
  if (!subId) return '';
  return SUB_TARGET_BY_ID[subId]?.zh ?? '';
}

export function getSubTargetShortZh(subId?: string | null): string {
  if (!subId) return '';
  return SUB_TARGET_BY_ID[subId]?.shortZh ?? '';
}

export function getWholeTargetLabel(target: string): string {
  if (target === 'pectorals') return '整個胸';
  if (target === 'delts') return '整個肩';
  if (target === 'abs') return '全部腹肌';
  return `全部${getTargetShortZh(target)}`;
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
 * Simplified -> Traditional normalization map + rich HK/TW/CN gym slang dictionary
 * so searches like "面拉", "臉拉", "上胸", "後肩", "蝴蝶機", "硬拉", "龍門架", "db" always hit effortlessly.
 */
const SIMP_TO_TRAD: Record<string, string> = {
  卧: '臥', 哑: '啞', 铃: '鈴', 杠: '槓', 绳: '繩', 龙: '龍', 门: '門',
  举: '舉', 飞: '飛', 鸟: '鳥', 头: '頭', 侧: '側', 弯: '彎', 阔: '闊',
  竖: '豎', 腘: '膕', 腹: '腹', 卷: '捲', 撑: '撐', 耸: '聳', 脸: '臉',
  双: '雙', 单: '單', 壶: '壺', 弹: '彈', 带: '帶', 轮: '輪', 药: '藥',
  练: '練', 习: '習', 体: '體', 压: '壓', 动: '動', 紧: '緊', 缓: '緩',
  脚: '腳', 腿: '腿', 髋: '髖', 颈: '頸', 背: '背', 胸: '胸', 肩: '肩',
  机: '機', 器: '器', 械: '械', 划: '划', 锤: '錘', 摆: '擺', 荡: '盪',
  锯: '鋸', 跃: '躍', 冲: '衝', 转: '轉', 悬: '懸', 挂: '掛', 负: '負',
  阶: '階', 扑: '撲', 玛: '瑪', 亚: '亞', 诺: '諾', 斯: '斯', 迈: '邁',
  后: '後', 杆: '桿', 启: '啟', 着: '著', 夹: '夾', 蝶: '蝶', 牧: '牧',
  师: '師', 凳: '凳', 屈: '屈', 伸: '伸', 踵: '踵', 臀: '臀', 桥: '橋',
};

export function normalizeQuery(input: string): string {
  const out = input.trim().toLowerCase();
  if (!out) return '';
  let result = '';
  for (const ch of out) {
    result += SIMP_TO_TRAD[ch] ?? ch;
  }
  const aliases: Array<[RegExp, string]> = [
    [/\bdb\b/g, 'dumbbell'],
    [/\bbb\b/g, 'barbell'],
    [/\bkb\b/g, 'kettlebell'],
    [/\bbw\b/g, 'body weight'],
    [/\bface\s*pull(s)?\b/g, '面拉'],
    [/臉拉/g, '面拉'],
    [/繩索拉臉/g, '面拉'],
    [/直臂下拉/g, '直臂下壓'],
    [/\bstraight[- ]?arm\s*pull[- ]?down(s)?\b/g, '直臂下壓'],
    [/過頭臂屈伸/g, '過頭 三頭'],
    [/過頭三頭/g, '過頭 三頭'],
    [/法式推舉/g, 'lying triceps extension'],
    [/碎顱者/g, 'skull'],
    [/仰臥臂屈伸/g, 'lying triceps extension'],
    [/雙槓撐體/g, '雙槓臂屈伸'],
    [/俯身飛鳥/g, 'rear fly'],
    [/反向飛鳥/g, 'reverse fly'],
    [/二頭彎舉/g, 'biceps curl'],
    [/斜板彎舉/g, 'incline curl'],
    [/弓箭步/g, '弓步蹲'],
    [/箭步蹲/g, '弓步蹲'],
    [/倒蹬/g, 'leg press'],
    [/腿舉/g, 'leg press'],
    [/勾腿/g, 'leg curl'],
    [/夾腿機/g, 'hip adduction'],
    [/夾腿/g, 'hip adduction'],
    [/分腿機/g, 'hip abduction'],
    [/懸垂舉腿/g, 'hanging leg raise'],
    [/棒式/g, 'plank'],
    [/硬拉/g, '硬舉'],
    [/俯臥撐/g, '伏地挺身'],
    [/掌上壓/g, '伏地挺身'],
    [/龍門架/g, '繩索'],
    [/滑輪/g, '繩索'],
    [/高位下拉/g, '下拉'],
    [/蝴蝶機/g, '夾胸'],
    [/夾胸/g, '飛鳥'],
    [/牧師凳/g, 'preacher'],
    [/山羊挺身/g, 'hyperextension'],
    [/保加利亞/g, 'split squat'],
    [/羅馬尼亞/g, 'romanian'],
    [/哈克/g, 'hack squat'],
    [/側肩/g, '中肩'],
    [/側束/g, '中肩'],
    [/中束/g, '中肩'],
    [/前束/g, '前肩'],
    [/後束/g, '後肩'],
    [/二頭/g, '二頭肌'],
    [/三頭/g, '三頭肌'],
    [/胸推/g, '臥推'],
    [/推胸/g, '臥推'],
    [/背肌/g, '背闊肌'],
    [/練背/g, '背闊肌'],
    [/練胸/g, '胸大肌'],
    [/練肩/g, '三角肌'],
    [/練腿/g, '股四頭肌'],
    [/練臀/g, '臀肌'],
    [/練腹/g, '腹肌'],
    [/人魚線/g, '側腹'],
  ];
  for (const [pattern, replacement] of aliases) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
