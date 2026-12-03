import React, { useEffect, useRef, useState } from 'react';
import {
  END_YEAR,
  SPLIT_YEAR,
  START_YEAR,
  TIMELINE_EVENTS,
  TIMELINE_TICKS,
  UNIVERSES,
  UNIVERSE_TOP,
} from '../data/multiverseData';

// Spatial constants for the horizontal SVG + HTML overlay
const START_X = 180;
const SPLIT_X = 1040;
const BRANCH_CURVE_WIDTH = 160;
const END_X = 3500;
const BASE_CANVAS_WIDTH = 3680;

const TOP_PADDING = 180;
const ROW_GAP = 54;
const BOTTOM_PADDING = 90;
const CANVAS_HEIGHT =
  TOP_PADDING + (UNIVERSES.length - 1) * ROW_GAP + BOTTOM_PADDING;

function getUniverseY(universeNumber) {
  const index = UNIVERSE_TOP - universeNumber;
  return TOP_PADDING + index * ROW_GAP;
}

const ORIGIN_Y =
  (getUniverseY(UNIVERSES[0]) + getUniverseY(UNIVERSES[UNIVERSES.length - 1])) / 2;

function yearToX(year) {
  if (year <= SPLIT_YEAR) {
    const ratio = (year - START_YEAR) / (SPLIT_YEAR - START_YEAR);
    return START_X + ratio * (SPLIT_X - START_X);
  }
  const ratio = (year - SPLIT_YEAR) / (END_YEAR - SPLIT_YEAR);
  return SPLIT_X + ratio * (END_X - SPLIT_X);
}

function formatYear(year) {
  return year < 0 ? `${Math.abs(year)} BC` : `${year} AD`;
}

