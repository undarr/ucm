import React from 'react';

export const TIMELINE_ERAS = [
  {
    id: 'ancient',
    name: 'Ancient',
    startYear: -6942,
  },
  {
    id: 'the-lau',
    name: 'Rule of Lau',
    startYear: 1799,
  },
  {
    id: 'am-times',
    name: 'A.M. times',
    startYear: 2018.723, // 2018.9.21
  },
  {
    id: 'wong-dynasty',
    name: 'The Wong Dynasty',
    startYear: 2027.0, // 2027.1.1+
  },
];

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

export default function Era({
  eras = TIMELINE_ERAS,
  yearToX,
  scrollLeft,
  stickyLeft = 26,
  topY = 34,
  viewportWidth,
  rightMargin = 24,
  fadeWidth = 44,
  isCompact = false,
}) {
  return (
    <div className="era-layer" style={{ top: `${topY}px` }}>
      {eras.map((era, index) => {
        const startWorldX = yearToX(era.startYear);
        const stuckWorldX = Math.max(scrollLeft + stickyLeft, startWorldX);
        const vx = stuckWorldX - scrollLeft;

        // Clip cleanly right before the next era as it slides in so text never collides
        let maxWidth;
        if (index < eras.length - 1) {
          const nextStartWorldX = yearToX(eras[index + 1].startYear);
          const nextStuckWorldX = Math.max(scrollLeft + stickyLeft, nextStartWorldX);
          const available = nextStuckWorldX - stuckWorldX - 8;
          if (available <= 8) {
            return null;
          }
          maxWidth = `${available}px`;
        }

        // Fade out if entering the right margin before scrolling into view
        const rightLimitVX = viewportWidth - rightMargin - 20;
        const opacity = clamp01((rightLimitVX - vx) / fadeWidth);

        return (
          <div
            key={era.id}
            className={`era-card ${isCompact ? 'is-compact' : ''}`}
            style={{
              left: `${stuckWorldX}px`,
              zIndex: 10 + index,
              opacity,
              maxWidth,
            }}
          >
            {era.name}
          </div>
        );
      })}
    </div>
  );
}