/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

"use client"

import React, {
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
  useId,
  useRef,
  useState,
  memo,
  type CSSProperties,
  type ReactNode,
  isValidElement,
  cloneElement,
} from "react"
import { Arrow } from "@virgositesdev/icons/icon"
import { IconDirection } from "../lib/types"
import { createWarnings } from "@virgositesdev/design-rules"

const warn = createWarnings("Carousel")

/**
 * Fixed-notch carousel.
 *
 * Architecture in short: the slides are laid out on a strip of clones in
 * fixed DOM order and only their pixel widths animate. The exiting slide
 * collapses to zero in place while the entering one grows from zero on the
 * right - including across the wrap-around (pacman), thanks to a clone past
 * the last slide and one before the first. Zero-width cells cancel their
 * flex gaps with negative margins, so the row always totals exactly the
 * viewport width. Widths are a pure function of the linear position (no
 * timers), so rapid clicks and autoscroll simply retarget the flight.
 */

/* -- Constants ----------------------------------------------- */

/** Fixed gap between track cells, in px. */
const GAP = 10

/** Flight duration (translation + widening), in ms. */
const FLY_MS = 500

/** Easing shared by the notch and the button, so they stay in sync. */
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)"

/** Cell width/margin transition (widths and margins share easing and duration
 * so they compensate each other frame by frame without jumps). */
const CELL_TRANSITION = `width ${FLY_MS}ms ${EASE}, margin-left ${FLY_MS}ms ${EASE}, margin-right ${FLY_MS}ms ${EASE}`

/** Default carousel height, in px. */
const DEFAULT_HEIGHT = 540

/** Black overlay opacity over the image (0-1). */
const OVERLAY_OPACITY = 0.2

/** Description max height when open, in px (drives the open/close animation). */
const DESC_MAX_HEIGHT = 120

/** Description entrance delay, in ms (it comes in after the slide widens). */
const DESC_ENTER_DELAY_MS = 200

/** Description entrance rise, in px. */
const DESC_RISE_PX = 8

/** No-op click kept for linkless current slides (avoids opening `href="#"`). */
const noop = (): void => {}

/* -- Public types -------------------------------------------- */

export interface CarouselSlide {
  /** Background image (url or an `<img>`/`<svg>` tag). */
  image: ReactNode
  /** Title overlay. Also shown (small, truncated) on 1/5 slides. */
  title?: string
  /** Description overlay. Animated in, only on the current slide. */
  description?: string
  /** Arbitrary overlay content. When set, it replaces the title/description block. */
  content?: ReactNode
  /** Link for the current slide. Mutually exclusive with `onClick`. */
  href?: string
  /** Click handler for the current slide. Mutually exclusive with `href`. */
  onClick?: () => void
}

export interface CarouselProps {
  /** Slides to show. */
  slides?: CarouselSlide[]
  /** Controlled current index. Omit for uncontrolled mode. */
  index?: number
  /** Controlled index setter. */
  setIndex?: (index: number) => void
  /** When `true` the carousel advances on its own. Default `false`. */
  autoScroll?: boolean
  /** Autoscroll interval in ms. Default `4000`. */
  scrollMs?: number
  /** When `true` the 20% black overlay over the images is skipped. Default `false`. */
  noOverlay?: boolean
  /** Carousel height in px. Default `540`. */
  height?: number
  ignoreWarnings?: boolean
}

/* -- Pure layout helpers (no React, no DOM) ------------------ */

/** Maps any integer (out of range or negative) into [0, n). */
function normIndex(v: number, n: number): number {
  return ((v % n) + n) % n
}

/**
 * Folds the transient positions -1 and n back onto their pixel-identical
 * bases (n-1 and 0: same slide, same widths), so every step starts from a
 * base in [0, n) and the position never leaves [-1, n].
 */
function foldPosition(p: number, n: number): number {
  return p < 0 || p >= n ? normIndex(p, n) : p
}

/** Offsets 1..n-1 are the visible neighbours (clickable); the rest stays at 0. */
function isNearOffset(offset: number, n: number): boolean {
  return offset >= 1 && offset <= Math.min(3, n - 1)
}

