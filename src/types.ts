export interface Exercise {
  /** 4-digit ExerciseDB ID (e.g. "0001") */
  id: string;
  /** Original English exercise name (kept for gym recognition) */
  name: string;
  /** Concise Traditional Chinese movement hint for bilingual scanning */
  zhName: string;
  /** Body part (e.g. "chest", "back") */
  bp: string;
  /** Primary target muscle (e.g. "pectorals", "lats") */
  tg: string;
  /** Optional anatomical sub-region (e.g. "upper_chest", "rear_delt", "lower_abs") */
  sub?: string;
  /** Required equipment (e.g. "dumbbell", "cable") */
  eq: string;
  /** Primary synergist muscle group */
  mg: string;
  /** Secondary muscles array */
  sm: string[];
  /** instruction_steps.zh — default step-by-step Chinese array */
  zh: string[];
  /** instruction_steps.en — optional English step array */
  en: string[];
  /** 180x180 JPG filename inside /media/images/ */
  img: string;
  /** 180x180 GIF filename inside /media/videos/ */
  gif: string;
  /** Original ExerciseDB media_id for CDN / RapidAPI fallback */
  mid: string;
  /** Optional Public Domain HD real-person start/finish photo paths (free-exercise-db) */
  photos?: string[];
}

export type QuickTab = 'all' | 'favorites' | 'recent';

export interface AppSettings {
  /** Dark-mode OLED blend filter for white-background Gym Visual GIFs */
  darkBlendMedia: boolean;
  /** Default step instructions language ('zh' uses instruction_steps.zh) */
  stepLang: 'zh' | 'en';
  /** Optional RapidAPI ExerciseDB key for HD (360p/720p) GIFs */
  rapidApiKey: string;
  /** Preferred RapidAPI resolution when key is provided */
  rapidApiResolution: '180' | '360' | '720';
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
