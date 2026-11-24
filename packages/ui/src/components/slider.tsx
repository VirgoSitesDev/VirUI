"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, RefObject } from "react"
import { cn } from "../lib/utils"

/* ───────────────────────── Costanti di geometria (px) ───────────────────────── */

/* La cupola non scala mai con il contenitore: il viewBox è larghezza reale
 * in px, quindi 1 unità = 1px e la cupola è sempre larga 48.09px. */
const DOME_HALF_WIDTH = 24.04685
const DOME_DEPTH_Y = 9.54751 // y del fondo della cupola (plateau)
const LINE_Y = 1 // y della riga dritta
const PLATEAU_INSET = 14.5367 // distanza del plateau dai bordi della cupola
const PATH_INSET = 1 // la riga parte da x=1 per non tagliare il linecap
const SVG_HEIGHT = 11

/* Banda del glow attorno al centro della cupola. */
const GLOW_HALF_WIDTH = 19.2

/* Shuttle: da chiuso è una pill centrata sulla riga, da aperto un pallino
 * centrato sul fondo della cupola. */
const PILL_HEIGHT = 10
const DOT_HEIGHT = 4

/* Colori. */
const TRACK_COLOR = "#D8D2D0"
const OPEN_GLOW_COLOR = "#F20050"
const CLOSED_GLOW_COLOR = "#3C3C3C"

/* ───────────────────────────── Forma della cupola ─────────────────────────────
 * Ogni punto è [offset x, y]. Per la rampa sinistra l'offset è misurato dal bordo
 * sinistro verso destra, per la destra dal bordo destro verso sinistra.
 * Il path ha SEMPRE gli stessi comandi, cambiano solo le y: per questo il
 * browser può interpolare `d` e animare il morph tra cupola e riga dritta. */

type Point = readonly [dx: number, y: number]
type Segment = { cmd: "C" | "L"; points: readonly Point[] }

const LEFT_RAMP: readonly Segment[] = [
  {
    cmd: "C",
    points: [
      [2.4244, 1],
      [4.718, 2.09944],
      [6.2365, 3.98944],
    ],
  },
  { cmd: "L", points: [[8.3002, 6.55807]] },
  {
    cmd: "C",
    points: [
      [9.8186, 8.44807],
      [12.1123, 9.54751],
      [14.5367, 9.54751],
    ],
  },
]

const RIGHT_RAMP: readonly Segment[] = [
  {
    cmd: "C",
    points: [
      [12.1123, 9.54751],
      [9.8186, 8.50577],
      [8.3002, 6.70091],
    ],
  },
  { cmd: "L", points: [[6.2365, 3.8466]] },
  {
    cmd: "C",
    points: [
      [4.718, 2.04174],
      [2.4244, 1],
      [0, 1],
    ],
  },
]

/* ───────────────────────────────── Utility ───────────────────────────────── */

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const fmt = (n: number) => n.toFixed(3)

/* Arrotonda al multiplo di `step` più vicino. Solo per la tastiera: il drag è continuo. */
const snapToStep = (raw: number, min: number, step: number) =>
  min + Math.round((raw - min) / step) * step

/*
 * Costruisce il path della riga con la cupola centrata in `center`.
 * Se `open` è false tutte le y collassano su LINE_Y (riga dritta).
 * Se la cupola esce dai bordi (center vicino a 0 o a width) il path si estende
 * oltre il viewBox, che la taglia: così la riga arriva fino agli estremi.
 */