/**
 * Cell width for an offset from the current slide. At rest only distinct
 * slides have width (never duplicates); clones sit at 0 and act as invisible
 * supports during the flight:
 * - n = 2: 3u + 2u = 5u plus 1 gap = viewport (the first is always 3/5);
 * - n = 3: 3u + u + u = 5u plus 2 gaps = viewport;
 * - n >= 4: 3u + u + u/2 + u/2 = 5u plus 3 gaps = viewport.
 * A single slide takes the whole viewport.
 */
function cellWidth(offset: number, n: number, unit: number, vw: number): number {
  if (n <= 1) return vw
  if (offset < 0) return 0
  if (n === 2) {
    if (offset === 0) return 3 * unit
    if (offset === 1) return 2 * unit
    return 0
  }
  if (n === 3) {
    if (offset === 0) return 3 * unit
    if (offset === 1 || offset === 2) return unit
    return 0
  }
  if (offset === 0) return 3 * unit
  if (offset === 1) return unit
  if (offset === 2 || offset === 3) return unit / 2
  return 0
}

/** Cells outside the window: zero width + negative margins = zero footprint. */
function marginForWidth(width: number): number {
  return width === 0 ? -GAP / 2 : 0
}

/* -- Hooks --------------------------------------------------- */

/**
 * Measures an element with a ResizeObserver. Values are rounded to integer
 * px, updates are coalesced on a rAF, and identical sizes never produce a
 * new state object - so CSS-driven size animations (and window resizes) do
 * not cause a render storm.
 *
 * @param onResize Optional callback fired only when the rounded size changes.
 * @returns Tuple of the element ref and the `{ w, h }` size.
 */
function useElementSize<T extends HTMLElement>(onResize?: () => void) {
  const ref = useRef<T | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const callbackRef = useRef(onResize)
  callbackRef.current = onResize

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const prev = { w: 0, h: 0 }
    let raf = 0
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (!box) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const w = Math.round(box.width)
        const h = Math.round(box.height)
        if (prev.w === w && prev.h === h) return
        prev.w = w
        prev.h = h
        callbackRef.current?.()
        setSize({ w, h })
      })
    })
    observer.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  return [ref, size] as const
}

interface LinearPositionOptions {
  count: number
  index?: number
  setIndex?: (index: number) => void
  autoScroll?: boolean
  scrollMs?: number
}

interface LinearPosition {
  pos: number
  snap: boolean
  fold: (p: number) => number
  requestGo: (target: number) => void
}

/**
 * Linear position on the clone strip. At rest it sits in [0, n); during a
 * flight it may touch -1 (step back from 0) or n (step forward from the last
 * slide, the copy-stop pixel-identical to 0).
 *
 * In controlled mode `requestGo` records the absolute target before the
 * parent echo, so the sync effect recovers the right direction (forward by
 * d, not the long way around); the normalized slide (n -> 0) is what the
 * parent sees.
 *
 * @returns The position, the snap flag (one commit without transition), the
 * fold helper and the navigation request function.
 */
function useLinearPosition({
  count: n,
  index,
  setIndex,
  autoScroll,
  scrollMs,
}: LinearPositionOptions): LinearPosition {
  const controlled = index !== undefined
  const norm = useCallback((v: number) => normIndex(v, n), [n])
  const [pos, setPos] = useState(() => (n === 0 || !controlled ? 0 : normIndex(index ?? 0, n)))
  /** True only on a wild-jump commit: switches the transition off. */
  const [snap, setSnap] = useState(false)
  const intentRef = useRef<number | null>(null)

  const fold = useCallback((p: number) => foldPosition(p, n), [n])

  /**
   * Asks to go to the linear `target` (window [target, target+3]): sets it
   * directly when uncontrolled, records the intent and notifies the parent
   * with the normalized slide when controlled.
   */
  const requestGo = useCallback(
    (target: number) => {
      if (n <= 1) return
      if (!controlled) {
        setPos(target)
        return
      }
      intentRef.current = target
      setIndex?.(norm(target))
    },
    [n, controlled, setIndex, norm],
  )

  /** Aligns `pos` with the parent `index`: animated +/-1 steps, snapped wild jumps. */
  useEffect(() => {
    if (!controlled || n === 0) return
    const a = norm(index ?? 0)
    if (intentRef.current !== null) {
      if (norm(intentRef.current) === a) {
        const t = intentRef.current
        intentRef.current = null
        if (t !== pos) setPos(t)
        return
      }
      intentRef.current = null
    }
    const b = fold(pos)
    if (a === norm(b)) return
    if (a === norm(b + 1)) setPos(b + 1)
    else if (a === norm(b - 1)) setPos(b - 1)
    else {
      setSnap(true)
      setPos(a)
    }
  }, [index, n, pos, controlled, norm, fold])

  /**
   * Once the flight settles (FLY_MS with no further changes) the -1/n
   * transients return to their identical base with snap (no transition):
   * the twin cells show the same slide, so animating the swap would briefly
   * show it doubled. `pos` stays bounded and the strip always covers everything.
   */
  useEffect(() => {
    if (n <= 1 || pos === norm(pos)) return
    const t = setTimeout(() => {
      setSnap(true)
      setPos(norm(pos))
    }, FLY_MS)
    return () => clearTimeout(t)
  }, [pos, n, norm])

  useEffect(() => {
    if (!autoScroll || n <= 1) return
    const t = setTimeout(() => requestGo(fold(pos) + 1), scrollMs)
    return () => clearTimeout(t)
  }, [autoScroll, n, pos, scrollMs, fold, requestGo])

  /** Passive snap cleanup: it lasts a single commit. */
  useLayoutEffect(() => {
    if (snap) setSnap(false)
  }, [snap])

  return { pos, snap, fold, requestGo }
}

