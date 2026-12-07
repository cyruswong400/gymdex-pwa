import React from 'react';
import { BODY_MAP_DATA, type BodyGender, type BodySide } from '../data/bodyMapPaths';
import { getTargetShortZh } from '../data/taxonomy';

interface InteractiveBodyMapProps {
  gender: BodyGender;
  side: BodySide;
  activeTarget: string | null;
  hoveredTarget: string | null;
  targetCounts: Map<string, number>;
  mini?: boolean;
  onSelectTarget?: (target: string) => void;
  onHoverTarget?: (target: string | null) => void;
  className?: string;
}

export const InteractiveBodyMap: React.FC<InteractiveBodyMapProps> = ({
  gender,
  side,
  activeTarget,
  hoveredTarget,
  targetCounts,
  mini = false,
  onSelectTarget,
  onHoverTarget,
  className = '',
}) => {
  const data = BODY_MAP_DATA[gender][side];

  return (
    <svg
      viewBox={data.viewBox}
      className={`select-none ${className}`}
      role={mini ? 'presentation' : 'img'}
      aria-label={mini ? undefined : `人體肌肉圖 (${side === 'front' ? '正面' : '背面'})`}
    >
      {/* Crisp MuscleWiki-style outer white silhouette contour */}
      <g>
        {data.outlines.map((d, idx) => (
          <path
            key={`outline-${idx}`}
            d={d}
            fill="#0B0C10"
            stroke={mini ? '#C8CDD6' : '#F0F2F7'}
            strokeWidth={mini ? 2.2 : 3.2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>

      {/* Muscle & Structural Regions */}
      {data.regions.map((region) => {
        const isInteractive = Boolean(region.target) && !mini;
        const count = region.target ? (targetCounts.get(region.target) ?? 0) : 0;
        const isAvailable = !region.target || count > 0;
        const isHighlighted =
          Boolean(region.target) &&
          (activeTarget === region.target || hoveredTarget === region.target);

        let fill = '#181A22'; // non-interactive anatomy (head, hands, knees, feet)
        let stroke = '#3E434E';
        let strokeWidth = mini ? 0.6 : 1.1;

        if (region.target) {
          if (mini) {
            fill = '#6D727D';
            stroke = '#0B0C10';
            strokeWidth = 0.8;
          } else if (isHighlighted) {
            fill = '#FF5A3C';
            stroke = '#FFE4DE';
            strokeWidth = 1.6;
          } else if (!isAvailable) {
            fill = '#252832';
            stroke = '#0B0C10';
            strokeWidth = 1;
          } else {
            fill = '#707580';
            stroke = '#0B0C10';
            strokeWidth = 1.1;
          }
        }

        return (
          <g
            key={region.slug}
            role={isInteractive && isAvailable ? 'button' : undefined}
            tabIndex={isInteractive && isAvailable ? 0 : undefined}
            aria-label={
              isInteractive && region.target
                ? `${getTargetShortZh(region.target)} (${count} 個動作)`
                : undefined
            }
            onClick={
              isInteractive && region.target && isAvailable
                ? () => onSelectTarget?.(region.target!)
                : undefined
            }
            onKeyDown={
              isInteractive && region.target && isAvailable
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTarget?.(region.target!);
                    }
                  }
                : undefined
            }
            onMouseEnter={
              isInteractive && region.target && isAvailable
                ? () => onHoverTarget?.(region.target!)
                : undefined
            }
            onMouseLeave={
              isInteractive ? () => onHoverTarget?.(null) : undefined
            }
            style={{
              cursor: isInteractive && isAvailable ? 'pointer' : 'default',
              filter: isHighlighted ? 'drop-shadow(0 0 12px rgba(255, 90, 60, 0.55))' : undefined,
              transition: 'fill 120ms ease, filter 120ms ease, opacity 120ms ease',
            }}
          >
            {region.paths.map((d, i) => (
              <path
                key={`${region.slug}-${i}`}
                d={d}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
