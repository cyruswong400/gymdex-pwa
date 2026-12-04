import React from 'react';

interface MuscleSilhouetteProps {
  target: string;
  bodyPart: string;
  className?: string;
}

/**
 * Clean minimal anatomical vector silhouette used as a graceful fallback
 * whenever an image/GIF is unavailable (e.g. completely offline uncached or dead link).
 */
export const MuscleSilhouette: React.FC<MuscleSilhouetteProps> = ({
  target,
  bodyPart,
  className = 'w-16 h-16',
}) => {
  const t = target.toLowerCase();
  const bp = bodyPart.toLowerCase();

  const active = '#FF6B4A';
  const idle = '#2A3040';

  const isChest = t === 'pectorals' || t === 'serratus anterior' || bp === 'chest';
  const isDelts = t === 'delts' || t === 'traps' || t === 'levator scapulae' || bp === 'shoulders' || bp === 'neck';
  const isBack = t === 'lats' || t === 'upper back' || t === 'spine' || bp === 'back';
  const isArms = t === 'biceps' || t === 'triceps' || bp === 'upper arms';
  const isForearms = t === 'forearms' || bp === 'lower arms';
  const isAbs = t === 'abs' || bp === 'waist';
  const isGlutesOrThigh =
    t === 'glutes' || t === 'quads' || t === 'hamstrings' || t === 'adductors' || t === 'abductors' || bp === 'upper legs';
  const isCalves = t === 'calves' || bp === 'lower legs';
  const isCardio = t === 'cardiovascular system' || bp === 'cardio';

  return (
    <svg viewBox="0 0 80 110" fill="none" className={className} aria-hidden="true">
      {/* Head */}
      <circle cx="40" cy="14" r="7.5" fill={t === 'levator scapulae' ? active : idle} />
      {/* Shoulders / Delts */}
      <ellipse cx="22" cy="31" rx="6.5" ry="5.5" fill={isDelts || isCardio ? active : idle} />
      <ellipse cx="58" cy="31" rx="6.5" ry="5.5" fill={isDelts || isCardio ? active : idle} />
      {/* Upper Torso / Chest / Back */}
      <path
        d="M26 26 H54 L51 47 H29 Z"
        fill={isChest || isBack || isCardio ? active : idle}
      />
      {/* Core / Abs */}
      <rect
        x="30.5"
        y="48.5"
        width="19"
        height="15"
        rx="3"
        fill={isAbs || isCardio ? active : idle}
      />
      {/* Upper Arms */}
      <rect
        x="15.5"
        y="36"
        width="6.5"
        height="17"
        rx="3.2"
        transform="rotate(8 18 44)"
        fill={isArms ? active : idle}
      />
      <rect
        x="58"
        y="36"
        width="6.5"
        height="17"
        rx="3.2"
        transform="rotate(-8 61 44)"
        fill={isArms ? active : idle}
      />
      {/* Forearms */}
      <rect
        x="13"
        y="53"
        width="5.5"
        height="16"
        rx="2.7"
        transform="rotate(5 15 61)"
        fill={isForearms ? active : idle}
      />
      <rect
        x="61.5"
        y="53"
        width="5.5"
        height="16"
        rx="2.7"
        transform="rotate(-5 64 61)"
        fill={isForearms ? active : idle}
      />
      {/* Thighs / Glutes */}
      <rect
        x="29"
        y="65.5"
        width="9.5"
        height="21"
        rx="4"
        fill={isGlutesOrThigh || isCardio ? active : idle}
      />
      <rect
        x="41.5"
        y="65.5"
        width="9.5"
        height="21"
        rx="4"
        fill={isGlutesOrThigh || isCardio ? active : idle}
      />
      {/* Calves */}
      <rect
        x="30"
        y="88.5"
        width="7.5"
        height="17"
        rx="3.5"
        fill={isCalves || isCardio ? active : idle}
      />
      <rect
        x="42.5"
        y="88.5"
        width="7.5"
        height="17"
        rx="3.5"
        fill={isCalves || isCardio ? active : idle}
      />
    </svg>
  );
};