interface CellLayout {
  /** Absolute position on the clone strip (stable key, fixed DOM order). */
  p: number
  /** Slide index (`mod(p, n)`). */
  slideIndex: number
  /** Offset from the current slide (`p - pos`, no modulo). */
  offset: number
  isFirst: boolean
  near: boolean
  width: number
  margin: number
  showMiniTitle: boolean
}

/**
 * Derives the full cell layout from the linear position and the viewport
 * width. Memoized so renders unrelated to layout (e.g. the snap cleanup
 * commit) skip the recompute.
 */
function useCarouselLayout(n: number, pos: number, vw: number) {
  return useMemo(() => {
    if (n === 0 || vw <= 0) return { ready: false, cells: [] as CellLayout[] }
    const gaps = n <= 1 ? 0 : Math.min(n, 4) - 1
    /** Clamped at 0: in a very narrow container negative widths would be
     * zeroed by the browser while margins stayed put, leaking full gaps. */
    const unit = n >= 2 ? Math.max(0, (vw - gaps * GAP) / 5) : 0
    const cells: CellLayout[] = []
    const k = Math.min(3, n - 1)
    const firstP = n <= 1 ? 0 : -1
    const lastP = n <= 1 ? 0 : n - 1 + 2 * k
    for (let p = firstP; p <= lastP; p++) {
      const offset = p - pos
      const width = cellWidth(offset, n, unit, vw)
      const near = isNearOffset(offset, n)
      cells.push({
        p,
        slideIndex: normIndex(p, n),
        offset,
        isFirst: offset === 0,
        near,
        width,
        margin: marginForWidth(width),
        /** Mini title on neighbours at least 1/5 wide (the 1/10 u/2 cells
         * stay textless: too narrow even for one truncated line). */
        showMiniTitle: near && unit > 0 && width >= unit,
      })
    }
    return { ready: true, cells }
  }, [n, pos, vw])
}

/* -- Carousel ------------------------------------------------ */

/**
 * Wide carousel with a fixed top-right notch on the current slide.
 *
 * - Window by slide count: 2 slides get 3/5 + 2/5 (the first is always 3/5),
 *   3 slides get 3/5 + 1/5 + 1/5, 4 or more get 3/5 + 1/5 + 1/10 + 1/10.
 * - Only the current slide shows the notch and keeps the slide `href` /
 *   `onClick`; clicking a neighbour moves it to the front (`requestGo`)
 *   instead of navigating. A linkless current slide is a no-op.
 * - Wrap-around is seamless (pacman): the last slide exits left while its
 *   clone enters right, and vice versa.
 *
 * @param slides Slides to show.
 * @param index Controlled current index. Omit for uncontrolled mode.
 * @param setIndex Controlled index setter.
 * @param autoScroll When `true` the carousel advances on its own. Default `false`.
 * @param scrollMs Autoscroll interval in ms. Default `4000`.
 * @param noOverlay When `true` the 20% black overlay over the images is skipped. Default `false`.
 * @param height Carousel height in px. Default `540`.
 * @returns The carousel element, or `null` with no slides.
 *
 * @example
 * ```tsx
 * <Carousel
 *   slides={[
 *     { image: "/a.jpg", title: "A", description: "First", href: "/a" },
 *     { image: "/b.jpg", title: "B", onClick: () => select("b") },
 *   ]}
 *   autoScroll
 * />
 * ```
 */
