"use client"

/**
 * <Notched> + <NotchedMask>
 *
 * A box with up to four corner notches. A notch is defined by an element: wrap an absolutely
 * positioned div in <NotchedMask> and the corner it sits in gets cut out, following the div's
 * size and position (also while it is animated).
 *
 *   <Notched className="relative w-full p-4 rounded-[22px]" surfaceClassName="bg-virgo-gray-200">
 *     Content
 *     <NotchedMask>
 *       <div className="absolute right-0 bottom-0 p-2 rounded-tl-[16px]">
 *         <button>Scopri di più</button>
 *       </div>
 *     </NotchedMask>
 *   </Notched>
 *
 * The mask must touch the edges of <Notched> (`top-0`, `right-0`...):
 *  - one edge   -> SIDE notch, cut out of the middle of a side, with two concave corners;
 *  - two edges  -> CORNER notch, with one concave corner.
 *
 * A side notch is kept at least `2 * radius + 10px` away from the corners of the box: if it is
 * closer, it is moved to that distance (the wrapper around it is translated).
 *
 * Geometry:
 *  - the corners where the notch meets the edges of the box are convex and use the
 *    `border-radius` of <Notched>;
 *  - the inner corners are concave and use the `border-radius` of the mask element, on the
 *    corners that face the inside of the box (top-left for a bottom-right notch,
 *    bottom-left and bottom-right for a notch on the top side, ...).
 *
 * Rendering: a dedicated "surface" layer (`surfaceClassName`) is clipped with
 * `clip-path: shape()`. Children are NOT clipped, so content can sit inside the notch.
 */

import {
  type ComponentProps,
  createContext,
  CSSProperties,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react"
import { cl } from "../lib/utils"

type Corner = "tl" | "tr" | "br" | "bl"
const CORNERS: Array<Corner> = ["tl", "tr", "br", "bl"]

// `border-radius` of the box corner, and of the mask corner that faces the inside of the box
const HOST_RADIUS = {
  tl: "borderTopLeftRadius",
  tr: "borderTopRightRadius",
  br: "borderBottomRightRadius",
  bl: "borderBottomLeftRadius",
} as const
const INNER_RADIUS = {
  tl: "borderBottomRightRadius",
  tr: "borderBottomLeftRadius",
  br: "borderTopLeftRadius",
  bl: "borderTopRightRadius",
} as const

/**
 * w, h: size of the cut-out, measured from the corner
 * rf:   radius of the concave (inner) corner
 * qW:   radius of the convex corner at the end of the horizontal side of the cut-out
 * qH:   radius of the convex corner at the end of the vertical side of the cut-out
 */
type Notch = { w: number; h: number; rf: number; qW: number; qH: number }
type Notches = Partial<Record<Corner, Notch>>

/**
 * A notch on a side (touching one edge only), with two concave corners.
 * Measured in the frame of the side, walking the outline clockwise:
 * u0..u1: where it starts/ends along the edge, d: depth, rfA/rfB: concave radii (start/end
 * side), qA/qB: convex radii where the notch meets the edge.
 */
type Side = "top" | "right" | "bottom" | "left"
const SIDES: Array<Side> = ["top", "right", "bottom", "left"]
type Bite = { u0: number; u1: number; d: number; rfA: number; rfB: number; qA: number; qB: number }
type Bites = Record<Side, Array<Bite>>

// Mask corners facing the inside of the box, in walking order (start side, end side)
const SIDE_INNER_RADIUS = {
  top: ["borderBottomLeftRadius", "borderBottomRightRadius"],
  right: ["borderTopLeftRadius", "borderBottomLeftRadius"],
  bottom: ["borderTopRightRadius", "borderTopLeftRadius"],
  left: ["borderBottomRightRadius", "borderTopRightRadius"],
} as const

// Box corners adjacent to each side: the convex radius of a side notch is the larger of them
const SIDE_HOST_CORNERS: Record<Side, [Corner, Corner]> = {
  top: ["tl", "tr"],
  right: ["tr", "br"],
  bottom: ["br", "bl"],
  left: ["bl", "tl"],
}

// ======================================================================================
// Shape
// ======================================================================================

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)
const round = (n: number) => Math.round(n * 100) / 100

// distance from the start (left / top) and from the end (right / bottom) of the box
const S = (n: number) => `${round(n)}px`
const E = (n: number) => (n <= 0 ? "100%" : `calc(100% - ${round(n)}px)`)