export default function MultiverseTimeline() {
  const scrollContainerRef = useRef(null);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [canvasWidth, setCanvasWidth] = useState(BASE_CANVAS_WIDTH);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const selectedEvent =
    TIMELINE_EVENTS.find((evt) => evt.id === selectedEventId) || null;

  // Ensure the 20 timelines always reach the right screen edge even on ultrawide displays
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const updateWidth = () => {
      setCanvasWidth(Math.max(BASE_CANVAS_WIDTH, container.clientWidth));
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedEventId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMouseDown = (e) => {
    if (e.target.closest('.timeline-dot') || e.target.closest('.event-popover')) {
      return;
    }
    const container = scrollContainerRef.current;
    if (!container) return;

    dragState.current = {
      active: true,
      startX: e.pageX - container.offsetLeft,
      scrollLeft: container.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.active) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const x = e.pageX - container.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 4) {
      dragState.current.moved = true;
    }
    container.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleCanvasClick = (e) => {
    if (dragState.current.moved) return;
    if (!e.target.closest('.timeline-dot') && !e.target.closest('.event-popover')) {
      setSelectedEventId(null);
    }
  };

  const scrollToYear = (year) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const targetX = yearToX(year) - container.clientWidth * 0.35;
    container.scrollTo({
      left: Math.max(0, targetX),
      behavior: 'smooth',
    });
  };

  const branchEndX = SPLIT_X + BRANCH_CURVE_WIDTH;

  return (
    <div className="multiverse-shell">
      <header className="multiverse-header">
        <div className="header-title-group">
          <h1>Multiverse Timeline</h1>
          <p>
            Prime timeline from <strong>6942 BC</strong> fracturing into{' '}
            <strong>20 parallel universes</strong> at <strong>40 AD</strong> (#833 – #814)
          </p>
        </div>

        <div className="header-controls">
          <button type="button" onClick={() => scrollToYear(-6942)}>
            6942 BC Origin
          </button>
          <button type="button" onClick={() => scrollToYear(40)}>
            40 AD Fracture
          </button>
          <button type="button" onClick={() => scrollToYear(1600)}>
            Multiverse Era
          </button>
        </div>
      </header>

      <div
        ref={scrollContainerRef}
        className={`timeline-scroll-area ${isDragging ? 'is-dragging' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClick={handleCanvasClick}
      >
        <div
          className="timeline-canvas"
          style={{ width: `${canvasWidth}px`, height: `${CANVAS_HEIGHT}px` }}
        >
          {/* SVG Layer: Timeline lines, fracture curves, and year markers */}
          <svg
            className="timeline-svg"
            width={canvasWidth}
            height={CANVAS_HEIGHT}
            viewBox={`0 0 ${canvasWidth} ${CANVAS_HEIGHT}`}
          >
            {/* Vertical Year Guide Lines */}
            {TIMELINE_TICKS.map((tick) => {
              const x = yearToX(tick.year);
              const isSplit = tick.year === SPLIT_YEAR;
              return (
                <g key={tick.year}>
                  <line
                    x1={x}
                    y1={70}
                    x2={x}
                    y2={CANVAS_HEIGHT - 30}
                    stroke={isSplit ? '#b6ff00' : 'rgba(182, 255, 0, 0.16)'}
                    strokeWidth={isSplit ? 1.5 : 1}
                    strokeDasharray={isSplit ? '6 6' : '4 8'}
                  />
                  <text
                    x={x}
                    y={48}
                    textAnchor="middle"
                    fill="#b6ff00"
                    className="tick-label"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}

            {/* Single Prime Timeline extending to the left edge (x = 0 -> 40 AD) */}
            <line
              x1={0}
              y1={ORIGIN_Y}
              x2={SPLIT_X}
              y2={ORIGIN_Y}
              stroke="rgba(182, 255, 0, 0.28)"
              strokeWidth={10}
            />
            <line
              x1={0}
              y1={ORIGIN_Y}
              x2={SPLIT_X}
              y2={ORIGIN_Y}
              stroke="#b6ff00"
              strokeWidth={3.5}
            />

            {/* 20 Branched Timelines at 40 AD extending to the right edge (canvasWidth) */}
            {UNIVERSES.map((universeNumber) => {
              const targetY = getUniverseY(universeNumber);
              const ctrl1X = SPLIT_X + BRANCH_CURVE_WIDTH * 0.45;
              const ctrl2X = SPLIT_X + BRANCH_CURVE_WIDTH * 0.55;
              const pathData = [
                `M ${SPLIT_X} ${ORIGIN_Y}`,
                `C ${ctrl1X} ${ORIGIN_Y}, ${ctrl2X} ${targetY}, ${branchEndX} ${targetY}`,
                `L ${canvasWidth} ${targetY}`,
              ].join(' ');

              return (
                <g key={universeNumber}>
                  <path
                    d={pathData}
                    fill="none"
                    stroke="rgba(182, 255, 0, 0.22)"
                    strokeWidth={7}
                  />
                  <path
                    d={pathData}
                    fill="none"
                    stroke="#b6ff00"
                    strokeWidth={2.2}
                  />
                </g>
              );
            })}

            {/* 40 AD Fracture Anchor */}
            <circle cx={SPLIT_X} cy={ORIGIN_Y} r={6} fill="#b6ff00" />
          </svg>

          {/* Prime Timeline Label */}
          <div
            className="prime-label"
            style={{ left: `${START_X + 16}px`, top: `${ORIGIN_Y - 34}px` }}
          >
            Prime Timeline · 6942 BC
          </div>

          {/* Universe Labels (#833 at top -> #814 at bottom) */}
          {UNIVERSES.map((universeNumber) => (
            <div
              key={universeNumber}
              className="universe-label"
              style={{
                left: `${branchEndX + 12}px`,
                top: `${getUniverseY(universeNumber)}px`,
              }}
            >
              Universe #{universeNumber}
            </div>
          ))}

          {/* Interactive Event Dots */}
          {TIMELINE_EVENTS.map((evt) => {
            const x = yearToX(evt.year);
            const y = evt.universe === null ? ORIGIN_Y : getUniverseY(evt.universe);
            const isSelected = evt.id === selectedEventId;

            return (
              <button
                key={evt.id}
                type="button"
                aria-label={`${evt.title} (${formatYear(evt.year)})`}
                aria-expanded={isSelected}
                className={`timeline-dot ${isSelected ? 'is-selected' : ''}`}
                style={{ left: `${x}px`, top: `${y}px` }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEventId((prev) => (prev === evt.id ? null : evt.id));
                }}
              />
            );
          })}

          {/* Hover Box Shown Above Selected Event Dot */}
          {selectedEvent && (
            <div
              className="event-popover"
              role="dialog"
              aria-label={selectedEvent.title}
              style={{
                left: `${yearToX(selectedEvent.year)}px`,
                top: `${
                  selectedEvent.universe === null
                    ? ORIGIN_Y
                    : getUniverseY(selectedEvent.universe)
                }px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="event-popover-meta">
                <span>{formatYear(selectedEvent.year)}</span>
                <span>
                  {selectedEvent.universe === null
                    ? 'Prime Timeline'
                    : `Universe #${selectedEvent.universe}`}
                </span>
              </div>
              <h2 className="event-popover-title">{selectedEvent.title}</h2>
              <p className="event-popover-desc">{selectedEvent.description}</p>
              <div className="event-popover-footer">
                <a
                  href={selectedEvent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="learn-more-link"
                >
                  Learn more
                </a>
                <button
                  type="button"
                  className="close-popover-btn"
                  onClick={() => setSelectedEventId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}