export function Carousel({
  slides,
  index,
  setIndex,
  autoScroll,
  scrollMs = 4000,
  noOverlay = false,
  height = DEFAULT_HEIGHT,
  ignoreWarnings,
}: CarouselProps) {
  if (slides == undefined || slides.length == 0) {
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail: "`slides` must be defined and have at least one element.",
      ignoreWarnings,
    })

    slides = Array.from({ length: 5 }, (_, i) => ({
      image: `https://d9x0j4yxg9m18.cloudfront.net/performer/e2d653e7-e83f-48bb-ae96-334af3455ab8.jpg`,
      title: `Slide ${i + 1}`,
      description: `La descrizione della slide ${i + 1}: si vede solo quando e' in primo piano.`,
    }))
  }

  const n = slides.length
  const { pos, snap, fold, requestGo } = useLinearPosition({
    count: n,
    index,
    setIndex,
    autoScroll,
    scrollMs,
  })
  const [vpRef, vpSize] = useElementSize<HTMLDivElement>()
  const { ready, cells } = useCarouselLayout(n, pos, vpSize.w)

  /**
   * Moves a neighbour (at `offset` from the folded base) to the front.
   * Targets past n are folded back by n (identical layout, continuous flight).
   */
  const goToOffset = useCallback(
    (offset: number) => {
      requestGo(fold(pos) + offset)
    },
    [fold, pos, requestGo],
  )

  if (n === 0) return null

  /**
   * Overflow containment (without this, narrowing the window or opening a
   * sidebar sent the page into permanent overflow: the default
   * `min-width: auto` would floor the container at the summed cell widths,
   * the ResizeObserver would stop firing and `vw` would stay stale forever):
   * - the container has `min-w-0`, so it always follows its parent and the
   *   measured width heals;
   * - cells have `flex-shrink: 1` with their own width as base: a sudden
   *   shrink is absorbed proportionally (fractions stay exact) while the
   *   measured width catches up, instead of overflowing;
   * - `overflow-hidden` on the container only clips sub-pixel scraps and the
   *   +/-5px negative margins of the edge cells: at rest there is never
   *   anything to clip.
   */
  return (
    <div
      ref={vpRef}
      className="flex w-full min-w-0 flex-row overflow-hidden bg-white rounded-[24px] p-[10px]"
      style={{ gap: GAP, height }}
    >
      {ready &&
        cells.map((cell) => (
          <CarouselCell
            key={cell.p}
            cell={cell}
            slide={slides[cell.slideIndex]}
            snap={snap}
            noOverlay={noOverlay}
            onAdvance={goToOffset}
          />
        ))}
    </div>
  )
}

/* -- Carousel cell ------------------------------------------- */

interface CarouselCellProps {
  cell: CellLayout
  slide: CarouselSlide
  snap: boolean
  noOverlay: boolean
  onAdvance: (offset: number) => void
}

/**
 * One track cell. All cells mount the same component with the same structure
 * and are never remounted (DOM order never changes, `p` keys are stable):
 * only the current one gets the notch, the others get a zero notch. The
 * per-cell `overflow-hidden` clips its content while collapsing; the one on
 * the container only covers sub-pixel scraps and edge-cell negative margins.
 *
 * Memoized: cell props only change when the layout does, so commits like the
 * snap cleanup skip the whole row.
 */