const arc = (x: string, y: string, r: number, dir: "cw" | "ccw") =>
  r > 0.01 ? [`arc to ${x} ${y} of ${S(r)} ${dir}`] : []

/**
 * Outline of a notch on a side. It is written once, in the frame of the top edge (u along the
 * edge, v inwards), and `P` maps it onto the real side: the walk is a rotation, so `cw`/`ccw`
 * stay the same on every side.
 */
function bite(side: Side, b: Bite) {
  const P = (u: number, v: number) => {
    switch (side) {
      case "top":
        return `${S(u)} ${S(v)}`
      case "right":
        return `${E(v)} ${S(u)}`
      case "bottom":
        return `${E(u)} ${E(v)}`
      case "left":
        return `${S(v)} ${E(u)}`
    }
  }
  const arcTo = (p: string, r: number, dir: "cw" | "ccw") =>
    r > 0.01 ? [`arc to ${p} of ${S(r)} ${dir}`] : []

  return [
    `line to ${P(b.u0 - b.qA, 0)}`,
    ...arcTo(P(b.u0, b.qA), b.qA, "cw"),
    `line to ${P(b.u0, b.d - b.rfA)}`,
    ...arcTo(P(b.u0 + b.rfA, b.d), b.rfA, "ccw"),
    `line to ${P(b.u1 - b.rfB, b.d)}`,
    ...arcTo(P(b.u1, b.d - b.rfB), b.rfB, "ccw"),
    `line to ${P(b.u1, b.qB)}`,
    ...arcTo(P(b.u1 + b.qB, 0), b.qB, "cw"),
  ]
}

/**
 * Walks the outline clockwise, starting on the top edge right after the top-left corner.
 * Corners without a notch are left square: the surface's own `border-radius` rounds them.
 * Every notch is: convex arc -> straight side -> concave arc -> straight side -> convex arc.
 * Only the notch sizes are absolute: everything else is `100%`, so the shape follows the box
 * when it is resized, with no JS involved.
 */
function buildShape({ tl, tr, br, bl }: Notches, bites: Bites) {
  const c: Array<string> = []
  const along = (side: Side) => bites[side].flatMap((b) => bite(side, b))

  c.push(...along("top"))

  if (tr) {
    c.push(
      `hline to ${E(tr.w + tr.qH)}`,
      ...arc(E(tr.w), S(tr.qH), tr.qH, "cw"),
      `vline to ${S(tr.h - tr.rf)}`,
      ...arc(E(tr.w - tr.rf), S(tr.h), tr.rf, "ccw"),
      `hline to ${E(tr.qW)}`,
      ...arc("100%", S(tr.h + tr.qW), tr.qW, "cw"),
    )
  } else c.push("hline to 100%")

  c.push(...along("right"))

  if (br) {
    c.push(
      `vline to ${E(br.h + br.qW)}`,
      ...arc(E(br.qW), E(br.h), br.qW, "cw"),
      `hline to ${E(br.w - br.rf)}`,
      ...arc(E(br.w), E(br.h - br.rf), br.rf, "ccw"),
      `vline to ${E(br.qH)}`,
      ...arc(E(br.w + br.qH), "100%", br.qH, "cw"),
    )
  } else c.push("vline to 100%")

  c.push(...along("bottom"))

  if (bl) {
    c.push(
      `hline to ${S(bl.w + bl.qH)}`,
      ...arc(S(bl.w), E(bl.qH), bl.qH, "cw"),
      `vline to ${E(bl.h - bl.rf)}`,
      ...arc(S(bl.w - bl.rf), E(bl.h), bl.rf, "ccw"),
      `hline to ${S(bl.qW)}`,
      ...arc("0px", E(bl.h + bl.qW), bl.qW, "cw"),
    )
  } else c.push("hline to 0px")

  c.push(...along("left"))

  if (tl) {
    c.push(
      `vline to ${S(tl.h + tl.qW)}`,
      ...arc(S(tl.qW), S(tl.h), tl.qW, "cw"),
      `hline to ${S(tl.w - tl.rf)}`,
      ...arc(S(tl.w), S(tl.h - tl.rf), tl.rf, "ccw"),
      `vline to ${S(tl.qH)}`,
      ...arc(S(tl.w + tl.qH), "0px", tl.qH, "cw"),
    )
  } else c.push("vline to 0px")

  const startX = tl ? S(tl.w + tl.qH) : "0px"
  return `shape(from ${startX} 0px, ${c.join(", ")}, close)`
}