function buildPath(center: number, width: number, open: boolean) {
  const left = center - DOME_HALF_WIDTH
  const right = center + DOME_HALF_WIDTH

  const y = (value: number) => (open ? value : LINE_Y)
  const ramp = (segments: readonly Segment[], anchorX: number, direction: 1 | -1) =>
    segments
      .map(({ cmd, points }) => {
        const coords = points.map(([dx, py]) => `${fmt(anchorX + direction * dx)} ${fmt(y(py))}`)
        return cmd + coords.join(" ")
      })
      .join("")

  const startX = Math.min(PATH_INSET, left)
  const endX = Math.max(width, right)

  return [
    `M${fmt(startX)} ${LINE_Y}`,
    `L${fmt(left)} ${LINE_Y}`,
    ramp(LEFT_RAMP, left, 1),
    `H${fmt(right - PLATEAU_INSET)}`,
    ramp(RIGHT_RAMP, right, -1),
    `H${fmt(endX)}`,
  ].join("")
}

/* ──────────────────────────── Misura della larghezza ────────────────────────────
 * Se il componente fa mount mentre è nascosto (es. tab "Code" in Sandpack) la
 * larghezza è 0 e il viewBox diventerebbe "0 0 0 11", clippando tutto. Quindi
 * si riprova a ogni frame finché non c'è una larghezza > 0, poi si passa al
 * ResizeObserver. useLayoutEffect evita il flash di un viewBox rotto. */
function useMeasuredWidth(ref: RefObject<Element | null>) {
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    let raf = 0
    let observer: ResizeObserver | undefined

    const readWidth = (el: Element) => el.getBoundingClientRect().width || el.clientWidth

    const start = () => {
      const el = ref.current
      const initial = el ? readWidth(el) : 0
      if (!el || initial <= 0) {
        raf = requestAnimationFrame(start)
        return
      }
      setWidth(initial)
      observer = new ResizeObserver(() => {
        const next = readWidth(el)
        if (next > 0) setWidth(next)
      })
      observer.observe(el.parentElement ?? el)
    }

    start()
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [ref])

  return width
}

/* ───────────────────────────────── Slider ───────────────────────────────── */

export interface RangeProps {
  /* Se true forza lo stato aperto. Di default si apre solo durante il drag. */
  open?: boolean
  className?: string
  value: number
  setValue: (value: number) => void
  min?: number
  max?: number
  step?: number
}