const CarouselCell = memo(function CarouselCell({
  cell,
  slide,
  snap,
  noOverlay,
  onAdvance,
}: CarouselCellProps) {
  const { offset, isFirst, near, width, margin, showMiniTitle } = cell
  /**
   * Only the current slide keeps its `href` / `onClick`: clicking a
   * neighbour brings it to the front instead of navigating. A linkless
   * current slide is a no-op, so `href="#"` never opens an empty tab.
   */
  const action = isFirst
    ? (slide.onClick ?? (slide.href === undefined ? noop : undefined))
    : near
      ? () => onAdvance(offset)
      : undefined

  return (
    <div
      className="h-full min-w-0 overflow-hidden"
      aria-hidden={!isFirst && !near}
      style={{
        /**
         * Zero growth, shrink proportional to the base (which is the width
         * itself): if the container narrows before the measured width
         * updates, every cell scales by the same factor and the fractions
         * stay exact instead of overflowing (see "Overflow containment").
         */
        flex: "0 1 auto",
        width,
        marginLeft: margin,
        marginRight: margin,
        pointerEvents: isFirst || near ? "auto" : "none",
        transition: snap ? "none" : CELL_TRANSITION,
      }}
    >
      <CarouselButton
        className="h-full w-full"
        image={slide.image}
        href={isFirst ? slide.href : undefined}
        onClick={action}
        notch={isFirst ? undefined : 0}
        notchHover={isFirst ? undefined : 0}
        noOverlay={noOverlay}
      >
        <CarouselCaption slide={slide} isFirst={isFirst} showMiniTitle={showMiniTitle} />
      </CarouselButton>
    </div>
  )
})

/* -- Carousel caption ---------------------------------------- */

interface CarouselCaptionProps {
  slide: CarouselSlide
  isFirst: boolean
  showMiniTitle: boolean
}

/**
 * Text overlay. The current slide gets the full title + description; wide
 * neighbours (>= 1/5) get a small single-line truncated title; the
 * description stays exclusive to the current slide. A `content` slide renders
 * it instead of the title/description block.
 */
function CarouselCaption({ slide, isFirst, showMiniTitle }: CarouselCaptionProps) {
  if (slide.content !== undefined) return <>{slide.content}</>
  return (
    <div
      className={
        isFirst
          ? "absolute bottom-[20px] left-[20px] right-[20px] flex flex-col transition-opacity duration-500"
          : "absolute bottom-[12px] left-[12px] right-[12px] flex flex-col transition-opacity duration-500"
      }
      style={{ opacity: isFirst || showMiniTitle ? 1 : 0 }}
    >
      {slide.title !== undefined && (
        <span
          className={
            isFirst
              ? "text-[24px] font-ibm-plex-sans font-semibold text-virgo-gray-140"
              : "truncate text-[16px] font-ibm-plex-sans font-semibold text-virgo-gray-140"
          }
        >
          {slide.title}
        </span>
      )}
      {/**
       * Always mounted when defined (never unmounted): entrance is a fade +
       * 8px rise with a 200ms delay (it comes in after the slide widens),
       * exit is immediate. `maxHeight` instead of conditional rendering so
       * the exit animates too; the animated `marginTop` replaces the
       * container gap, so when closed it takes zero space and the mini title
       * does not move.
       */}
      {slide.description !== undefined && (
        <span
          className="overflow-hidden text-[20px] font-ibm-plex-sans font-regular text-virgo-gray-140 transition-[max-height,opacity,transform,margin-top] duration-500"
          style={{
            maxHeight: isFirst ? DESC_MAX_HEIGHT : 0,
            opacity: isFirst ? 1 : 0,
            transform: isFirst ? "translateY(0)" : `translateY(${DESC_RISE_PX}px)`,
            marginTop: isFirst ? 4 : 0,
            transitionDelay: isFirst ? `${DESC_ENTER_DELAY_MS}ms` : "0ms",
          }}
        >
          {slide.description}
        </span>
      )}
    </div>
  )
}

/* -- Carousel button (internal) ------------------------------ */

interface CarouselButtonProps {
  image?: string | React.ReactElement | ReactNode
  notch?: number
  notchHover?: number
  radius?: number
  className?: string
  animationMs?: number
  onClick?: () => void
  href?: string
  blank?: boolean
  /** When `true` the 20% black overlay over the image is skipped. Default `false`. */
  noOverlay?: boolean
  hoverBorderWidth?: number
  hoverBorderColor?: string
  children?: ReactNode
  fitChildren?: boolean
}

/** Arrow direction for the only possible corner (tr -> bl). */
const FIXED_DIRECTION = IconDirection.bl

/**
 * Anchors the inner button to the top-right corner. The button stays pinned
 * to the corner (`top/right: 0`) and the offset goes through
 * `transform: translate`, not positioning properties: the animation runs on
 * the compositor with no layout per frame.
 */
function anchorStyle(offset: number): CSSProperties {
  return { top: 0, right: 0, transform: `translate(${-offset}px, ${offset}px)` }
}