let shapeSupported: boolean | undefined
const supportsShape = () =>
  (shapeSupported ??=
    typeof CSS !== "undefined" && CSS.supports("clip-path", "shape(from 0px 0px, close)"))

// "12px", "12px 6px", "50%" -> px
function toPx(value: string, reference: number) {
  const first = value.trim().split(/\s+/)[0] ?? ""
  const n = parseFloat(first)
  if (!Number.isFinite(n)) return 0
  return first.endsWith("%") ? (n / 100) * reference : n
}

// Correction applied to a mask (px). It is done by translating the wrapper that <NotchedMask>
// renders around the mask, never the mask itself: the user's classes (transitions, margins,
// insets) can't interfere with it, and it can't feed back into the measurement
type Shift = { mover: HTMLElement; dx: number; dy: number }

function setShift(shift: Shift, dx: number, dy: number) {
  if (Math.abs(dx - shift.dx) < 0.01 && Math.abs(dy - shift.dy) < 0.01) return
  shift.dx = dx
  shift.dy = dy
  shift.mover.style.translate = dx || dy ? `${dx}px ${dy}px` : ""
}

// ======================================================================================
// Components
// ======================================================================================

type Registry = {
  add: (el: HTMLElement, mover: HTMLElement) => void
  remove: (el: HTMLElement) => void
}

const NotchedContext = createContext<Registry | null>(null)

// How far from an edge a mask can be and still count as touching it (px)
const EDGE_TOLERANCE = 1

const OBSERVED_ATTRIBUTES: MutationObserverInit = {
  attributes: true,
  attributeFilter: ["class", "style"],
}

export interface NotchedProps extends ComponentProps<"div"> {
  // Classes of the clipped layer: background, gradient, image... It is the only layer that
  // gets the notch, so put there whatever has to be cut (not shadows: see `drop-shadow`)
  surfaceClassName?: string
  surfaceStyle?: CSSProperties
  // Re-measure on every frame. Only needed when a mask is moved by JS-driven animations
  // (Motion, rAF...). CSS transitions, CSS animations and WAAPI are detected on their own
  live?: boolean
}

