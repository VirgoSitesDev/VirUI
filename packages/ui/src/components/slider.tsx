"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { cn } from "../lib/utils"

/*
 * Mezza larghezza della cupola, in PIXEL. La cupola non deve mai scalare con
 * la larghezza del contenitore: per questo il viewBox dell'SVG viene impostato
 * pari alla larghezza reale del componente (vedi ResizeObserver sotto), così
 * 1 unità del viewBox = 1 pixel e l'arco occupa sempre 48.09px.
 */
const BUMP_HALF = 24.04685

/* Mezza larghezza della banda del "glow" (in px, come nell'originale: ~38px). */
const BAND_HALF = 19.2

/* Geometria dello shuttle (in px). Il pallino deve seguire la LINEA mentre
 * viene creata la cupola: da chiuso il suo centro sta sulla riga (y=1), da
 * aperto scende sul fondo della cupola (y=9.54751, il plateau del path).
 * Con top e altezza animati alla stessa velocità (300ms ease-in-out del path
 * `d`) il centro del pallino traccia esattamente l'apice della cupola. */
const LINE_Y = 1
const DOME_APEX_Y = 9.54751
const PILL_H = 10
const DOT_H = 4

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const clampValue = (value: number) => clamp(value, 0, 100)

/* Numero "scalato" al multiplo di step più vicino dentro [min, max].
 * Usato SOLO per la tastiera: il drag è continuo (float), non scatta. */
const roundStep = (raw: number, min: number, step: number) =>
  min + Math.round((raw - min) / step) * step

export interface RangeProps {
  /* Override esterno: se true forza lo stato aperto (cupola rosa + pallino).
   * Di DEFAULT lo stato aperto è guidato dal drag: base = chiuso, si apre
   * quando si trascina, torna chiuso al rilascio. */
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
  const [width, setWidth] = useState(0)
  const [dragging, setDragging] = useState(false)
  const gradientId = useId()

  /*
   * Stato "aperto" effettivo: chiuso di base, si apre appena si inizia a
   * trascinare e si richiude quando si rilascia (l'override `open` vince
   * sempre, per chi vuole forzare l'evidenza).
   */
  const isOpen = open || dragging