/**
 * Outline of the original `border` (926x520 viewBox, radius 20, 50px notch
 * at the top right), rebuilt in absolute coordinates so it follows any
 * container size. The notch is pinned to `tr`: no prop moves it.
 *
 * Clockwise path starting from the top edge, just past the tl corner. The tr
 * corner is cut (three arcs: convex in, concave on the inner vertex, convex
 * out); the other three are full (a single convex arc each). All arcs are
 * circular `A r r`: the radius is identical everywhere and the notch stays an
 * exact square at any container size. Sweep-flag 1 on convex corners (the
 * clockwise outer loop), 0 on the single concave arc curving into the shape.
 */
function fixedNotchedPath(w: number, h: number, r: number, n: number) {
  const d: string[] = []

  /* Zero notch = full corner: rounded rectangle with no cuts. */
  if (n <= 0) {
    d.push(`M ${r} 0`)
    d.push(`H ${w - r}`)
    d.push(`A ${r} ${r} 0 0 1 ${w} ${r}`)
    d.push(`V ${h - r}`)
    d.push(`A ${r} ${r} 0 0 1 ${w - r} ${h}`)
    d.push(`H ${r}`)
    d.push(`A ${r} ${r} 0 0 1 0 ${h - r}`)
    d.push(`V ${r}`)
    d.push(`A ${r} ${r} 0 0 1 ${r} 0`)
    d.push("Z")
    return d.join(" ")
  }

  d.push(`M ${r} 0`)

  /* top edge -> tr corner (cut) */
  d.push(`H ${w - (n + r)}`)
  d.push(`A ${r} ${r} 0 0 1 ${w - n} ${r}`)
  d.push(`V ${n - r}`)
  d.push(`A ${r} ${r} 0 0 0 ${w - n + r} ${n}`)
  d.push(`H ${w - r}`)
  d.push(`A ${r} ${r} 0 0 1 ${w} ${n + r}`)

  /* right edge -> br corner (full) */
  d.push(`V ${h - r}`)
  d.push(`A ${r} ${r} 0 0 1 ${w - r} ${h}`)

  /* bottom edge -> bl corner (full) */
  d.push(`H ${r}`)
  d.push(`A ${r} ${r} 0 0 1 0 ${h - r}`)

  /* left edge -> tl corner (full) */
  d.push(`V ${r}`)
  d.push(`A ${r} ${r} 0 0 1 ${r} 0`)

  d.push("Z")
  return d.join(" ")
}

/**
 * Defensive clamp for the single notch: if it does not fit the top or right
 * edge it shrinks instead of producing overlapping arcs and negative
 * coordinates. Below `2 * r` there are no straight runs left (entry and exit
 * arcs would eat each other), so it collapses to a full corner.
 */
function clampNotch(w: number, h: number, r: number, raw: number): number {
  const clamped = Math.min(raw, Math.max(0, w - 2 * r), Math.max(0, h - 2 * r))
  return clamped < 2 * r ? 0 : clamped
}

/**
 * Button with the same mechanics as `NotchedButton` (runtime-generated SVG
 * mask, notch growing on hover, inner border, arrow anchored to the corner,
 * children above the image) but shaped like this file's `border`, with the
 * notch fixed at the top right. Internal: only used by `Carousel` cells.
 *
 * @param image string | ReactElement | ReactNode - the background image (url or an `<img>`/`<svg>` tag).
 * @param notch number? - the notch size. Default `50` (like the original `border`). `0` = full corner, no notch or arrow.
 * @param notchHover number? - the notch size on hover. Default `80`.
 * @param radius number? - the corner radius. Default `20` (like the original `border`).
 * @param className string? - class names added to the outer div. Default `none`.
 * @param animationMs number? - the notch resize animation duration in ms. Default `400`.
 * @param onClick (() => void)? - the click handler. Mutually exclusive with a non-default `href`.
 * @param href string? - the click destination. Default `#`.
 * @param blank boolean? - when `true` the click opens `href` in a new tab (`noopener,noreferrer`); when `false` it navigates the current one. Default `true`.
 * @param noOverlay boolean? - when `true` skips the 20% black overlay above the image. Default `false`.
 * @param hoverBorderWidth number? - the hover border width in px. Default `2`.
 * @param hoverBorderColor string? - the hover border color. Default `#f20050`.
 * @param children ReactNode? - content laid out on top of the image, inset from the right by the notch when `fitChildren` is `true`.
 * @param fitChildren boolean? - when `true` the children area is inset by the current notch width on the right (and follows it while it animates); when `false` it spans the whole container. Default `false`.
 * @returns The button element.
 *
 * @example
 * ```tsx
 * <CarouselButton image="/pic.jpg" href="/projects/12">...</CarouselButton>
 * ```
 */