export function Notched({
  className,
  surfaceClassName,
  surfaceStyle,
  live = false,
  children,
  ...props
}: NotchedProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const masks = useRef(new Map<HTMLElement, Shift>())
  const observers = useRef<{ ro: ResizeObserver; mo: MutationObserver } | null>(null)
  const frame = useRef(0)
  const lastShape = useRef("")
  const warned = useRef(new WeakSet<HTMLElement>())
  const warnedBackground = useRef(false)
  const liveRef = useRef(live)
  liveRef.current = live

  // Reads the masks and writes the clip-path straight on the DOM: no React render per frame
  const measure = useCallback(() => {
    const host = hostRef.current
    const surface = surfaceRef.current
    if (!host || !surface) return

    const W = host.clientWidth
    const H = host.clientHeight
    if (!W || !H) return

    // Everything is measured in the local (untransformed) space of the box, so scaling or
    // translating <Notched> itself (hover:scale-105...) doesn't distort the notch
    const box = host.getBoundingClientRect()
    const sx = host.offsetWidth ? box.width / host.offsetWidth : 1
    const sy = host.offsetHeight ? box.height / host.offsetHeight : 1
    const hostStyle = getComputedStyle(host)

    // The box itself is never clipped: a background on it would show through the notch
    if (
      process.env.NODE_ENV !== "production" &&
      !warnedBackground.current &&
      masks.current.size > 0 &&
      (hostStyle.backgroundImage !== "none" ||
        !["transparent", "rgba(0, 0, 0, 0)"].includes(hostStyle.backgroundColor))
    ) {
      warnedBackground.current = true
      console.warn(
        "<Notched>: the background is on `className`, so it is not cut. Move it to `surfaceClassName`.",
      )
    }

    const notches: Notches = {}
    const bites: Bites = { top: [], right: [], bottom: [], left: [] }

    masks.current.forEach((shift, el) => {
      const r = el.getBoundingClientRect()
      const width = r.width / sx
      const height = r.height / sy
      if (!width || !height) return
      // Natural position: where the mask is without the correction we may have applied
      let left = (r.left - box.left) / sx - host.clientLeft - shift.dx
      let top = (r.top - box.top) / sy - host.clientTop - shift.dy
      const style = getComputedStyle(el)

      // Which edges of the box does the mask touch?
      const onTop = top <= EDGE_TOLERANCE
      const onLeft = left <= EDGE_TOLERANCE
      const onBottom = top + height >= H - EDGE_TOLERANCE
      const onRight = left + width >= W - EDGE_TOLERANCE
      const touching = [onTop, onRight, onBottom, onLeft].filter(Boolean).length

      // The cut-out reaches the corner it touches
      const w = clamp(onRight ? W - left : left + width, 0, W)
      const h = clamp(onBottom ? H - top : top + height, 0, H)

      if (touching === 2 && onTop !== onBottom && onLeft !== onRight) {
        // CORNER notch: one concave corner. Never moved
        setShift(shift, 0, 0)
        const corner = `${onBottom ? "b" : "t"}${onRight ? "r" : "l"}` as Corner
        const outer = toPx(hostStyle[HOST_RADIUS[corner]], W)
        const inner = toPx(style[INNER_RADIUS[corner]], width)
        const rf = Math.min(inner, w, h)
        notches[corner] = {
          w,
          h,
          rf,
          qW: clamp(Math.min(outer, w - rf), 0, W),
          qH: clamp(Math.min(outer, h - rf), 0, H),
        }
        return
      }

      if (touching === 1) {
        // SIDE notch: two concave corners
        const side: Side = onTop ? "top" : onRight ? "right" : onBottom ? "bottom" : "left"

        // Keep the notch away from the corners of the box: at least twice the convex radius
        // plus 10px, so the rounded corners and the notch's convex arcs never collide
        const outer = Math.max(
          ...SIDE_HOST_CORNERS[side].map((c) => toPx(hostStyle[HOST_RADIUS[c]], W)),
        )
        const min = 2 * outer + 10
        let dx = 0
        let dy = 0
        if (side === "top" || side === "bottom") {
          const lo = min
          const hi = W - min - width
          const x = hi < lo ? (W - width) / 2 : clamp(left, lo, hi) // too wide: centered
          dx = x - left
          left = x
        } else {
          const lo = min
          const hi = H - min - height
          const y = hi < lo ? (H - height) / 2 : clamp(top, lo, hi)
          dy = y - top
          top = y
        }
        setShift(shift, dx, dy)

        const [u0, u1, depth] =
          side === "top"
            ? [left, left + width, top + height]
            : side === "right"
              ? [top, top + height, W - left]
              : side === "bottom"
                ? [W - (left + width), W - left, H - top]
                : [H - (top + height), H - top, left + width]
        const d = clamp(depth, 0, side === "top" || side === "bottom" ? H : W)

        let rfA = Math.min(toPx(style[SIDE_INNER_RADIUS[side][0]], width), d)
        let rfB = Math.min(toPx(style[SIDE_INNER_RADIUS[side][1]], width), d)
        if (rfA + rfB > u1 - u0) {
          // the two fillets must fit in the width of the notch
          const k = (u1 - u0) / (rfA + rfB)
          rfA *= k
          rfB *= k
        }
        bites[side].push({
          u0,
          u1,
          d,
          rfA,
          rfB,
          qA: clamp(Math.min(outer, d - rfA), 0, Infinity),
          qB: clamp(Math.min(outer, d - rfB), 0, Infinity),
        })
        return
      }

      // floating hole, opposite sides, 3+ sides: not supported
      setShift(shift, 0, 0)
      if (process.env.NODE_ENV !== "production" && !warned.current.has(el)) {
        warned.current.add(el)
        console.warn(
          "<NotchedMask>: the mask must touch one edge (side notch) or two adjacent edges (corner notch) of <Notched>. Ignored.",
        )
      }
    })

    for (const side of SIDES) bites[side].sort((a, b) => a.u0 - b.u0)

    // A notched corner is cut by the shape: its own border-radius must not interfere
    for (const corner of CORNERS) {
      surface.style[HOST_RADIUS[corner]] = notches[corner] ? "0px" : ""
    }

    const hasNotch = Object.keys(notches).length > 0 || SIDES.some((side) => bites[side].length > 0)
    const shape = supportsShape() && hasNotch ? buildShape(notches, bites) : ""
    if (shape !== lastShape.current) {
      lastShape.current = shape
      surface.style.clipPath = shape
    }
  }, [])

  // One measure per frame for as long as something is animating inside the box
  const track = useCallback(() => {
    if (frame.current) return
    const tick = () => {
      measure()
      const busy =
        liveRef.current ||
        (hostRef.current?.getAnimations({ subtree: true }).some((a) => a.playState === "running") ??
          false)
      frame.current = busy ? requestAnimationFrame(tick) : 0
    }
    frame.current = requestAnimationFrame(tick)
  }, [measure])

  const registry = useMemo<Registry>(
    () => ({
      add: (el, mover) => {
        masks.current.set(el, { mover, dx: 0, dy: 0 })
        observers.current?.ro.observe(el)
        observers.current?.mo.observe(el, OBSERVED_ATTRIBUTES)
        measure()
      },
      remove: (el) => {
        const shift = masks.current.get(el)
        if (shift) shift.mover.style.translate = ""
        masks.current.delete(el)
        observers.current?.ro.unobserve(el)
        measure()
      },
    }),
    [measure],
  )

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return

    // Size changes (also JS-driven ones) and class/style changes (radius swaps...)
    const ro = new ResizeObserver(measure)
    const mo = new MutationObserver(measure)
    observers.current = { ro, mo }
    ro.observe(host)
    mo.observe(host, OBSERVED_ATTRIBUTES)
    // children's effects run before this one: masks may already be registered
    for (const el of masks.current.keys()) {
      ro.observe(el)
      mo.observe(el, OBSERVED_ATTRIBUTES)
    }

    // Position/transform/radius transitions don't trigger the observers: follow them per frame
    const start = () => track()
    const events = ["transitionrun", "animationstart"] as const
    const end = ["transitionend", "transitioncancel", "animationend"] as const
    events.forEach((e) => host.addEventListener(e, start, true))
    end.forEach((e) => host.addEventListener(e, measure, true))

    // A mask can move without changing size, and then no observer fires: the CSS for a new
    // class arriving after the class itself (HMR, lazy CSS), a breakpoint, a font swap.
    // Without these the notch stays where it was measured, e.g. stuck in a wrong corner
    const remeasure = () => {
      measure()
      requestAnimationFrame(measure)
    }
    const onHeadChange = () => {
      remeasure()
      window.setTimeout(measure, 150)
    }
    const headObserver = new MutationObserver(onHeadChange)
    headObserver.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["href", "media"],
    })
    window.addEventListener("resize", remeasure)
    document.addEventListener("load", remeasure, true) // <link rel="stylesheet"> finished
    document.fonts?.addEventListener("loadingdone", remeasure)

    measure()

    return () => {
      ro.disconnect()
      mo.disconnect()
      observers.current = null
      events.forEach((e) => host.removeEventListener(e, start, true))
      end.forEach((e) => host.removeEventListener(e, measure, true))
      headObserver.disconnect()
      window.removeEventListener("resize", remeasure)
      document.removeEventListener("load", remeasure, true)
      document.fonts?.removeEventListener("loadingdone", remeasure)
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [measure, track])

  useLayoutEffect(() => {
    if (live) track()
  }, [live, track])

  return (
    <NotchedContext.Provider value={registry}>
      {/* `relative`: the masks are positioned against it. `isolate`: keeps the surface (-z-10) inside */}
      <div ref={hostRef} className={cl("relative isolate", className)} {...props}>
        <div
          ref={surfaceRef}
          aria-hidden
          className={cl("absolute inset-0 -z-10 rounded-[inherit]", surfaceClassName)}
          style={surfaceStyle}
        />
        {children}
      </div>
    </NotchedContext.Provider>
  )
}

/**
 * Registers its child element as a notch of the closest <Notched>. The child is the actual
 * mask: position it with `absolute` in a corner, size it, round its inner corner, animate it.
 */
export function NotchedMask({ children }: { children: ReactNode }) {
  const registry = useContext(NotchedContext)
  const wrapper = useRef<HTMLDivElement>(null)
  const current = useRef<HTMLElement | null>(null)

  // No deps on purpose: the child element can be swapped between renders
  useLayoutEffect(() => {
    const first = wrapper.current?.firstElementChild
    const next = first instanceof HTMLElement ? first : null
    if (next === current.current) return
    if (current.current) registry?.remove(current.current)
    current.current = next
    if (next && wrapper.current) registry?.add(next, wrapper.current)
  })

  useLayoutEffect(
    () => () => {
      if (current.current) registry?.remove(current.current)
      current.current = null
    },
    [registry],
  )

  if (!registry && process.env.NODE_ENV !== "production") {
    console.warn("<NotchedMask> must be rendered inside <Notched>")
  }

  return (
    // Same box as <Notched> (the masks are positioned against it), so it can be translated to
    // keep a side notch away from the corners. It lets the pointer through, the mask doesn't
    <div ref={wrapper} className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">
      {children}
    </div>
  )
}
