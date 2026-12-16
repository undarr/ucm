import React from 'react';

export default function Arrow({
  arrows,
  eventsById,
  activeUniverses,
  getEventX,
  getArrowY,
  getArrowOpacity,
  hoveredGroupId,
  selectedGroupId,
  canvasWidth,
  canvasHeight,
  isCompactX = false,
}) {
  return (
    <svg
      className="arrows-svg"
      width={canvasWidth}
      height={canvasHeight}
      viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
      aria-hidden="true"
    >
      {arrows.map((arrow) => {
        const fromEvt = eventsById.get(arrow.fromEventId);
        const toEvt = eventsById.get(arrow.toEventId);
        if (!fromEvt || !toEvt) return null;
        if (fromEvt.groupId !== arrow.groupId || toEvt.groupId !== arrow.groupId) {
          return null;
        }

        const isFromActive =
          fromEvt.universe === null || activeUniverses.has(fromEvt.universe);
        const isToActive =
          toEvt.universe === null || activeUniverses.has(toEvt.universe);

        // Appears only if at least 1 of the 2 events is on an active timeline
        if (!isFromActive && !isToActive) return null;

        const x1 = getEventX(fromEvt);
        const y1 = getArrowY(fromEvt);
        const x2 = getEventX(toEvt);
        const y2 = getArrowY(toEvt);
        if (y1 == null || y2 == null) return null;

        const direction = arrow.direction === 'right' ? 'right' : 'left';
        const dy = Math.abs(y2 - y1);
        const arcScale = isCompactX ? 0.65 : 1;
        const arcOffset = Math.max(20, Math.min(68, dy * 0.26)) * arcScale;

        const ctrlX =
          direction === 'right'
            ? Math.max(x1, x2) + arcOffset
            : Math.min(x1, x2) - arcOffset;

        // Cubic Bezier control points
        const cx1 = ctrlX;
        const cy1 = dy < 4 ? (direction === 'right' ? y1 + 24 : y1 - 24) : y1;
        const cx2 = ctrlX;
        const cy2 = dy < 4 ? (direction === 'right' ? y2 + 24 : y2 - 24) : y2;

        const pathData = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;

        // Exact midpoint B(0.5) and tangent B'(0.5) for the directional triangle
        const midX = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2;
        const midY = 0.125 * y1 + 0.375 * cy1 + 0.375 * cy2 + 0.125 * y2;
        const tanX = 0.75 * (x2 - x1 + cx2 - cx1);
        const tanY = 0.75 * (y2 - y1 + cy2 - cy1);
        const angleDeg = (Math.atan2(tanY, tanX) * 180) / Math.PI;

        const opacity = getArrowOpacity(x1, x2, midX, fromEvt, toEvt);
        if (opacity <= 0.01) return null;

        const isLit =
          hoveredGroupId === arrow.groupId || selectedGroupId === arrow.groupId;

        return (
          <g key={arrow.id} style={{ opacity }}>
            {isLit && (
              <path
                d={pathData}
                fill="none"
                stroke="rgba(182, 255, 0, 0.3)"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
            )}
            <path
              d={pathData}
              fill="none"
              stroke={isLit ? '#b6ff00' : 'rgba(182, 255, 0, 0.26)'}
              strokeWidth={isLit ? 2.1 : 1.3}
              strokeLinecap="round"
            />
            <polygon
              points={isLit ? '4.6,0 -4.6,-7.2 -4.6,7.2' : '4,0 -4,-6 -4,6'}
              fill={isLit ? '#b6ff00' : 'rgba(182, 255, 0, 0.45)'}
              transform={`translate(${midX}, ${midY}) rotate(${angleDeg})`}
            />
          </g>
        );
      })}
    </svg>
  );
}