export function Slider({
  open = false,
  className = "",
  value,
  setValue,
  min = 0,
  max = 100,
  step = 1,
}: RangeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragging, setDragging] = useState(false)
  const gradientId = useId()
  const width = useMeasuredWidth(svgRef)

  const isOpen = open || dragging

  /* Posizione del centro della cupola: valore normalizzato → px. Nessun clamp
   * oltre [0, width], così la cupola arriva fino ai bordi. */
  const domain = max - min
  const ratio = domain > 0 ? clamp((value - min) / domain, 0, 1) : 0
  const center = ratio * width

  /* ── Interazione ── */

  /* Il drag è continuo (float, niente snap): la cupola segue il puntatore a pixel. */
  const updateFromPointer = (clientX: number) => {
    const el = rootRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pointerRatio = clamp((clientX - rect.left) / (rect.width || 1), 0, 1)
    setValue(clamp(min + pointerRatio * domain, min, max))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keyToValue: Record<string, number> = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      Home: min,
      End: max,
    }
    const next = keyToValue[e.key]
    if (next === undefined) return
    e.preventDefault()
    setValue(clamp(snapToStep(next, min, step), min, max))
  }

  /* ── Stili ── */

  /* Durante il drag le transizioni sono disattivate, altrimenti ogni evento
   * riavvia il morph e si accumula lag. */
  const d = buildPath(center, width, isOpen)
  const pathStyle = {
    transition: dragging ? "none" : "d 300ms ease-in-out",
    d: `path("${d}")`,
  } as CSSProperties

  const openGlowId = `${gradientId}-open`
  const closedGlowId = `${gradientId}-closed`

  /* Lo shuttle cavalca la curva: stesso timing (300ms) del morph di `d`. */
  const shuttleTop = isOpen ? DOME_DEPTH_Y - DOT_HEIGHT / 2 : LINE_Y - PILL_HEIGHT / 2
  const followTransition = (props: string) =>
    dragging ? "" : `transition-[${props}] duration-300 ease-in-out`

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative block w-full touch-none select-none outline-none",
        dragging ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
      style={{ height: SVG_HEIGHT }}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(true)
        updateFromPointer(e.clientX)
      }}
      onPointerMove={(e) => {
        if (dragging || e.buttons > 0) updateFromPointer(e.clientX)
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height={SVG_HEIGHT}
        viewBox={`0 0 ${fmt(width)} ${SVG_HEIGHT}`}
        preserveAspectRatio="none"
        style={{ display: "block" }}
      >
        <defs>
          <GlowGradient id={openGlowId} center={center} color={OPEN_GLOW_COLOR} peakOpacity={1} />
          <GlowGradient
            id={closedGlowId}
            center={center}
            color={CLOSED_GLOW_COLOR}
            peakOpacity={0.5}
          />
        </defs>

        {/* Riga base (grigia) */}
        <path
          d={d}
          style={pathStyle}
          fill="none"
          stroke={TRACK_COLOR}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Glow: stesso path, stroke con gradiente centrato sulla cupola */}
        <path
          d={d}
          style={pathStyle}
          fill="none"
          stroke={`url(#${isOpen ? openGlowId : closedGlowId})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Shuttle (knob): sempre sopra l'SVG */}
      <div
        className={cn("pointer-events-none absolute", followTransition("left,top"))}
        style={{ top: shuttleTop, left: center, zIndex: 10, transform: "translateX(-50%)" }}
      >
        <RangeShuttle open={isOpen} />
      </div>

      {/* Etichetta con la percentuale, sopra la cupola */}
      <div
        className={cn("pointer-events-none absolute", followTransition("left"))}
        style={{ top: -14, left: center, zIndex: 9, transform: "translateX(-50%)" }}
      >
        <Percentage percentage={Math.round(clamp(value, 0, 100))} visible={isOpen} />
      </div>
    </div>
  )
}

/* ─────────────────────────────── Sotto-componenti ─────────────────────────────── */

/* Gradiente "a banda": trasparente ai lati, colore pieno (peakOpacity) al centro.
 * userSpaceOnUse → le coordinate sono pixel veri, quindi seguono il valore. */
function GlowGradient({
  id,
  center,
  color,
  peakOpacity,
}: {
  id: string
  center: number
  color: string
  peakOpacity: number
}) {
  return (
    <linearGradient
      id={id}
      x1={fmt(center - GLOW_HALF_WIDTH)}
      y1="1.5"
      x2={fmt(center + GLOW_HALF_WIDTH)}
      y2="1.5"
      gradientUnits="userSpaceOnUse"
    >
      <stop offset="0" stopColor={color} stopOpacity="0" />
      <stop offset="0.5" stopColor={color} stopOpacity={peakOpacity} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </linearGradient>
  )
}

/* Aperto: pallino piccolo (la cupola rosa già marca la posizione), la taglia
 * NON anima così si rimpicciolisce subito. Chiuso: pill grande come maniglia
 * sulla riga piatta, che ricresce con transizione. */
function RangeShuttle({ open }: { open: boolean }) {
  return (
    <div
      className={cn(
        "bg-virgo",
        open
          ? "w-[4px] h-[4px] rounded-[4px]"
          : "w-[14px] h-[10px] rounded-[4px] inset-ring-1 inset-ring-virgo-gray/[10%] transition-all ease-in-out duration-300",
      )}
    />
  )
}

function Percentage({ percentage, visible }: { percentage: number; visible: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col w-fit h-fit items-center justify-center px-[4px] py-[2px] rounded-[6px] bg-virgo-gray-240",
        "transition-all duration-300 ease-in-out",
        visible ? "scale-100 opacity-100" : "invisible scale-50 opacity-0",
      )}
    >
      <span className="font-ibm-plex-sans font-medium text-[10px] text-virgo">{percentage}%</span>
    </div>
  )
}