function CarouselButton({
  image = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5kLRIRd94ZlUnrggAMYffdYwx-r9u1oXZ7MmXkk3z5gcvIK_yvozpnJo&s=10",
  notch = 50,
  notchHover = 80,
  radius = 20,
  className,
  animationMs = 400,
  onClick,
  href = "#",
  blank = true,
  noOverlay = false,
  hoverBorderWidth = 2,
  hoverBorderColor = "#f20050",
  children,
  fitChildren = false,
}: CarouselButtonProps) {
  if (typeof image != "string" && !isValidElement<React.HTMLAttributes<HTMLElement>>(image)) {
    throw new Error("The `image` tag accepts either an url or an `<img>` or `<svg>` tag")
  }

  if (href != "#" && onClick != undefined) {
    throw new Error("You must choose either `onClick` or `href`")
  }

  const maskId = useId()

  /**
   * Hover lives in React state, not CSS: the mask path is generated in JS,
   * so `:hover` alone could not redraw it. `pointerenter`/`pointerleave`
   * do not bubble from children, so the arrow button above the image
   * produces no spurious leaves.
   */
  const [hovered, setHovered] = useState(false)

  /**
   * `d` changes on hover and on resize, but animates only for hover: on a
   * resize the transition would make the path chase the SVG box with
   * `animationMs` of lag, leaving the edges behind the container. This flag
   * switches the transition off on resize-driven renders and back on right
   * after the commit - a ref, not state, so it triggers no extra render.
   */
  const resizingRef = useRef(false)
  const [hostRef, { w, h }] = useElementSize<HTMLDivElement>(() => {
    resizingRef.current = true
  })

  const animateShape = !resizingRef.current
  useLayoutEffect(() => {
    resizingRef.current = false
  })

  const r = Math.min(radius, w / 2, h / 2)
  const ready = w > 0 && h > 0 && r > 0

  /** Only the fixed notch reacts to hover: it grows from `notch` to `notchHover`. */
  const sizeNow = clampNotch(w, h, r, hovered ? notchHover : notch)

  const path = ready ? fixedNotchedPath(w, h, r, sizeNow) : ""

  /**
   * The button never changes size on hover: it slides along the diagonal,
   * glued to the concave corner of the notch. The shift equals the notch
   * growth itself (80 - 50 = 30 with the defaults), taken from the already
   * clamped size so the button never leaves the mask on small containers.
   * `Math.max(0, ...)` covers the pre-measure first frame and the notchless
   * cells (`notch` 0), where the arrow stays hidden.
   */
  const buttonSize = Math.max(0, notch - radius / 2)
  const buttonVisible = buttonSize > 0
  const buttonOffset = Math.max(0, sizeNow - notch)

  /**
   * Children area: as tall as the container, inset from the right by the
   * notch size. `right` - not padding - so the box *is* the usable area:
   * `overflow-hidden` clips exactly there, while with padding it would clip
   * on the padding box, i.e. above the notch.
   *
   * The value comes from `sizeNow`, so already clamped and, above all,
   * already animated: on hover the inset follows the widening notch and the
   * content never slides under it. The price is that children reflow for the
   * animation duration.
   *
   * With `fitChildren` off the computation is skipped and the layer spans
   * the whole container: layout stays put, but content passes under the
   * notch - right for a background or self-positioning children.
   */
  const contentRight = fitChildren ? sizeNow : 0

  /**
   * Same `d` and transition as the mask, so border and image crop stay
   * aligned frame by frame.
   */
  const pathStyle = {
    d: `path("${path}")`,
    transition: animateShape ? `d ${animationMs}ms ${EASE}` : "none",
  } as CSSProperties

  /**
   * With `blank`, navigation opens a new tab instead of replacing the
   * current document. `window.open`, not `<a target="_blank">`, because the
   * host is a `div`: the click lands here, only the destination changes.
   * `noopener,noreferrer` is mandatory with `_blank`, otherwise the opened
   * page gets a live `window.opener` on us and can rewrite our location
   * (tabnabbing); it also drops the Referer.
   */
  const handleClick = () => {
    if (onClick != undefined) {
      onClick()
      return
    }
    if (blank) {
      window.open(href, "_blank", "noopener,noreferrer")
      return
    }
    window.location.href = href
  }

  return (
    <div
      ref={hostRef}
      className={`relative h-full w-full cursor-pointer ${className ?? ""}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={handleClick}
    >
      {ready && (
        <svg width={w} height={h} className="block">
          <defs>
            <mask id={maskId}>
              {/**
               * `d` is CSS-animatable (SVG2 property): two paths with the
               * same command sequence interpolate number by number, so the
               * notch grows staying square with circular radii on every
               * intermediate frame. The `d` attribute stays as fallback: on
               * browsers without the CSS property the shape snaps instead
               * of animating, but still draws.
               */}
              <path d={path} fill="white" style={pathStyle} />
            </mask>
          </defs>

          {/**
           * The image covers the whole SVG area (`fill` of the container)
           * and `xMidYMid slice` is the `object-fit: cover` equivalent:
           * fills without distorting the photo. For pure stretch
           * (`object-fit: fill`), `preserveAspectRatio="none"` is enough.
           */}
          {typeof image === "string" ? (
            <image
              mask={`url(#${maskId})`}
              href={image}
              x={0}
              y={0}
              width={w}
              height={h}
              preserveAspectRatio="xMidYMid slice"
            />
          ) : isValidElement<React.HTMLAttributes<HTMLElement>>(image) ? (
            <foreignObject x={0} y={0} width={w} height={h} mask={`url(#${maskId})`}>
              {cloneElement(image, {
                style: {
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  ...image.props.style,
                },
              })}
            </foreignObject>
          ) : null}

          {/**
           * Black 20% overlay between image and text, over the whole slide
           * (even where there is no text). It goes through the same mask as
           * the photo so it follows the notch and never dirties the cut corner.
           */}
          {!noOverlay && (
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="#000"
              opacity={OVERLAY_OPACITY}
              mask={`url(#${maskId})`}
            />
          )}

          {/**
           * Inner border: the SVG stroke is centered on the path, so half
           * would fall outside the box and get clipped by the SVG bounds.
           * Drawn double-wide through the same mask as the photo, only the
           * inner half survives - exactly `hoverBorderWidth` - following the
           * notch without overflowing.
           */}
          <path
            d={path}
            fill="none"
            stroke={hoverBorderColor}
            strokeWidth={hoverBorderWidth * 2}
            mask={`url(#${maskId})`}
            style={{
              ...pathStyle,
              opacity: hovered ? 1 : 0,
              transition: animateShape
                ? `d ${animationMs}ms ${EASE}, opacity ${animationMs}ms ${EASE}`
                : "none",
            }}
          />
        </svg>
      )}

      {/**
       * Children layer, above the image and below the arrow: full container
       * height, inset from the side notch. It lives outside the SVG because
       * these are real React components, not SVG content - inside a
       * `<foreignObject>` they would lose normal layout.
       */}
      {children !== undefined && (
        <div
          className="absolute overflow-hidden"
          style={{
            top: 0,
            bottom: 0,
            left: 0,
            right: contentRight,
            transition: animateShape ? `right ${animationMs}ms ${EASE}` : "none",
          }}
        >
          {children}
        </div>
      )}

      {/**
       * The button lives in the cut corner: `anchorStyle` pins it top-right
       * and its size derives from `notch - radius / 2`, keeping one radius
       * of clearance to the concave mask corner for any `notch`/`radius`.
       * It stays mounted even in notchless cells (same DOM tree for
       * transitions), but invisible and sizeless.
       */}
      <div
        className="absolute bg-virgo flex flex-row items-center justify-center"
        style={{
          ...anchorStyle(buttonOffset),
          width: buttonSize,
          height: buttonSize,
          borderRadius: radius - 10,
          opacity: buttonVisible ? 1 : 0,
          pointerEvents: buttonVisible ? "auto" : "none",
          transition: animateShape
            ? `transform ${animationMs}ms ${EASE}, opacity ${animationMs}ms ${EASE}`
            : "none",
        }}
      >
        <Arrow direction={FIXED_DIRECTION} />
      </div>
    </div>
  )
}