  /*
   * Misura la larghezza reale dell'SVG e la usa come larghezza del viewBox:
   * così 1 unità del viewBox = 1 pixel, la riga si allarga col parent e la
   * cupola resta SEMPRE 48.09px.
   *
   * Approccio anti-bug: il componente può fare mount mentre la preview è
   * nascosta (es. tab "Code" attiva in Sandpack): in quel caso
   * getBoundingClientRect() ritorna 0, il viewBox diventa "0 0 0 11" e
   * TUTTO il contenuto dell'SVG viene clippato (resterebbe visibile solo lo
   * shuttle, che vive fuori dall'SVG). Il ResizeObserver da solo non basta:
   * se la dimensione resta 0 non riscatta mai. Quindi qui `measure()` viene
   * rieseguito a ogni frame con requestAnimationFrame finché non trova una
   * larghezza > 0 (appena il componente diventa visibile si riprende da solo).
   * useLayoutEffect garantisce inoltre che la correzione avvenga PRIMA del
   * paint, senza flash di un viewBox rotto.
   */
  useLayoutEffect(() => {
    let raf = 0
    let ro: ResizeObserver | undefined
    const run = () => {
      const el = svgRef.current
      if (!el) {
        raf = requestAnimationFrame(run)
        return
      }
      const w = el.getBoundingClientRect().width || el.clientWidth
      if (w > 0) {
        setWidth(w)
        if (!ro) {
          ro = new ResizeObserver(() => {
            const nw = el.getBoundingClientRect().width || el.clientWidth
            if (nw > 0) setWidth(nw)
          })
          ro.observe(el.parentElement || el)
        }
      } else {
        raf = requestAnimationFrame(run)
      }
    }
    run()
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [])

  /*
   * Posizione (in px) del CENTRO della cupola lungo la riga, derivata dal
   * value normalizzato su [min, max] (0 = inizio, 1 = fine riga). Clamp per
   * tenere la cupola dentro il viewBox anche ai bordi.
   */
  const domain = max - min
  const value01 = domain > 0 ? clamp((value - min) / domain, 0, 1) : 0
  const center = clamp(
    value01 * width,
    BUMP_HALF + 1,
    Math.max(BUMP_HALF + 1, width - BUMP_HALF - 1),
  )

  /*
   * Interazione: lo shuttle è VERAMENTE trascinabile. Il drag mappa la x del
   * puntatore (relativa alla striscia) su [min, max] in modo CONTINUO: nessun
   * snap a step, il valore resta un float e la notch (e tutti i componenti
   * sopra di lei) seguono il mouse a pixel. Il display della percentuale
   * arrotonda a intero soltanto in fase di rendering. Con pointer capture il
   * movimento continua anche fuori dal componente.
   */
  const commitClientX = (clientX: number) => {
    const el = rootRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const ratio = clamp((clientX - rect.left) / (rect.width || 1), 0, 1)
    const raw = min + ratio * domain
    setValue(clamp(raw, min, max))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step
    else if (e.key === "Home") next = min
    else if (e.key === "End") next = max
    if (next === null) return
    e.preventDefault()
    setValue(clamp(roundStep(next, min, step), min, max))
  }

  /* A(n) = coordinata x = centro cupola + offset. */
  const A = (n: number) => (center + n).toFixed(3)

  /*
   * Y(y) = coordinata y. Se aperto viene usata la y reale (forma a cupola),
   * se chiuso tutte le y collassano su 1 (riga dritta). La sequenza di
   * comandi del path resta IDENTICA nei due stati, quindi il browser può
   * interpolare la proprietà `d` e animare la morph tra le due forme.
   */
  const Y = (y: number) => (isOpen ? y.toFixed(3) : "1")

  /*
   * Anatomia del path (tutte le coordinate in px):
   *   M 1 1              -> partenza a sinistra, sulla riga (y=1)
   *   L {centro-24.05} 1 -> tratto dritto di sinistra fino alla cupola
   *   C ... L ...        -> rampa sinistra della cupola (scende)
   *   H {centro+13.49}   -> plateau piatto in fondo alla cupola
   *   C ... L ...        -> rampa destra della cupola (risale)
   *   ... C ... 1        -> ritorno sulla riga: estremità destra cupola
   *   H {larghezza}      -> tratto dritto di destra fino al bordo
   */
  const d = `M1 1L${A(-BUMP_HALF)} 1C${A(-BUMP_HALF + 2.4244)} 1 ${A(-BUMP_HALF + 4.718)} ${Y(2.09944)} ${A(-BUMP_HALF + 6.2365)} ${Y(3.98944)}L${A(-BUMP_HALF + 8.3002)} ${Y(6.55807)}C${A(-BUMP_HALF + 9.8186)} ${Y(8.44807)} ${A(-BUMP_HALF + 12.1123)} ${Y(9.54751)} ${A(-BUMP_HALF + 14.5367)} ${Y(9.54751)}H${A(BUMP_HALF - 14.5367)}C${A(BUMP_HALF - 12.1123)} ${Y(9.54751)} ${A(BUMP_HALF - 9.8186)} ${Y(8.50577)} ${A(BUMP_HALF - 8.3002)} ${Y(6.70091)}L${A(BUMP_HALF - 6.2365)} ${Y(3.8466)}C${A(BUMP_HALF - 4.718)} ${Y(2.04174)} ${A(BUMP_HALF - 2.4244)} 1 ${A(BUMP_HALF)} 1H${width.toFixed(3)}`

  /*
   * Il path viene animato sulla proprietà CSS `d` (path("...") inline):
   * espresso così, Chrome lo interpola tra le due forme (aperto/chiuso).
   * `d` interno al path e la transizione convivono: vince la proprietà CSS.
   * DURANTE IL DRAG le transizioni vengono disattivate: altrimenti ogni
   * evento (anche solo qualche px) riavvia la morph da capo e si accumula
   * lag. Con `transition: none` il tracciato segue il mouse "a pixel".
   */
  const pathStyle = {
    transition: dragging ? "none" : "d 300ms ease-in-out",
    d: `path("${d}")`,
  } as CSSProperties

  /*
   * Striscio disegnato come SECONDO path sopra quello base (#D8D2D0). E' una
   * banda di ~38px centrata sulla cupola (gradiente userSpaceOnUse: le
   * coordinate dei suoi estremi sono pixel veri, così seguono il valore):
   *   - aperto  : picco rosa (#F20050) pieno al centro -> cupola tinta di rosa
   *   - chiuso  : picco grigio (#3C3C3C) al 50%.
   * Ai lati della banda il gradiente è trasparente -> lascia vedere la riga
   * grigia base.
   */
  const bandX1 = (center - BAND_HALF).toFixed(3)
  const bandX2 = (center + BAND_HALF).toFixed(3)
  const openGradientId = `${gradientId}-open`
  const closedGradientId = `${gradientId}-closed`

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative block w-full touch-none select-none outline-none",
        dragging ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
      style={{ height: 11 }}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(true)
        commitClientX(e.clientX)
      }}
      onPointerMove={(e) => {
        if (dragging || e.buttons > 0) commitClientX(e.clientX)
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height={11}
        viewBox={`0 0 ${width.toFixed(3)} 11`}
        preserveAspectRatio="none"
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient
            id={openGradientId}
            x1={bandX1}
            y1="1.5"
            x2={bandX2}
            y2="1.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#F20050" stopOpacity="0" />
            <stop offset="0.5" stopColor="#F20050" />
            <stop offset="1" stopColor="#F20050" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={closedGradientId}
            x1={bandX1}
            y1="1.5"
            x2={bandX2}
            y2="1.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#3C3C3C" stopOpacity="0" />
            <stop offset="0.5" stopColor="#3C3C3C" stopOpacity="0.5" />
            <stop offset="1" stopColor="#3C3C3C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Righe base (grigio) e overlay (glow): stesso path, stroke diversi */}
        <path
          d={d}
          style={pathStyle}
          fill="none"
          stroke="#D8D2D0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={d}
          style={pathStyle}
          fill="none"
          stroke={isOpen ? `url(#${openGradientId})` : `url(#${closedGradientId})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/*
       * Shuttle: knob che sta centrato su `center` (stessa coordinata del
       * centro della cupola) e segue la notch al variare del valore. Sta
       * SEMPRE SOPRA l'SVG in ordine di z (`zIndex` esplicito, ma anche qui la
       * "sopra" è nel senso di z, non di y).
       * In verticale cavalca la curva: da CHIUSO è centrato sulla riga
       * (y=LINE_Y), da APERTO scende sul fondo della cupola (y=DOME_APEX_Y).
       * top e dimensione animano con lo stesso timing del morph `d` (300ms
       * ease-in-out), così il poker ball è sempre sull'apice mentre la cupola
       * viene creata.
       */}
      <div
        className={cn(
          "pointer-events-none absolute",
          dragging ? "" : "transition-[left,top] duration-300 ease-in-out",
        )}
        style={{
          top: isOpen ? DOME_APEX_Y - DOT_H / 2 : LINE_Y - PILL_H / 2,
          left: center,
          zIndex: 10,
          transform: "translateX(-50%)",
        }}
      >
        <RangeShuttle open={isOpen} />
      </div>

      {/*
       * Percentage: etichetta col valore POSIZIONATA NELLO SPAZIO della notch,
       * non sotto: il suo centro verticale sta al centro della striscia (la
       * cupola occupa quasi tutta l'altezza del viewBox 0..11), quindi top
       * negativo (~ h/2 - 5.5 ~ -4) per ricentrarla lì dentro. Centrato sul
       * centro e segue la notch con lo stesso easing. Posizione "un po' a
       * caso": la user guiderà gli aggiustamenti.
       */}
      <div
        className={cn(
          "pointer-events-none absolute",
          dragging ? "" : "transition-[left] duration-300 ease-in-out",
        )}
        style={{ top: -14, left: center, zIndex: 9, transform: "translateX(-50%)" }}
      >
        <Percentage percentage={Math.round(clampValue(value))} visible={isOpen} />
      </div>
    </div>
  )
}

function RangeShuttle({ open }: { open: boolean }) {
  /*
   * Stati INVERTITI rispetto a come li avevo messi: con evidenza attiva
   * (open) basta un pallino piccolo, la cupola rosa marca già la posizione.
   * Quando l'evidenza è spenta (chiuso) il peek più grande (pill) fa da
   * maniglia visibile sulla riga piatta.
   */
  const openClass = "w-[4px] h-[4px] rounded-[4px] bg-virgo"
  const closedClass =
    "w-[14px] h-[10px] rounded-[4px] bg-virgo inset-ring-1 inset-ring-virgo-gray/[10%]"
  return (
    <div
      className={cn(
        /*
         * La taglia NON deve animare in apertura: quando la cupola spunta,
         * il knob deve rimpicciolirsi SUBITO e seguirne l'apice nel ride.
         * Solo in chiusura (classe di transizione presente da CHIUSO) la
         * pill ricresce morbida mentre scende verso la riga.
         */
        open ? "" : "transition-all ease-in-out duration-300",
        open ? openClass : closedClass,
      )}
    ></div>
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
