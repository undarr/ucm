import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  END_YEAR,
  SPLIT_YEAR,
  START_YEAR,
  TIMELINE_EVENTS,
  TIMELINE_TICKS,
  UNIVERSES,
  UNIVERSE_TOP,
} from '../data/multiverseData';

// Horizontal segment geometry
const START_X = 180;
const SPLIT_X = 1040;
const BRANCH_CURVE_WIDTH = 140;
const BRANCH_END_X = SPLIT_X + BRANCH_CURVE_WIDTH; // 1180
const TRANSITION_START_X = 1320;
const TRANSITION_END_X = 1480;
const END_X = 3900;
const BASE_CANVAS_WIDTH = 4080;

// Vertical geometry
const TOP_PADDING = 180;
const ROW_GAP = 54;
const BOTTOM_PADDING = 90;
const MIN_Y = TOP_PADDING;
const MAX_Y = TOP_PADDING + (UNIVERSES.length - 1) * ROW_GAP;
const CANVAS_HEIGHT = MAX_Y + BOTTOM_PADDING;

function getUniverseY(universeNumber) {
  const index = UNIVERSE_TOP - universeNumber;
  return TOP_PADDING + index * ROW_GAP;
}

const ORIGIN_Y = (MIN_Y + MAX_Y) / 2;

