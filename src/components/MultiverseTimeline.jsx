import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  postYearToRatio,
  ratioToPostYear,
  SPLIT_YEAR,
  START_YEAR,
  TIMELINE_ARROWS,
  TIMELINE_EVENTS,
  TIMELINE_TICKS,
  MODAL_UNIVERSES,
  UNIVERSES,
  ZOOM_TIMES,
} from '../data/multiverseData';
import Arrow from './Arrow';
import Era from './Era';


// Left margin sits slightly to the left of the sticky tags (26px)
const LEFT_MARGIN = 16;
const STICKY_TAG_LEFT = 26;
const RIGHT_MARGIN = 24;
const FADE_WIDTH = 44;
const POPUP_WIDTH = 270;

const ZOOM_TIME_TARGET_VIEWPORT_SHARE = 0.3; // Expanded zoomtime segment takes 30% of viewport width
const ZOOM_TIME_DURATION_MS = 500; // 0.5s smooth animation

// #833+#832 merge 2026-10-01, +#831 2026-11-01, +#830 2026-12-01 into #83X (forever)
const MERGE_DATES = [2026 + 9 / 12, 2026 + 10 / 12, 2026 + 11 / 12];
const MERGE_UNIVERSES = [833, 832, 831, 830];

function formatYear(year) {
  return year < 0 ? `${Math.abs(year)} BC` : `${year} AD`;
}

function formatTrackedYear(year) {
  const floored = Math.floor(year);
  if (floored < 0) return `${Math.abs(floored)} BC`;
  if (floored < 1000) return `${floored} AD`;
  return `${floored}`;
}

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Piecewise warp for active/animating zoomtime windows.
 * At progress=1 a window takes ZOOM_TIME_TARGET_VIEWPORT_SHARE (30%) of the
 * viewport width; the remaining timeline shrinks proportionally so the total
 * canvas width stays at the exact horizontal zoom ratio (4x is 4x).
 */
function buildZoomTimeWarp(zoomProgressMap, targetSegmentPx, basePostSpanPx) {
  const targetShare = Math.min(0.9, targetSegmentPx / basePostSpanPx);
  const segments = [];
  zoomProgressMap.forEach((progress, id) => {
    if (progress <= 0.0001) return;
    const zt = ZOOM_TIMES[id];
    if (!zt || zt.zoomto <= zt.zoomfrom) return;
    const rFrom = postYearToRatio(zt.zoomfrom);
    const rTo = postYearToRatio(zt.zoomto);
    const baseLen = rTo - rFrom;
    if (baseLen <= 0.0001) return;
    segments.push({
      rFrom,
      rTo,
      baseLen,
      share: baseLen + progress * (targetShare - baseLen),
    });
  });

  if (segments.length === 0) {
    return { totalScale: 1, warpRatio: (r) => r, unwarpRatio: (u) => u };
  }
  segments.sort((a, b) => a.rFrom - b.rFrom);

  const segBaseTotal = segments.reduce((sum, seg) => sum + seg.baseLen, 0);
  const segShareTotal = segments.reduce((sum, seg) => sum + seg.share, 0);
  const restScale = (1 - segShareTotal) / Math.max(1e-9, 1 - segBaseTotal);

  // Breakpoints in ratio space and their warped positions
  const breakpoints = [0];
  segments.forEach((seg) => breakpoints.push(seg.rFrom, seg.rTo));
  breakpoints.push(1);
  const mapped = [0];
  for (let i = 1; i < breakpoints.length; i += 1) {
    const r0 = breakpoints[i - 1];
    const r1 = breakpoints[i];
    const seg = segments.find((sg) => r0 >= sg.rFrom && r1 <= sg.rTo);
    const scale = seg ? seg.share / seg.baseLen : restScale;
    mapped.push(mapped[i - 1] + (r1 - r0) * scale);
  }

  const warpRatio = (r) => {
    const clamped = clamp01(r);
    for (let i = 0; i < breakpoints.length - 1; i += 1) {
      if (clamped >= breakpoints[i] && clamped <= breakpoints[i + 1]) {
        const span = breakpoints[i + 1] - breakpoints[i];
        if (span <= 1e-9) return mapped[i];
        const t = (clamped - breakpoints[i]) / span;
        return mapped[i] + t * (mapped[i + 1] - mapped[i]);
      }
    }
    return 1;
  };

  const unwarpRatio = (u) => {
    const clamped = clamp01(u);
    for (let i = 0; i < mapped.length - 1; i += 1) {
      if (clamped >= mapped[i] && clamped <= mapped[i + 1]) {
        const span = mapped[i + 1] - mapped[i];
        if (span <= 1e-9) return breakpoints[i];
        const t = (clamped - mapped[i]) / span;
        return breakpoints[i] + t * (breakpoints[i + 1] - breakpoints[i]);
      }
    }
    return 1;
  };

  return { totalScale: 1, warpRatio, unwarpRatio };
}

function computeBasePostSpan(viewportWidth, hZoom) {
  const baseWidth = Math.max(720, viewportWidth);
  const unexpandedCanvasWidth = hZoom === 1 ? viewportWidth : baseWidth * hZoom;
  const startX = Math.min(90, Math.max(64, Math.round(unexpandedCanvasWidth * 0.045)));
  const primeSpan = Math.min(180, Math.max(88, Math.round(unexpandedCanvasWidth * 0.055)));
  const splitX = startX + primeSpan;
  const branchCurveWidth = Math.max(52, Math.round(unexpandedCanvasWidth * 0.036));
  const branchEndX = splitX + branchCurveWidth;
  const fractureLabelSpace = hZoom === 1 ? 82 : 96;
  const transitionStartX = branchEndX + fractureLabelSpace;
  const transitionWidth = Math.max(36, Math.round(unexpandedCanvasWidth * 0.025));
  const transitionEndX = transitionStartX + transitionWidth;
  const postStartX = transitionEndX + (hZoom === 1 ? 118 : 148);
  const rightPad = hZoom === 1 ? 115 : RIGHT_MARGIN + FADE_WIDTH + 8;
  return Math.max(240, unexpandedCanvasWidth - rightPad - postStartX);
}