function getSpreadY(activeIndex, activeCount) {
  if (activeCount <= 1) return ORIGIN_Y;
  return MIN_Y + (activeIndex / (activeCount - 1)) * (MAX_Y - MIN_Y);
}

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

  // Post-fracture universe visibility state (all 20 active initially)
  const [activeUniverses, setActiveUniverses] = useState(() => new Set(UNIVERSES));
  const [isToggleBarOpen, setIsToggleBarOpen] = useState(true);

  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const isOnlyOneActive = activeUniverses.size === 1;
  const visibleUniverses = useMemo(
    () => UNIVERSES.filter((u) => activeUniverses.has(u)),
    [activeUniverses]
  );

  // Map each active universe to its evenly spread post-transition Y coordinate
  const spreadYByUniverse = useMemo(() => {
    const map = new Map();
    visibleUniverses.forEach((u, index) => {
      map.set(u, getSpreadY(index, visibleUniverses.length));
    });
    return map;
  }, [visibleUniverses]);

  // Compute thin dashed gap lines whenever >= 1 disabled timeline sits between 2 active ones
  const disabledGapLines = useMemo(() => {
    const gaps = [];
    for (let i = 0; i < visibleUniverses.length - 1; i += 1) {
      const upperActive = visibleUniverses[i];
      const lowerActive = visibleUniverses[i + 1];
      const disabledCount = upperActive - lowerActive - 1;

      if (disabledCount >= 1) {
        const firstDisabled = upperActive - 1;
        const lastDisabled = lowerActive + 1;
        const upperY = spreadYByUniverse.get(upperActive);
        const lowerY = spreadYByUniverse.get(lowerActive);
        const gapY = (upperY + lowerY) / 2;
        const tag =
          firstDisabled === lastDisabled
            ? `#${firstDisabled}`
            : `#${firstDisabled}-#${lastDisabled}`;

        gaps.push({
          id: `gap-${firstDisabled}-${lastDisabled}`,
          y: gapY,
          tag,
        });
      }
    }
    return gaps;
  }, [visibleUniverses, spreadYByUniverse]);

  const selectedEvent =
    TIMELINE_EVENTS.find(
      (evt) =>
        evt.id === selectedEventId &&
        (evt.universe === null || activeUniverses.has(evt.universe))
    ) || null;

  // Ensure timelines always reach the right screen edge even on ultrawide displays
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

  const toggleUniverse = (universeNumber) => {
    if (activeUniverses.has(universeNumber)) {
      if (activeUniverses.size <= 1) return;

      const next = new Set(activeUniverses);
      next.delete(universeNumber);
      setActiveUniverses(next);

      if (selectedEvent?.universe === universeNumber) {
        setSelectedEventId(null);
      }
    } else {
      const next = new Set(activeUniverses);
      next.add(universeNumber);
      setActiveUniverses(next);
    }
  };

  const enableAllUniverses = () => {
    setActiveUniverses(new Set(UNIVERSES));
  };

  const isolateSingleUniverse = () => {
    const firstActive = visibleUniverses[0] ?? UNIVERSES[0];
    setActiveUniverses(new Set([firstActive]));
    if (
      selectedEvent &&
      selectedEvent.universe !== null &&
      selectedEvent.universe !== firstActive
    ) {
      setSelectedEventId(null);
    }
  };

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

  // Event dot Y uses spreadY after Transition X (all post-40AD events sit > TRANSITION_END_X)
  const getEventY = (evt) => {
    if (evt.universe === null) return ORIGIN_Y;
    return spreadYByUniverse.get(evt.universe) ?? getUniverseY(evt.universe);
  };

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
          <button
            type="button"
            className={`toggle-bar-btn ${isToggleBarOpen ? 'is-open' : ''}`}
            aria-expanded={isToggleBarOpen}
            onClick={() => setIsToggleBarOpen((prev) => !prev)}
          >
            Universes ({activeUniverses.size}/{UNIVERSES.length}){' '}
            {isToggleBarOpen ? '▴' : '▾'}
          </button>
        </div>
      </header>

      {/* Post-Fracture Timeline Toggle Panel */}
      {isToggleBarOpen && (
        <section
          className="universe-toggle-bar"
          aria-label="Post-fracture timeline visibility controls"
        >
          <div className="universe-toggle-summary">
            <span className="toggle-bar-heading">Post-Fracture Timelines</span>
            <span className="toggle-bar-status">
              {activeUniverses.size} / {UNIVERSES.length} on
              {isOnlyOneActive && (
                <span className="min-one-badge"> · Min 1 required</span>
              )}
            </span>
            <div className="toggle-bar-actions">
              <button
                type="button"
                className="action-chip"
                onClick={enableAllUniverses}
                disabled={activeUniverses.size === UNIVERSES.length}
              >
                All On
              </button>
              <button
                type="button"
                className="action-chip"
                onClick={isolateSingleUniverse}
                disabled={isOnlyOneActive}
              >
                Isolate 1
              </button>
            </div>
          </div>

          <div className="universe-pill-grid">
            {UNIVERSES.map((universeNumber) => {
              const isOn = activeUniverses.has(universeNumber);
              const isLocked = isOn && isOnlyOneActive;

              return (
                <button
                  key={universeNumber}
                  type="button"
                  aria-pressed={isOn}
                  disabled={isLocked}
                  title={
                    isLocked
                      ? 'At least 1 timeline must stay on'
                      : `Toggle Universe #${universeNumber} ${isOn ? 'off' : 'on'}`
                  }
                  className={`universe-pill ${isOn ? 'is-on' : 'is-off'} ${
                    isLocked ? 'is-locked' : ''
                  }`}
                  onClick={() => toggleUniverse(universeNumber)}
                >
                  <span className="pill-dot" />
                  <span>#{universeNumber}</span>
                  {isLocked && <span className="pill-lock">🔒</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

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
          {/* SVG Layer: Timeline lines, fracture curves, transition X, and dashed gaps */}
          <svg
            className="timeline-svg"
            width={canvasWidth}
            height={CANVAS_HEIGHT}
            viewBox={`0 0 ${canvasWidth} ${CANVAS_HEIGHT}`}
          >
            <defs>
              {/* Smooth fade-out at Transition X for disabled timelines */}
              <linearGradient
                id="disabled-fade-out"
                gradientUnits="userSpaceOnUse"
                x1={TRANSITION_START_X}
                y1="0"
                x2={TRANSITION_START_X + 90}
                y2="0"
              >
                <stop offset="0%" stopColor="#b6ff00" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#b6ff00" stopOpacity="0" />
              </linearGradient>
            </defs>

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

            {/* 40 AD Fracture Segment (always fractures into all 20 timelines) + Transition X */}
            {UNIVERSES.map((universeNumber) => {
              const origY = getUniverseY(universeNumber);
              const isOn = activeUniverses.has(universeNumber);
              const ctrl1X = SPLIT_X + BRANCH_CURVE_WIDTH * 0.45;
              const ctrl2X = SPLIT_X + BRANCH_CURVE_WIDTH * 0.55;

              if (!isOn) {
                const preTransitionPath = [
                  `M ${SPLIT_X} ${ORIGIN_Y}`,
                  `C ${ctrl1X} ${ORIGIN_Y}, ${ctrl2X} ${origY}, ${BRANCH_END_X} ${origY}`,
                  `L ${TRANSITION_START_X} ${origY}`,
                ].join(' ');

                return (
                  <g key={universeNumber}>
                    <path
                      d={preTransitionPath}
                      fill="none"
                      stroke="rgba(182, 255, 0, 0.35)"
                      strokeWidth={1.6}
                    />
                    <line
                      x1={TRANSITION_START_X}
                      y1={origY}
                      x2={TRANSITION_START_X + 90}
                      y2={origY}
                      stroke="url(#disabled-fade-out)"
                      strokeWidth={1.6}
                    />
                  </g>
                );
              }

              const spreadY = spreadYByUniverse.get(universeNumber);
              const transCtrl1X =
                TRANSITION_START_X + (TRANSITION_END_X - TRANSITION_START_X) * 0.45;
              const transCtrl2X =
                TRANSITION_START_X + (TRANSITION_END_X - TRANSITION_START_X) * 0.55;

              const fullActivePath = [
                `M ${SPLIT_X} ${ORIGIN_Y}`,
                `C ${ctrl1X} ${ORIGIN_Y}, ${ctrl2X} ${origY}, ${BRANCH_END_X} ${origY}`,
                `L ${TRANSITION_START_X} ${origY}`,
                `C ${transCtrl1X} ${origY}, ${transCtrl2X} ${spreadY}, ${TRANSITION_END_X} ${spreadY}`,
                `L ${canvasWidth} ${spreadY}`,
              ].join(' ');

              return (
                <g key={universeNumber}>
                  <path
                    d={fullActivePath}
                    fill="none"
                    stroke="rgba(182, 255, 0, 0.22)"
                    strokeWidth={7}
                  />
                  <path
                    d={fullActivePath}
                    fill="none"
                    stroke="#b6ff00"
                    strokeWidth={2.2}
                  />
                </g>
              );
            })}

            {/* Thin Dashed Lines for Disabled Gaps Between Active Timelines (no circles) */}
            {disabledGapLines.map((gap) => (
              <line
                key={gap.id}
                x1={TRANSITION_END_X}
                y1={gap.y}
                x2={canvasWidth}
                y2={gap.y}
                stroke="rgba(182, 255, 0, 0.55)"
                strokeWidth={1.3}
                strokeDasharray="6 6"
              />
            ))}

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

          {/* 40 AD Fracture Universe #8XX Labels (all 20 shown in fracture segment) */}
          {UNIVERSES.map((universeNumber) => {
            const isOn = activeUniverses.has(universeNumber);
            return (
              <div
                key={universeNumber}
                className={`universe-label ${isOn ? '' : 'is-dimmed'}`}
                style={{
                  left: `${BRANCH_END_X + 10}px`,
                  top: `${getUniverseY(universeNumber)}px`,
                }}
              >
                Universe #{universeNumber}
              </div>
            );
          })}

          {/* Sticky Post-Transition Tags (#8XX for active, #8XX / #8XX-#8YY for dashed gaps) */}
          <div
            className="post-transition-sticky-track"
            style={{
              left: `${TRANSITION_END_X}px`,
              width: `${canvasWidth - TRANSITION_END_X}px`,
            }}
          >
            <div className="post-transition-sticky-column">
              {visibleUniverses.map((universeNumber) => (
                <div
                  key={universeNumber}
                  className="sticky-short-tag"
                  style={{ top: `${spreadYByUniverse.get(universeNumber)}px` }}
                >
                  #{universeNumber}
                </div>
              ))}

              {disabledGapLines.map((gap) => (
                <div
                  key={gap.id}
                  className="sticky-short-tag is-gap-tag"
                  style={{ top: `${gap.y}px` }}
                >
                  {gap.tag}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Event Dots (never placed on dashed gap lines) */}
          {TIMELINE_EVENTS.filter(
            (evt) => evt.universe === null || activeUniverses.has(evt.universe)
          ).map((evt) => {
            const x = yearToX(evt.year);
            const y = getEventY(evt);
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
                top: `${getEventY(selectedEvent)}px`,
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