export default function MultiverseTimeline() {
  const scrollContainerRef = useRef(null);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [hoveredEventId, setHoveredEventId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [hZoom, setHZoom] = useState(2);
  const [vZoom, setVZoom] = useState(1);
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 720 });
  const [scrollLeft, setScrollLeft] = useState(0);

  // Active post-fracture universes (all 20 active initially)
  const [activeUniverses, setActiveUniverses] = useState(() => new Set(UNIVERSES));

  // Universe selection modal state
  const [modalConfig, setModalConfig] = useState(null);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);
  const [draftUniverses, setDraftUniverses] = useState(() => new Set(UNIVERSES));

  // Concurrent zoomtime animation state
  const [zoomProgressMap, setZoomProgressMap] = useState(() => new Map());
  const [isZoomAnimating, setIsZoomAnimating] = useState(false);

  const zoomAnimEntriesRef = useRef(new Map());
  const zoomRafRef = useRef(null);
  const activeZoomTimeIdRef = useRef(null);
  const scrollAnchorRef = useRef(null);

  const dragState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
    moved: false,
  });
  const hAnchorRatioRef = useRef(null);
  const vAnchorRatioRef = useRef(null);

  // Measure available scroll viewport width & height
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const updateSize = () => {
      if (container.clientWidth > 0 && container.clientHeight > 0) {
        setViewportSize({
          width: container.clientWidth,
          height: container.clientHeight,
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  // Cleanup any running animation frame on unmount
  useEffect(
    () => () => {
      if (zoomRafRef.current) {
        cancelAnimationFrame(zoomRafRef.current);
      }
    },
    []
  );

  const zoomWarp = useMemo(
    () =>
      buildZoomTimeWarp(
        zoomProgressMap,
        viewportSize.width * ZOOM_TIME_TARGET_VIEWPORT_SHARE,
        computeBasePostSpan(viewportSize.width, hZoom)
      ),
    [zoomProgressMap, viewportSize.width, hZoom]
  );

  const renderedTicks = useMemo(() => {
    const base = TIMELINE_TICKS.map((tick) => ({
      key: `tick-${tick.year}`,
      year: tick.year,
      label: tick.label,
      isSplit: tick.year === SPLIT_YEAR,
      isTemp: false,
      extraOpacity: 1,
    }));

    const temp = [];
    zoomProgressMap.forEach((progress, id) => {
      if (progress <= 0.02) return;
      const zt = ZOOM_TIMES[id];
      if (!zt) return;

      if (zt.zoomfromlabel) {
        temp.push({
          key: `temp-from-${id}`,
          year: zt.zoomfrom,
          label: zt.zoomfromlabel,
          isSplit: false,
          isTemp: true,
          extraOpacity: progress,
        });
      }
      if (zt.zoomtolabel) {
        temp.push({
          key: `temp-to-${id}`,
          year: zt.zoomto,
          label: zt.zoomtolabel,
          isSplit: false,
          isTemp: true,
          extraOpacity: progress,
        });
      }
    });

    return [...base, ...temp];
  }, [zoomProgressMap]);

  // Compute horizontal & vertical geometry (including dynamic zoomtime expansion)
  const computeLayout = (warp) => {
    const baseWidth = Math.max(720, viewportSize.width);
    const unexpandedCanvasWidth = hZoom === 1 ? viewportSize.width : baseWidth * hZoom;

    const startX = Math.min(90, Math.max(64, Math.round(unexpandedCanvasWidth * 0.045)));
    const basePrimeSpan = Math.min(
      180,
      Math.max(88, Math.round(unexpandedCanvasWidth * 0.055))
    );

    // Prime-timeline zoomtime (segment before SPLIT_YEAR): segment expands to
    // 30% of viewport width, the rest of the timeline shrinks by the same
    // amount so total canvas width stays at the exact horizontal zoom ratio.
    let primeExtra = 0;
    let primeSegPx = 0;
    let primeSegRatio = 0;
    zoomProgressMap.forEach((progress, id) => {
      const zt = ZOOM_TIMES[id];
      if (!zt || zt.zoomto > SPLIT_YEAR || progress <= 0) return;
      primeSegRatio =
        (zt.zoomto - zt.zoomfrom) / (SPLIT_YEAR - START_YEAR);
      const baseSegPx = basePrimeSpan * primeSegRatio;
      const targetSegPx =
        viewportSize.width * ZOOM_TIME_TARGET_VIEWPORT_SHARE;
      primeSegPx = baseSegPx + progress * (targetSegPx - baseSegPx);
      primeExtra = primeSegPx - baseSegPx;
    });
    const primeSpan = basePrimeSpan + primeExtra;
    const splitX = startX + primeSpan;

    const branchCurveWidth = Math.max(52, Math.round(unexpandedCanvasWidth * 0.036));
    const branchEndX = splitX + branchCurveWidth;

    const fractureLabelSpace = hZoom === 1 ? 82 : 96;
    const transitionStartX = branchEndX + fractureLabelSpace;
    const transitionWidth = Math.max(36, Math.round(unexpandedCanvasWidth * 0.025));
    const transitionEndX = transitionStartX + transitionWidth;
    const postStartX = transitionEndX + (hZoom === 1 ? 118 : 148);

    const rightPad = hZoom === 1 ? 115 : RIGHT_MARGIN + FADE_WIDTH + 8;
    const basePostSpan = Math.max(
      240,
      unexpandedCanvasWidth - rightPad - (postStartX - primeExtra)
    );

    // Post span shrinks by the prime expansion; total width is unchanged.
    const postSpan = Math.max(120, basePostSpan - primeExtra);
    const endX = postStartX + postSpan;
    const canvasWidth = endX + rightPad;

    const yearToX = (year) => {
      if (year <= SPLIT_YEAR) {
        const ratio = (year - START_YEAR) / (SPLIT_YEAR - START_YEAR);
        if (primeExtra > 0 && primeSegRatio > 0) {
          if (ratio <= primeSegRatio) {
            return startX + (ratio / primeSegRatio) * primeSegPx;
          }
          const restRatio = (ratio - primeSegRatio) / (1 - primeSegRatio);
          return startX + primeSegPx + restRatio * (primeSpan - primeSegPx);
        }
        return startX + ratio * primeSpan;
      }
      const warped = warp.warpRatio(postYearToRatio(year));
      return postStartX + warped * postSpan;
    };

    const xToPostYear = (x) => {
      if (x <= postStartX) return SPLIT_YEAR;
      const warpedU = clamp01((x - postStartX) / Math.max(1, postSpan));
      return ratioToPostYear(warp.unwarpRatio(warpedU));
    };

    const baseHeight = Math.max(480, viewportSize.height);
    const canvasHeight = vZoom === 1 ? viewportSize.height : baseHeight * vZoom;

    const tickLabelY = 18;
    const eraTopY = 32;
    const tickLineStartY = 56;
    const topPadding = vZoom === 1 ? 68 : 80;
    const bottomPadding = vZoom === 1 ? 24 : 52;

    const minY = topPadding;
    const maxY = Math.max(minY + 220, canvasHeight - bottomPadding);
    const rowGap = (maxY - minY) / (UNIVERSES.length - 1);
    const originY = (minY + maxY) / 2;

    const getUniverseY = (universeNumber) => {
      const index = UNIVERSES.indexOf(universeNumber);
      return minY + index * rowGap;
    };

    return {
      canvasWidth,
      canvasHeight,
      startX,
      splitX,
      branchCurveWidth,
      branchEndX,
      transitionStartX,
      transitionEndX,
      postStartX,
      endX,
      yearToX,
      xToPostYear,
      minY,
      maxY,
      rowGap,
      originY,
      tickLabelY,
      eraTopY,
      tickLineStartY,
      getUniverseY,
    };
  };

  const layout = useMemo(
    () => computeLayout(zoomWarp),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viewportSize, hZoom, vZoom, zoomWarp]
  );

  // Keep selected/deselected anchor dot visually steady in viewport during zoomtime animation
  useLayoutEffect(() => {
    const anchor = scrollAnchorRef.current;
    const container = scrollContainerRef.current;
    if (!anchor || !container) return;

    const newWorldX = layout.yearToX(anchor.year);
    const maxScroll = Math.max(0, layout.canvasWidth - container.clientWidth);
    const nextScrollLeft = Math.max(
      0,
      Math.min(maxScroll, newWorldX - anchor.targetVX)
    );
    container.scrollLeft = nextScrollLeft;
    setScrollLeft(nextScrollLeft);

    if (!isZoomAnimating) {
      scrollAnchorRef.current = null;
    }
  }, [layout, hZoom, isZoomAnimating]);

  // Preserve horizontal scroll center when changing horizontal zoom (1x/2x/4x)
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (hZoom === 1 && layout.canvasWidth <= container.clientWidth) {
      container.scrollLeft = 0;
      setScrollLeft(0);
      hAnchorRatioRef.current = null;
      return;
    }

    if (hAnchorRatioRef.current !== null) {
      const targetCenter = hAnchorRatioRef.current * layout.canvasWidth;
      const nextLeft = Math.max(0, targetCenter - container.clientWidth / 2);
      container.scrollLeft = nextLeft;
      setScrollLeft(nextLeft);
      hAnchorRatioRef.current = null;
    }
  }, [hZoom, layout.canvasWidth]);

  // Preserve vertical scroll center when changing vertical zoom (1x/2x/4x)
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (vZoom === 1) {
      container.scrollTop = 0;
      vAnchorRatioRef.current = null;
      return;
    }

    if (vAnchorRatioRef.current !== null) {
      const targetCenter = vAnchorRatioRef.current * layout.canvasHeight;
      container.scrollTop = Math.max(0, targetCenter - container.clientHeight / 2);
      vAnchorRatioRef.current = null;
    }
  }, [vZoom, layout.canvasHeight]);

  // Start concurrent 0.5s expand/shrink animation whenever active zoomtimeid changes
  const triggerZoomTimeTransition = (nextZoomTimeId, anchorYear) => {
    const prevZoomTimeId = activeZoomTimeIdRef.current;
    if (nextZoomTimeId === prevZoomTimeId) return;

    activeZoomTimeIdRef.current = nextZoomTimeId;

    const container = scrollContainerRef.current;
    if (container && anchorYear != null) {
      const currentX = layout.yearToX(anchorYear);
      scrollAnchorRef.current = {
        year: anchorYear,
        targetVX: currentX - container.scrollLeft,
      };
    } else {
      scrollAnchorRef.current = null;
    }

    const now = performance.now();
    const entries = zoomAnimEntriesRef.current;

    // Shrink any currently expanded/expanding windows (concurrently!)
    entries.forEach((entry, id) => {
      if (id !== nextZoomTimeId && (entry.progress > 0 || entry.to > 0)) {
        entries.set(id, {
          from: entry.progress,
          to: 0,
          progress: entry.progress,
          startTime: now,
        });
      }
    });

    // Expand the newly chosen zoomtimeid
    if (nextZoomTimeId && ZOOM_TIMES[nextZoomTimeId]) {
      const existing = entries.get(nextZoomTimeId);
      const startProgress = existing ? existing.progress : 0;
      entries.set(nextZoomTimeId, {
        from: startProgress,
        to: 1,
        progress: startProgress,
        startTime: now,
      });
    }

    if (entries.size === 0) return;

    if (zoomRafRef.current) {
      cancelAnimationFrame(zoomRafRef.current);
    }
    setIsZoomAnimating(true);

    const step = (frameNow) => {
      let anyAnimating = false;
      const nextSnapshot = new Map();

      entries.forEach((entry, id) => {
        const elapsed = frameNow - entry.startTime;
        const rawT = Math.min(1, Math.max(0, elapsed / ZOOM_TIME_DURATION_MS));
        const eased = easeInOutCubic(rawT);
        const currentProgress = entry.from + (entry.to - entry.from) * eased;

        entry.progress = currentProgress;

        if (rawT < 1) {
          anyAnimating = true;
        }

        if (currentProgress > 0.0001 || rawT < 1) {
          nextSnapshot.set(id, currentProgress);
        } else {
          entries.delete(id);
        }
      });

      setZoomProgressMap(nextSnapshot);

      if (anyAnimating) {
        zoomRafRef.current = requestAnimationFrame(step);
      } else {
        zoomRafRef.current = null;
        setIsZoomAnimating(false);
      }
    };

    zoomRafRef.current = requestAnimationFrame(step);
  };

  // Helper to select or deselect an event and trigger any zoomtime animation
  const applyEventSelection = (nextEvt) => {
    if (isZoomAnimating) return;

    if (!nextEvt) {
      const prevEvt = visibleEvents.find((e) => e.id === selectedEventId) || null;
      setSelectedEventId(null);
      triggerZoomTimeTransition(null, prevEvt ? prevEvt.year : null);
      return;
    }

    setSelectedEventId(nextEvt.id);
    const nextZoomId = nextEvt.zoomtimeid || null;
    triggerZoomTimeTransition(nextZoomId, nextEvt.year);
  };

  // Escape closes modal first, or open popover (blocked during animation)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isZoomAnimating) return;
        if (modalConfig) {
          setModalConfig(null);
        } else if (selectedEventId) {
          applyEventSelection(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalConfig, isZoomAnimating, selectedEventId]);

  const visibleUniverses = useMemo(
    () => UNIVERSES.filter((u) => activeUniverses.has(u)),
    [activeUniverses]
  );

  // Compute spread Y coordinates for active timelines AND dotted lines for disabled groups
  const { spreadYByUniverse, disabledGapLines, gapYByDisabledUniverse } = useMemo(() => {
    const spreadMap = new Map();
    const gaps = [];
    const disabledTargetMap = new Map();

    const activeCount = visibleUniverses.length;
    const { minY, maxY, originY } = layout;

    const topActive = visibleUniverses[0];
    const bottomActive = visibleUniverses[activeCount - 1];
    const topActiveIndex = UNIVERSES.indexOf(topActive);
    const bottomActiveIndex = UNIVERSES.indexOf(bottomActive);
    const hasTopDisabled = topActiveIndex > 0;
    const hasBottomDisabled = bottomActiveIndex < UNIVERSES.length - 1;

    let activeGap;
    if (activeCount === 1) {
      spreadMap.set(topActive, originY);
      activeGap = Math.min(240, (maxY - minY) * 0.48);
    } else {
      const topSlots = hasTopDisabled ? (topActiveIndex > 1 && UNIVERSES[0] === '8XX' ? 1 : 0.5) : 0;
      const bottomSlots = hasBottomDisabled ? 0.5 : 0;
      const totalUnits = topSlots + (activeCount - 1) + bottomSlots;
      activeGap = (maxY - minY) / totalUnits;

      visibleUniverses.forEach((u, index) => {
        spreadMap.set(u, minY + (topSlots + index) * activeGap);
      });
    }

    const halfGap = activeGap * 0.5;

    const pushGap = (prefix, gapUniverses, gapY) => {
      // #8XX never groups/merges with #833: always its own gap line
      if (gapUniverses[0] === '8XX' && gapUniverses.length > 1) {
        pushGap(prefix, ['8XX'], gapY - halfGap);
        pushGap(prefix, gapUniverses.slice(1), gapY);
        return;
      }
      const first = gapUniverses[0];
      const last = gapUniverses[gapUniverses.length - 1];
      // smaller number first, e.g. #820 - #830
      const tag = first === last ? `#${first}` : `#${last} - #${first}`;
      gaps.push({
        id: `gap-${prefix}-${first}-${last}`,
        y: gapY,
        tag,
        minNum: last,
        maxNum: first,
        universes: gapUniverses,
      });
      gapUniverses.forEach((u) => disabledTargetMap.set(u, gapY));
    };

    if (hasTopDisabled) {
      pushGap('top', UNIVERSES.slice(0, topActiveIndex), spreadMap.get(topActive) - halfGap);
    }

    for (let i = 0; i < activeCount - 1; i += 1) {
      const upperActive = visibleUniverses[i];
      const lowerActive = visibleUniverses[i + 1];
      const upperIndex = UNIVERSES.indexOf(upperActive);
      const lowerIndex = UNIVERSES.indexOf(lowerActive);
      if (lowerIndex - upperIndex > 1) {
        const gapY = (spreadMap.get(upperActive) + spreadMap.get(lowerActive)) / 2;
        pushGap('mid', UNIVERSES.slice(upperIndex + 1, lowerIndex), gapY);
      }
    }

    if (hasBottomDisabled) {
      pushGap(
        'bot',
        UNIVERSES.slice(bottomActiveIndex + 1),
        spreadMap.get(bottomActive) + halfGap
      );
    }

    return {
      spreadYByUniverse: spreadMap,
      disabledGapLines: gaps,
      gapYByDisabledUniverse: disabledTargetMap,
    };
  }, [visibleUniverses, layout]);

  const smoothstep = (year, date, halfWidth = 1 / 24) => {
    const t = clamp01((year - (date - halfWidth)) / (2 * halfWidth));
    return t * t * (3 - 2 * t);
  };
  const baseLineY = (u) =>
    spreadYByUniverse.get(u) ??
    gapYByDisabledUniverse.get(u) ??
    layout.getUniverseY(u);
  const mergedStageY = () => {
    const m1 = baseLineY(832) + (baseLineY(833) - baseLineY(832)) / 3;
    const m2 = baseLineY(831) + (m1 - baseLineY(831)) / 3;
    const m3 = baseLineY(830) + (m2 - baseLineY(830)) / 3;
    return [m1, m2, m3];
  };
  // By 2027 #831-#833 are treated as non-existent: rows re-space without them
  const normalizedY = (u) => {
    // Re-space without #831-#833: active lines evenly spaced; an inactive
    // line sits midway between its neighbouring active lines (half-gap)
    const all = UNIVERSES.filter((v) => ![831, 832, 833].includes(v));
    const actives = all.filter((v) => activeUniverses.has(v));
    if (actives.length === 0) return baseLineY(u);
    const hasTop = all.indexOf(actives[0]) > 0;
    const hasBottom = all.indexOf(actives[actives.length - 1]) < all.length - 1;
    const topUnits = hasTop ? (!activeUniverses.has('8XX') && !activeUniverses.has(830) ? 1 : 0.5) : 0;
    const units =
      topUnits + Math.max(0, actives.length - 1) + (hasBottom ? 0.5 : 0);
    const gapPx = units > 0 ? (layout.maxY - layout.minY) / units : 0;
    const activeY = (v) =>
      actives.length === 1
        ? layout.originY
        : layout.minY + (topUnits + actives.indexOf(v)) * gapPx;
    if (activeUniverses.has(u)) return activeY(u);
    const ui = all.indexOf(u);
    const above = [...actives].reverse().find((v) => all.indexOf(v) < ui);
    const below = actives.find((v) => all.indexOf(v) > ui);
    if (above && below) return (activeY(above) + activeY(below)) / 2;
    if (below) return activeY(below) - (u === '8XX' && !activeUniverses.has(830) ? gapPx : gapPx / 2);
    if (above) return activeY(above) + gapPx / 2;
    return baseLineY(u);
  };
  // Normalization runs from 31 Dec 2026, over a fixed 5% of viewport width
  const normalizationProgress = (year) => {
    const startX = layout.yearToX(2026 + 364 / 365);
    const widthPx = viewportSize.width * 0.05;
    const x = layout.yearToX(year);
    const t = clamp01((x - startX) / Math.max(1, widthPx));
    return t * t * (3 - 2 * t);
  };
  const getLineY = (u, year) => {
    let y;
    if (!MERGE_UNIVERSES.includes(u)) {
      y = baseLineY(u);
    } else {
      const [m1, m2, m3] = mergedStageY();
      y = baseLineY(u);
      if (u === 833 || u === 832) y += (m1 - y) * smoothstep(year, MERGE_DATES[0]);
      if (u !== 830) y += (m2 - y) * smoothstep(year, MERGE_DATES[1]);
      y += (m3 - y) * smoothstep(year, MERGE_DATES[2]);
    }
    const repU = MERGE_UNIVERSES.includes(u) ? 830 : u;
    if (year > 2026 + 364 / 365 - 0.01) {
      y += (normalizedY(repU) - y) * normalizationProgress(year);
    }
    return y;
  };
  const trackedYear = layout.xToPostYear(scrollLeft + STICKY_TAG_LEFT);
  const mergeLabelFade = smoothstep(trackedYear, MERGE_DATES[1]);

  const isCompactX = hZoom === 1;
  const isCompactY = vZoom === 1;

  const hasRangeTag = disabledGapLines.some((g) => g.minNum !== g.maxNum);
  const tagWidthEstimate = hasRangeTag
    ? isCompactY
      ? 86
      : 100
    : isCompactY
      ? 46
      : 54;

  const isStickyPinned = scrollLeft >= layout.transitionEndX;
  const stickyColumnWorldX = Math.max(
    layout.transitionEndX + STICKY_TAG_LEFT,
    scrollLeft + STICKY_TAG_LEFT
  );
  const stickyRightWorldX = stickyColumnWorldX + tagWidthEstimate;
  const stickyClearViewportX = STICKY_TAG_LEFT + tagWidthEstimate + 10;

  const trackedYearLabel = useMemo(() => {
    const trackedWorldX = scrollLeft + STICKY_TAG_LEFT;
    return formatTrackedYear(layout.xToPostYear(trackedWorldX));
  }, [scrollLeft, layout]);

  const getItemOpacity = (worldX, isPostTransitionItem, itemHalfWidth = 0) => {
    const vx = worldX - scrollLeft;

    const leftBoundaryWorldX = isPostTransitionItem
      ? stickyRightWorldX + 8 + itemHalfWidth
      : scrollLeft + LEFT_MARGIN + itemHalfWidth;

    const fadeWidth = hZoom === 1 ? 26 : FADE_WIDTH;
    const leftOpacity = clamp01((worldX - leftBoundaryWorldX) / fadeWidth);

    const rightLimitVX = viewportSize.width - RIGHT_MARGIN - itemHalfWidth;
    const rightOpacity = clamp01((rightLimitVX - vx) / fadeWidth);

    return Math.min(leftOpacity, rightOpacity);
  };

  const getLeftAlignedLabelOpacity = (worldX, isPostTransitionItem, labelWidth) => {
    const vx = worldX - scrollLeft;

    const leftBoundaryWorldX = isPostTransitionItem
      ? stickyRightWorldX + 8
      : scrollLeft + LEFT_MARGIN;

    const fadeWidth = hZoom === 1 ? 26 : FADE_WIDTH;
    const leftOpacity = clamp01((worldX - leftBoundaryWorldX) / fadeWidth);

    const rightLimitVX = viewportSize.width - RIGHT_MARGIN - labelWidth;
    const rightOpacity = clamp01((rightLimitVX - vx) / fadeWidth);

    return Math.min(leftOpacity, rightOpacity);
  };

  const eventsById = useMemo(() => {
    const map = new Map();
    TIMELINE_EVENTS.forEach((evt) => map.set(evt.id, evt));
    return map;
  }, []);

  const visibleEvents = useMemo(
    () =>
      TIMELINE_EVENTS.filter(
        (evt) => evt.universe === null || activeUniverses.has(evt.universe)
      ),
    [activeUniverses]
  );

  const selectedEvent =
    visibleEvents.find((evt) => evt.id === selectedEventId) || null;
  const hoveredEvent =
    visibleEvents.find((evt) => evt.id === hoveredEventId) || null;

  const selectedGroupId = selectedEvent?.groupId || null;
  const hoveredGroupId = hoveredEvent?.groupId || null;

  const activeGroupEvents = useMemo(() => {
    if (!selectedEvent) return [];
    if (!selectedGroupId) return [selectedEvent];
    return visibleEvents
      .filter((evt) => evt.groupId === selectedGroupId)
      .sort((a, b) => UNIVERSES.indexOf(a.universe) - UNIVERSES.indexOf(b.universe));
  }, [selectedEvent, selectedGroupId, visibleEvents]);

  const isGroupPopup = activeGroupEvents.length > 1;

  const handleHorizontalZoomChange = (nextZoom) => {
    if (isZoomAnimating || nextZoom === hZoom) return;
    const container = scrollContainerRef.current;
    if (container && layout.canvasWidth > 0) {
      const currentCenter = container.scrollLeft + container.clientWidth / 2;
      hAnchorRatioRef.current = currentCenter / layout.canvasWidth;
    }
    setHZoom(nextZoom);
  };

  const handleVerticalZoomChange = (nextZoom) => {
    if (isZoomAnimating || nextZoom === vZoom) return;
    const container = scrollContainerRef.current;
    if (container && layout.canvasHeight > 0) {
      const currentCenter = container.scrollTop + container.clientHeight / 2;
      vAnchorRatioRef.current = currentCenter / layout.canvasHeight;
    }
    setVZoom(nextZoom);
  };

  const toggleUniverseImmediate = (universeNumber) => {
    if (isZoomAnimating) return;
    if (activeUniverses.has(universeNumber)) {
      if (activeUniverses.size <= 1) return;
      const next = new Set(activeUniverses);
      next.delete(universeNumber);
      setActiveUniverses(next);
      if (selectedEvent?.universe === universeNumber) {
        applyEventSelection(null);
      }
    } else {
      const next = new Set(activeUniverses);
      next.add(universeNumber);
      setActiveUniverses(next);
    }
  };

  const openAllUniversesModal = () => {
    if (isZoomAnimating) return;
    setDraftUniverses(new Set(activeUniverses));
    setModalConfig({ type: 'all' });
  };

  const openRangeModal = (gap) => {
    if (isZoomAnimating) return;
    setDraftUniverses(new Set(activeUniverses));
    setModalConfig({ type: 'range', min: gap.minNum, max: gap.maxNum, universes: gap.universes });
  };

  const closeUniverseModal = () => {
    if (isZoomAnimating) return;
    setModalConfig(null);
  };

  const modalUniverses = useMemo(() => {
    if (!modalConfig) return [];
    if (modalConfig.type === 'all') return MODAL_UNIVERSES;
    return modalConfig.universes || [];
  }, [modalConfig]);

  const toggleDraftUniverse = (universeNumber) => {
    setDraftUniverses((prev) => {
      const next = new Set(prev);
      if (next.has(universeNumber)) {
        if (next.size <= 1) return prev;
        next.delete(universeNumber);
      } else {
        next.add(universeNumber);
      }
      return next;
    });
  };

  const selectAllInModal = () => {
    setDraftUniverses((prev) => {
      const next = new Set(prev);
      modalUniverses.forEach((u) => next.add(u));
      return next;
    });
  };

  const confirmUniverseSelection = () => {
    if (isZoomAnimating || draftUniverses.size < 1) return;
    const committed = new Set(draftUniverses);
    setActiveUniverses(committed);
    if (
      selectedEvent &&
      selectedEvent.universe !== null &&
      !committed.has(selectedEvent.universe)
    ) {
      applyEventSelection(null);
    }
    setModalConfig(null);
  };

  const canPan = hZoom > 1 || vZoom > 1 || layout.canvasWidth > viewportSize.width;

  const handleScroll = (e) => {
    setScrollLeft(e.currentTarget.scrollLeft);
  };

  const handleMouseDown = (e) => {
    if (isZoomAnimating || !canPan) return;
    if (
      e.target.closest('.timeline-dot') ||
      e.target.closest('.event-popover') ||
      e.target.closest('.universe-label') ||
      e.target.closest('.sticky-short-tag')
    ) {
      return;
    }
    const container = scrollContainerRef.current;
    if (!container) return;

    dragState.current = {
      active: true,
      startX: e.pageX - container.offsetLeft,
      startY: e.pageY - container.offsetTop,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.active) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const x = e.pageX - container.offsetLeft;
    const y = e.pageY - container.offsetTop;
    const walkX = x - dragState.current.startX;
    const walkY = y - dragState.current.startY;

    if (Math.abs(walkX) > 4 || Math.abs(walkY) > 4) {
      dragState.current.moved = true;
    }
    if (hZoom > 1 || layout.canvasWidth > container.clientWidth) {
      container.scrollLeft = dragState.current.scrollLeft - walkX;
    }
    if (vZoom > 1) {
      container.scrollTop = dragState.current.scrollTop - walkY;
    }
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleCanvasClick = (e) => {
    if (isZoomAnimating || dragState.current.moved) return;
    if (
      !e.target.closest('.timeline-dot') &&
      !e.target.closest('.event-popover') &&
      !e.target.closest('.universe-label') &&
      !e.target.closest('.sticky-short-tag')
    ) {
      if (selectedEventId) {
        applyEventSelection(null);
      }
    }
  };

  const getEventX = (evt) => {
    if (evt.year === SPLIT_YEAR) return layout.splitX;
    return layout.yearToX(evt.year);
  };

  const getEventY = (evt) => {
    if (evt.universe === null) return layout.originY;
    return getLineY(evt.universe, evt.year);
  };

  const getArrowY = (evt) => {
    if (evt.universe === null) return layout.originY;
    return getLineY(evt.universe, evt.year);
  };

  const getArrowOpacity = (x1, x2, midX, fromEvt, toEvt) => {
    const isPost = fromEvt.year > SPLIT_YEAR || toEvt.year > SPLIT_YEAR;
    const op1 = getItemOpacity(x1, fromEvt.year > SPLIT_YEAR, 8);
    const op2 = getItemOpacity(x2, toEvt.year > SPLIT_YEAR, 8);
    const opMid = getItemOpacity(midX, isPost, 8);
    return Math.min(op1, op2, opMid);
  };

  const {
    canvasWidth,
    canvasHeight,
    splitX,
    branchCurveWidth,
    branchEndX,
    transitionStartX,
    transitionEndX,
    yearToX,
    originY,
    tickLabelY,
    eraTopY,
    tickLineStartY,
    getUniverseY,
  } = layout;

  const isOnlyOneActive = activeUniverses.size === 1;
  const isOnlyOneDraft = draftUniverses.size === 1;
  const selectedInModalCount = modalUniverses.filter((u) => draftUniverses.has(u)).length;

  let popupProps = null;
  if (selectedEvent) {
    const safeLeft = isStickyPinned ? stickyClearViewportX : LEFT_MARGIN;
    const safeRight = viewportSize.width - RIGHT_MARGIN;

    if (isGroupPopup) {
      const sortedByY = [...activeGroupEvents].sort(
        (a, b) => getEventY(a) - getEventY(b)
      );
      const anchorEvent = sortedByY[0];
      const anchorX = getEventX(anchorEvent);
      const anchorY = getEventY(anchorEvent);
      const anchorOpacity = getItemOpacity(anchorX, anchorEvent.year > SPLIT_YEAR, 8);

      if (anchorOpacity > 0.05) {
        const anchorVX = anchorX - scrollLeft;
        const rightIdealLeftVX = anchorVX + 18;
        const fitsOnRight = rightIdealLeftVX + POPUP_WIDTH <= safeRight;

        let side = 'is-right';
        let leftVX = rightIdealLeftVX;
        if (!fitsOnRight) {
          side = 'is-left';
          leftVX = Math.max(safeLeft, anchorVX - 18 - POPUP_WIDTH);
        }

        const estHeight = 185;
        const rawTop = anchorY - 22;
        const clampedTop = Math.max(12, Math.min(canvasHeight - estHeight, rawTop));
        const arrowTopPx = Math.max(18, Math.min(estHeight - 24, anchorY - clampedTop));

        popupProps = {
          mode: 'side',
          sideClass: side,
          x: scrollLeft + leftVX,
          y: clampedTop,
          arrowTopPx,
          anchorEvent,
        };
      }
    } else {
      const dotX = getEventX(selectedEvent);
      const dotY = getEventY(selectedEvent);
      const dotOpacity = getItemOpacity(dotX, selectedEvent.year > SPLIT_YEAR, 8);

      if (dotOpacity > 0.05) {
        const halfW = POPUP_WIDTH / 2;
        const dotVX = dotX - scrollLeft;

        const minCenterVX = safeLeft + halfW;
        const maxCenterVX = Math.max(minCenterVX, safeRight - halfW);
        const clampedCenterVX = Math.min(maxCenterVX, Math.max(minCenterVX, dotVX));

        const popupLeftX = scrollLeft + clampedCenterVX;
        const rawArrowLeft = halfW + (dotVX - clampedCenterVX);
        const arrowLeftPx = Math.min(POPUP_WIDTH - 18, Math.max(18, rawArrowLeft));

        popupProps = {
          mode: 'vertical',
          sideClass: dotY < originY ? 'is-below' : '',
          x: popupLeftX,
          y: dotY,
          arrowLeftPx,
          anchorEvent: selectedEvent,
        };
      }
    }
  }

  const popupDisplayEvent = popupProps?.anchorEvent || selectedEvent;
  const groupUniverseSubtitle = isGroupPopup
    ? activeGroupEvents.map((e) => `#${e.universe}`).join(', ')
    : null;

  return (
    <div className={`multiverse-shell ${isZoomAnimating ? 'is-animating' : ''}`}>
      <header className="multiverse-header">
        <div className="header-title-group">
          <h1>UCM timeline</h1>
          <p>
            Project by{' '}
            <a
              href="https://undarfly.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="subtitle-link"
            >
              Undarfly Universe
            </a>
            , since 2023 Sept.
          </p>
        </div>

        <div className="header-right">
          <div className="header-controls">
            <button
              type="button"
              disabled={isZoomAnimating}
              onClick={openAllUniversesModal}
              aria-label={`Select universes (${activeUniverses.size}/${UNIVERSES.length})`}
              title={`Universes (${activeUniverses.size}/${UNIVERSES.length})`}
            >
              🌐
            </button>
            <button
              type="button"
              disabled={isZoomAnimating}
              onClick={() => setIsZoomModalOpen(true)}
              aria-label="Zoom settings"
              title="Zoom"
            >
              🔍
            </button>
          </div>
        </div>
      </header>

      <div
        ref={scrollContainerRef}
        className={`timeline-scroll-area ${hZoom === 1 ? 'is-fit-x' : ''} ${
          vZoom === 1 ? 'is-fit-y' : ''
        } ${isDragging ? 'is-dragging' : ''}`}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClick={handleCanvasClick}
      >
        <div
          className="timeline-canvas"
          style={{ width: `${canvasWidth}px`, height: `${canvasHeight}px` }}
        >
          {/* Arrow Layer: behind all timeline lines, tags, eras, dots, and popups */}
          <Arrow
            arrows={TIMELINE_ARROWS}
            eventsById={eventsById}
            activeUniverses={activeUniverses}
            getEventX={getEventX}
            getArrowY={getArrowY}
            getArrowOpacity={getArrowOpacity}
            hoveredGroupId={hoveredGroupId}
            selectedGroupId={selectedGroupId}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            isCompactX={isCompactX}
          />

          {/* SVG Layer: Timeline lines, fracture curves, transition X, and dotted gaps */}
          <svg
            className="timeline-svg"
            width={canvasWidth}
            height={canvasHeight}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          >
            <defs>
              <linearGradient
                id="disabled-transition-fade"
                gradientUnits="userSpaceOnUse"
                x1={transitionStartX}
                y1="0"
                x2={transitionEndX}
                y2="0"
              >
                <stop offset="0%" stopColor="#b6ff00" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#b6ff00" stopOpacity="0.48" />
              </linearGradient>
            </defs>

            {/* Vertical Year Guide Lines */}
            {renderedTicks.map((tick) => {
              const x = tick.year === SPLIT_YEAR ? splitX : yearToX(tick.year);
              const isSplit = tick.year === SPLIT_YEAR;
              const labelText = isCompactX && isSplit ? '40 AD' : tick.label;
              const labelWidth = Math.min(96, labelText.length * 6.5 + 8);
              const tickOpacity = getLeftAlignedLabelOpacity(
                x,
                tick.year > SPLIT_YEAR,
                labelWidth
              );

              return (
                <line
                  key={tick.year}
                  x1={x}
                  y1={tickLineStartY}
                  x2={x}
                  y2={canvasHeight - 14}
                  stroke={isSplit ? '#b6ff00' : 'rgba(182, 255, 0, 0.16)'}
                  strokeWidth={isSplit ? 1.5 : 1}
                  strokeDasharray={isSplit ? '6 6' : '4 8'}
                  style={{ opacity: tickOpacity }}
                />
              );
            })}

            {/* Single Prime Timeline extending to the left edge (x = 0 -> 40 AD) */}
            <line
              x1={0}
              y1={originY}
              x2={splitX}
              y2={originY}
              stroke="rgba(182, 255, 0, 0.28)"
              strokeWidth={isCompactY ? 7 : 10}
            />
            <line
              x1={0}
              y1={originY}
              x2={splitX}
              y2={originY}
              stroke="#b6ff00"
              strokeWidth={isCompactY ? 2.6 : 3.5}
            />

            {/* 40 AD Fracture Segment (all 20 timelines) + Reduced Transition X */}
            {UNIVERSES.map((universeNumber) => {
              const origY = getUniverseY(universeNumber);
              const isOn = activeUniverses.has(universeNumber);
              const ctrl1X = splitX + branchCurveWidth * 0.45;
              const ctrl2X = splitX + branchCurveWidth * 0.55;
              const transCtrl1X =
                transitionStartX + (transitionEndX - transitionStartX) * 0.45;
              const transCtrl2X =
                transitionStartX + (transitionEndX - transitionStartX) * 0.55;

              if (MERGE_UNIVERSES.includes(universeNumber)) {
                const startPath = [
                  `M ${splitX} ${originY}`,
                  `C ${ctrl1X} ${originY}, ${ctrl2X} ${origY}, ${branchEndX} ${origY}`,
                  `L ${transitionStartX} ${origY}`,
                  `C ${transCtrl1X} ${origY}, ${transCtrl2X} ${baseLineY(universeNumber)}, ${transitionEndX} ${baseLineY(universeNumber)}`,
                ].join(' ');
                const bounds = [
                  transitionEndX,
                  ...MERGE_DATES.map((d) => yearToX(d)),
                  canvasWidth,
                ];
                const constituents = [
                  [universeNumber],
                  [833, 832],
                  [833, 832, 831],
                  [830],
                ];
                return (
                  <g key={universeNumber}>
                    <path
                      d={startPath}
                      fill="none"
                      stroke={isOn ? '#b6ff00' : 'rgba(182, 255, 0, 0.78)'}
                      strokeWidth={isCompactY ? 1.7 : 2.2}
                    />
                    {bounds.slice(0, -1).map((x0, segIdx) => {
                      const x1 = bounds[segIdx + 1];
                      if (x1 <= x0) return null;
                      const segActive = constituents[segIdx].some((u) =>
                        activeUniverses.has(u)
                      );
                      if (!segActive && constituents[segIdx][0] !== universeNumber) return null;
                      const dashed83X = !segActive;
                      const pts = [];
                      for (let x = x0; x <= x1; x += 6) {
                        pts.push(
                          `${x === x0 ? 'M' : 'L'} ${x} ${getLineY(universeNumber, layout.xToPostYear(x))}`
                        );
                      }
                      pts.push(
                        `L ${x1} ${getLineY(universeNumber, layout.xToPostYear(x1))}`
                      );
                      return (
                        <path
                          key={segIdx}
                          d={pts.join(' ')}
                          fill="none"
                          stroke={
                            segActive
                              ? (isOn && segIdx < 3) || (segIdx === 3 && activeUniverses.has(830))
                                ? '#b6ff00'
                                : 'rgba(182, 255, 0, 0.85)'
                              : 'rgba(182, 255, 0, 0.48)'
                          }
                          strokeWidth={dashed83X ? 1.4 : isCompactY ? 1.7 : 2.2}
                          strokeDasharray={dashed83X ? '2 6' : undefined}
                          strokeLinecap="round"
                        />
                      );
                    })}
                  </g>
                );
              }

              if (!isOn) {
                const targetGapY = gapYByDisabledUniverse.get(universeNumber) ?? origY;

                const preTransitionPath = [
                  `M ${splitX} ${originY}`,
                  `C ${ctrl1X} ${originY}, ${ctrl2X} ${origY}, ${branchEndX} ${origY}`,
                  `L ${transitionStartX} ${origY}`,
                ].join(' ');

                const transitionToDottedPath = [
                  `M ${transitionStartX} ${origY}`,
                  `C ${transCtrl1X} ${origY}, ${transCtrl2X} ${targetGapY}, ${transitionEndX} ${targetGapY}`,
                ].join(' ');

                return (
                  <g key={universeNumber}>
                    <path
                      d={preTransitionPath}
                      fill="none"
                      stroke="rgba(182, 255, 0, 0.78)"
                      strokeWidth={isCompactY ? 1.5 : 1.9}
                    />
                    <path
                      d={transitionToDottedPath}
                      fill="none"
                      stroke="url(#disabled-transition-fade)"
                      strokeWidth={isCompactY ? 1.4 : 1.7}
                    />
                  </g>
                );
              }

              const spreadY = spreadYByUniverse.get(universeNumber);

              const octX = yearToX(MERGE_DATES[0]);
              const tailPts = [];
              for (let x = octX; x <= canvasWidth; x += 6) {
                tailPts.push(
                  `L ${x} ${getLineY(universeNumber, layout.xToPostYear(x))}`
                );
              }
              tailPts.push(
                `L ${canvasWidth} ${getLineY(universeNumber, layout.xToPostYear(canvasWidth))}`
              );
              const fullActivePath = [
                `M ${splitX} ${originY}`,
                `C ${ctrl1X} ${originY}, ${ctrl2X} ${origY}, ${branchEndX} ${origY}`,
                `L ${transitionStartX} ${origY}`,
                `C ${transCtrl1X} ${origY}, ${transCtrl2X} ${spreadY}, ${transitionEndX} ${spreadY}`,
                `L ${octX} ${spreadY}`,
                ...tailPts,
              ].join(' ');

              return (
                <g key={universeNumber}>
                  <path
                    d={fullActivePath}
                    fill="none"
                    stroke="rgba(182, 255, 0, 0.22)"
                    strokeWidth={isCompactY ? 5 : 7}
                  />
                  <path
                    d={fullActivePath}
                    fill="none"
                    stroke="#b6ff00"
                    strokeWidth={isCompactY ? 1.7 : 2.2}
                  />
                </g>
              );
            })}

            {/* Thin Dotted Lines for Disabled Gaps (middle + outer half-gaps, no circles) */}
            {disabledGapLines.map((gap) => {
              const mergeOnly = gap.universes.every((u) =>
                MERGE_UNIVERSES.includes(u)
              );
              const x2 = mergeOnly
                ? yearToX(
                    MERGE_DATES[
                      Math.min(
                        ...gap.universes.map((u) =>
                          u === 830 ? 2 : u === 831 ? 1 : 0
                        )
                      )
                    ]
                  )
                : canvasWidth;
              const normGapY =
                gap.universes
                  .filter((u) => ![831, 832, 833].includes(u))
                  .reduce((sum, u) => sum + normalizedY(u), 0) /
                Math.max(
                  1,
                  gap.universes.filter((u) => ![831, 832, 833].includes(u))
                    .length
                );
              const pts = [`M ${transitionEndX} ${gap.y}`];
              const decX = yearToX(MERGE_DATES[2]);
              if (x2 > decX) {
                pts.push(`L ${decX} ${gap.y}`);
                for (let x = decX; x <= x2; x += 6) {
                  const yr = layout.xToPostYear(x);
                  pts.push(
                    `L ${x} ${gap.y + (normGapY - gap.y) * normalizationProgress(yr)}`
                  );
                }
              }
              pts.push(`L ${x2} ${mergeOnly ? gap.y : normGapY}`);
              return (
                <path
                  key={gap.id}
                  d={pts.join(' ')}
                  fill="none"
                  stroke="rgba(182, 255, 0, 0.48)"
                  strokeWidth={1.4}
                  strokeDasharray="2 6"
                  strokeLinecap="round"
                />
              );
            })}

            {/* 40 AD Fracture Anchor */}
            <circle cx={splitX} cy={originY} r={isCompactY ? 5 : 6} fill="#b6ff00" />
          </svg>

          {/* Non-tagged Time Labels (left border positioned at exact timestamp X) */}
          {renderedTicks.map((tick) => {
            const x = tick.year === SPLIT_YEAR ? splitX : yearToX(tick.year);
            const isSplit = tick.year === SPLIT_YEAR;
            const labelText = isCompactX && isSplit ? '40 AD' : tick.label;
            const labelWidth = Math.min(96, labelText.length * 6.5 + 8);
            const tickOpacity = getLeftAlignedLabelOpacity(
              x,
              tick.year > SPLIT_YEAR,
              labelWidth
            );

            return (
              <div
                key={`label-${tick.year}`}
                className={`tick-time-label ${isCompactX ? 'is-compact' : ''}`}
                style={{
                  left: `${x}px`,
                  top: `${tickLabelY}px`,
                  opacity: tickOpacity,
                }}
              >
                {labelText}
              </div>
            );
          })}

          {/* Era Component */}
          <Era
            yearToX={yearToX}
            scrollLeft={scrollLeft}
            stickyLeft={STICKY_TAG_LEFT}
            topY={eraTopY}
            viewportWidth={viewportSize.width}
            rightMargin={RIGHT_MARGIN}
            fadeWidth={hZoom === 1 ? 26 : FADE_WIDTH}
            isCompact={isCompactX}
          />

          {/* 40 AD Fracture Univ #8XX Labels */}
          {UNIVERSES.map((universeNumber) => {
            const isOn = activeUniverses.has(universeNumber);
            const isLocked = isOn && isOnlyOneActive;

            return (
              <button
                key={universeNumber}
                type="button"
                disabled={isLocked || isZoomAnimating}
                title={
                  isLocked
                    ? 'At least 1 timeline must stay on'
                    : `Click to turn Univ #${universeNumber} ${isOn ? 'off' : 'on'}`
                }
                className={`universe-label ${isOn ? '' : 'is-dimmed'} ${
                  isLocked ? 'is-locked' : ''
                } ${isCompactX || isCompactY ? 'is-compact' : ''}`}
                style={{
                  left: `${branchEndX + 8}px`,
                  top: `${getUniverseY(universeNumber)}px`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleUniverseImmediate(universeNumber);
                }}
              >
                Univ #{universeNumber}
              </button>
            );
          })}

          {/* Sticky Post-Transition Tags & Tracked Time Above Tags */}
          <div
            className="post-transition-sticky-track"
            style={{
              left: `${transitionEndX}px`,
              width: `${canvasWidth - transitionEndX}px`,
            }}
          >
            <div className="post-transition-sticky-column">
              {isStickyPinned && (
                <div
                  className={`tracked-year-label ${isCompactX ? 'is-compact' : ''}`}
                  style={{ top: `${tickLabelY}px` }}
                >
                  {trackedYearLabel}
                </div>
              )}

              {visibleUniverses.map((universeNumber) => {
                const isLocked = isOnlyOneActive;
                return (
                  <button
                    key={universeNumber}
                    type="button"
                    disabled={isLocked || isZoomAnimating}
                    title={
                      isLocked
                        ? 'At least 1 timeline must stay on'
                        : `Click to turn Univ #${universeNumber} off`
                    }
                    className={`sticky-short-tag ${isLocked ? 'is-locked' : ''} ${
                      isCompactY ? 'is-compact' : ''
                    }`}
                    style={
                      MERGE_UNIVERSES.includes(universeNumber)
                        ? {
                            top: `${getLineY(universeNumber, trackedYear)}px`,
                            opacity: 1 - mergeLabelFade,
                            pointerEvents:
                              mergeLabelFade > 0.95 ? 'none' : undefined,
                          }
                        : {
                            top: `${getLineY(universeNumber, trackedYear)}px`,
                          }
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleUniverseImmediate(universeNumber);
                    }}
                  >
                    #{universeNumber}
                  </button>
                );
              })}

              {mergeLabelFade > 0.02 && (
                <button
                  type="button"
                  disabled={isZoomAnimating}
                  title="Click to turn Univ #83X (merged #830-#833) on/off"
                  className={`sticky-short-tag ${isCompactY ? 'is-compact' : ''}`}
                  style={{
                    top: `${getLineY(830, trackedYear)}px`,
                    opacity: mergeLabelFade,
                    pointerEvents: mergeLabelFade < 0.05 ? 'none' : undefined,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleUniverseImmediate(830);
                  }}
                >
                  #83X
                </button>
              )}

              {disabledGapLines.map((gap) => {
                const isSingle = gap.minNum === gap.maxNum;
                return (
                  <button
                    key={gap.id}
                    type="button"
                    disabled={isZoomAnimating}
                    title={
                      isSingle
                        ? `Click to turn Univ #${gap.minNum} on`
                        : `Click to select universes in ${gap.tag}`
                    }
                    className={`sticky-short-tag is-gap-tag ${
                      isCompactY ? 'is-compact' : ''
                    }`}
                    style={{
                      top: `${
                        gap.y +
                        ((gap.universes
                          .filter((u) => ![831, 832, 833].includes(u))
                          .reduce((sum, u) => sum + normalizedY(u), 0) /
                          Math.max(
                            1,
                            gap.universes.filter(
                              (u) => ![831, 832, 833].includes(u)
                            ).length
                          )) -
                          gap.y) *
                          normalizationProgress(trackedYear)
                      }px`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isSingle) {
                        toggleUniverseImmediate(gap.minNum);
                      } else {
                        openRangeModal(gap);
                      }
                    }}
                  >
                    {gap.tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Event Dots */}
          {visibleEvents.map((evt) => {
            const x = getEventX(evt);
            const y = getEventY(evt);
            const dotOpacity = getItemOpacity(x, evt.year > SPLIT_YEAR, 8);
            const isFullyFadedIn = dotOpacity >= 0.999;

            const isSelected =
              evt.id === selectedEventId ||
              Boolean(selectedGroupId && evt.groupId === selectedGroupId);

            const isHovered =
              evt.id === hoveredEventId ||
              Boolean(hoveredGroupId && evt.groupId === hoveredGroupId);

            return (
              <button
                key={evt.id}
                type="button"
                aria-label={`${evt.title} (${evt.dateLabel || formatYear(evt.year)})`}
                aria-expanded={isSelected}
                tabIndex={isFullyFadedIn && !isZoomAnimating ? 0 : -1}
                className={`timeline-dot ${isCompactY ? 'is-compact' : ''} ${
                  isHovered ? 'is-hovered' : ''
                } ${isSelected ? 'is-selected' : ''} ${
                  !isFullyFadedIn ? 'is-fading' : ''
                }`}
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  opacity: dotOpacity,
                  pointerEvents: isFullyFadedIn && !isZoomAnimating ? 'auto' : 'none',
                }}
                onMouseEnter={() => {
                  if (isFullyFadedIn && !isZoomAnimating) setHoveredEventId(evt.id);
                }}
                onMouseLeave={() => {
                  setHoveredEventId((prev) => (prev === evt.id ? null : prev));
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isFullyFadedIn || isZoomAnimating) return;

                  const isAlreadySelected =
                    selectedEventId === evt.id ||
                    Boolean(selectedGroupId && evt.groupId === selectedGroupId);

                  if (isAlreadySelected) {
                    applyEventSelection(null);
                  } else {
                    applyEventSelection(evt);
                  }
                }}
              />
            );
          })}

          {/* Hover Box */}
          {popupDisplayEvent && popupProps && (
            <div
              className={`event-popover ${popupProps.sideClass}`}
              role="dialog"
              aria-label={
                isGroupPopup
                  ? popupDisplayEvent.groupTitle || popupDisplayEvent.title
                  : popupDisplayEvent.title
              }
              style={
                popupProps.mode === 'side'
                  ? {
                      left: `${popupProps.x}px`,
                      top: `${popupProps.y}px`,
                      '--arrow-top': `${popupProps.arrowTopPx}px`,
                    }
                  : {
                      left: `${popupProps.x}px`,
                      top: `${popupProps.y}px`,
                      '--arrow-left': `${popupProps.arrowLeftPx}px`,
                    }
              }
              onClick={(e) => e.stopPropagation()}
            >
              <div className="event-popover-meta">
                <span>
                  {popupDisplayEvent.dateLabel || formatYear(popupDisplayEvent.year)}
                </span>
                <span>
                  {isGroupPopup
                    ? `${activeGroupEvents.length} UNIV`
                    : popupDisplayEvent.universe === null
                      ? 'Prime Timeline'
                      : `Univ #${popupDisplayEvent.universe}`}
                </span>
              </div>

              <h2 className="event-popover-title">
                {isGroupPopup
                  ? popupDisplayEvent.groupTitle || popupDisplayEvent.title
                  : popupDisplayEvent.title}
              </h2>
              <p className="event-popover-desc">
                {isGroupPopup
                  ? popupDisplayEvent.groupDescription || popupDisplayEvent.description
                  : popupDisplayEvent.description}
              </p>

              <div className="event-popover-tags">
                {(isGroupPopup
                  ? activeGroupEvents.map((e) => e.universe)
                  : [popupDisplayEvent.universe]
                ).map((u) => (
                  <span key={u ?? 'prime'} className="event-tag-pill">
                    {u === null ? 'Prime Timeline' : `#${u}`}
                  </span>
                ))}
              </div>

              <div className="event-popover-footer">
                <a
                  href={popupDisplayEvent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="learn-more-link"
                >
                  Learn more
                </a>
                <button
                  type="button"
                  disabled={isZoomAnimating}
                  className="close-popover-btn"
                  onClick={() => applyEventSelection(null)}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Universe Selection Modal */}
      {modalConfig && (
        <div
          className="universe-modal-backdrop"
          role="presentation"
          onClick={closeUniverseModal}
        >
          <div
            className="universe-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="universe-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="universe-modal-header">
              <div>
                <h2 id="universe-modal-title">
                  {modalConfig.type === 'all'
                    ? 'Select Universes'
                    : `Select Universes (#${modalConfig.min} - #${modalConfig.max})`}
                </h2>
                <p className="universe-modal-subtitle">
                  {modalConfig.type === 'all'
                    ? `${modalUniverses.filter((u) => u !== '8XX' && draftUniverses.has(u)).length}+${draftUniverses.has('8XX') ? 1 : 0} out of 20+1 Universes`
                    : `${selectedInModalCount} of ${modalUniverses.length} selected`}
                  {isOnlyOneDraft && (
                    <span className="min-one-badge"> · At least 1 total required</span>
                  )}
                </p>
              </div>
              <button
                type="button"
                className="modal-close-x"
                aria-label="Close"
                onClick={closeUniverseModal}
              >
                ✕
              </button>
            </div>

            <div className="universe-checkbox-grid">
              {modalUniverses.map((universeNumber) => {
                const isChecked = draftUniverses.has(universeNumber);
                const isLocked = isChecked && isOnlyOneDraft;

                return (
                  <label
                    key={universeNumber}
                    className={`universe-checkbox-item ${
                      isChecked ? 'is-checked' : ''
                    } ${isLocked ? 'is-locked' : ''}`}
                    title={
                      isLocked
                        ? 'At least 1 universe must stay selected'
                        : `Univ #${universeNumber}`
                    }
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isLocked}
                      onChange={() => toggleDraftUniverse(universeNumber)}
                    />
                    <span>#{universeNumber}</span>
                  </label>
                );
              })}
              {modalConfig.type === 'all' && (
                <>
                  <span className="universe-grid-spacer" />
                  <span className="universe-grid-spacer" />
                  <button
                    type="button"
                    className="action-chip universe-grid-action"
                    onClick={selectAllInModal}
                    disabled={selectedInModalCount === modalUniverses.length}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="modal-btn modal-btn-confirm universe-grid-action"
                    onClick={confirmUniverseSelection}
                  >
                    Confirm
                  </button>
                </>
              )}
            </div>

            {modalConfig.type !== 'all' && (
              <div className="universe-modal-footer">
                <button
                  type="button"
                  className="modal-btn modal-btn-confirm"
                  onClick={confirmUniverseSelection}
                >
                  Confirm
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Zoom Modal */}
      {isZoomModalOpen && (
        <div
          className="universe-modal-backdrop"
          role="presentation"
          onClick={() => setIsZoomModalOpen(false)}
        >
          <div
            className="universe-modal zoom-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="zoom-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="universe-modal-header">
              <h2 id="zoom-modal-title">Zoom</h2>
            </div>
            <div className="zoom-slider-row">
              <label htmlFor="h-zoom-slider">↔ Horizontal zoom</label>
              <input
                id="h-zoom-slider"
                type="range"
                min="1"
                max="4"
                step="0.1"
                value={hZoom}
                disabled={isZoomAnimating}
                onChange={(e) => handleHorizontalZoomChange(Number(e.target.value))}
              />
              <span className="zoom-slider-value">{hZoom.toFixed(1)}x</span>
            </div>
            <div className="zoom-slider-row">
              <label htmlFor="v-zoom-slider">↕ Vertical zoom</label>
              <input
                id="v-zoom-slider"
                type="range"
                min="1"
                max="4"
                step="0.1"
                value={vZoom}
                disabled={isZoomAnimating}
                onChange={(e) => handleVerticalZoomChange(Number(e.target.value))}
              />
              <span className="zoom-slider-value">{vZoom.toFixed(1)}x</span>
            </div>
            <div className="universe-modal-footer">
              <button
                type="button"
                className="modal-btn modal-btn-confirm"
                onClick={() => setIsZoomModalOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}