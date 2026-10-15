"use client"

import React, {
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  isValidElement,
  cloneElement,
} from "react"
import { Arrow } from "@virgositesdev/icons/icon"
import { IconDirection } from "../lib/types"

export interface CarouselProps {
  slides: Array<{
    image: React.ReactNode
    title?: string
    description?: string
    content?: React.ReactNode
    href?: string
    onClick?: () => void
  }>
  index?: number
  setIndex?: (index: number) => void
  autoScroll?: boolean
  scrollMs?: number
  noOverlay?: boolean
}

/** Gap fisso tra le celle della track, in px. */
const GAP = 10

/** Durata del volo (traslazione + allargamento), in ms. */
const FLY_MS = 500

export function Carousel({ slides, index, setIndex, autoScroll, scrollMs = 4000, noOverlay = false }: CarouselProps) {
  const n = slides.length
  const controlled = index !== undefined
  /** Riporta qualsiasi intero (fuori scala o negativo) in [0, n). */
  const norm = (v: number): number => ((v % n) + n) % n

  /**
   * Posizione lineare sulla striscia cloni (vedi sotto). A riposo sta in
   * [0, n); durante il volo può toccare -1 (passo indietro dallo 0) o n
   * (passo avanti dall'ultima, il "copy-stop" pixel-identico a 0).
   */
  const [pos, setPos] = useState(() => (n === 0 || !controlled ? 0 : norm(index ?? 0)))
  /** Vero solo sul commit di un salto wild: spegne la transizione. */
  const [snap, setSnap] = useState(false)
  /**
   * In controllato `requestGo` registra qui il target assoluto prima
   * dell'eco del parent, così il sync ritrova la direzione giusta (avanti di
   * d, non il giro lungo dall'altra parte).
   */
  const intentRef = useRef<number | null>(null)

  /**
   * Le celle sono larghe in px, non in %: la track è più larga della viewport
   * (contiene tutte le slide) e le % si riferirebbero a lei. Misuro la
   * viewport e derivo tutto da lì.
   */
  const vpRef = useRef<HTMLDivElement>(null)
  const [vw, setVw] = useState(0)
  useLayoutEffect(() => {
    const vp = vpRef.current
    if (!vp) return
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (!box) return
      setVw(box.width)
    })
    observer.observe(vp)
    return () => observer.disconnect()
  }, [])

  /**
   * I transitori -1 e n sono pixel-identici a n-1 e 0 (stesse slide, stesse
   * larghezze): piegarli sulla base è invisibile, quindi ogni passo parte
   * sempre da una base in [0, n) e `pos` non esce mai da [-1, n].
   */
  const fold = (p: number): number => (p === -1 || p === n ? norm(p) : p)

  /**
   * Chiede di andare alla posizione lineare `target` (finestra
   * [target, target+3]): in non controllato la imposta e basta, in
   * controllato registra l'intento e manda al parent solo la slide
   * normalizzata (n -> 0).
   */
  const requestGo = (target: number) => {
    if (n <= 1) return
    if (!controlled) {
      setPos(target)
      return
    }
    intentRef.current = target
    setIndex?.(norm(target))
  }

  /** Allinea `pos` all'`index` del parent: passi ±1 animati, salti wild in snap. */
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
  }, [index, n, pos, controlled])

  /**
   * A volo finito (FLY_MS senza altri cambi) i transitori -1/n tornano alla
   * base identica in snap (senza transizione): le due celle gemelle
   * mostrano la stessa slide, quindi animare lo scambio le farebbe vedere
   * doppie per un attimo. `pos` resta limitato e la striscia copre sempre
   * tutto.
   */
  useEffect(() => {
    if (n <= 1 || pos === norm(pos)) return
    const t = setTimeout(() => {
      setSnap(true)
      setPos(norm(pos))
    }, FLY_MS)
    return () => clearTimeout(t)
  }, [pos, n])

  useEffect(() => {
    if (!autoScroll || n <= 1) return
    const t = setTimeout(() => requestGo(fold(pos) + 1), scrollMs)
    return () => clearTimeout(t)
  })

  /** Pulizia passiva dello snap: vale un solo commit. */
  useLayoutEffect(() => {
    if (snap) setSnap(false)
  })

  if (n === 0) return null

  /**
   * Fisica del volo (tutto in px, 500ms con lo stesso easing su larghezze e
   * margini):
   * - la striscia monta le slide ripetute (cloni) in ordine fisso e non si
   *   rimonta mai: solo le slide distinte della finestra hanno larghezza
   *   (n = 1: tutta la viewport; n = 2: 4u + u; n = 3: 3u + u + u;
   *   n ≥ 4: 3u + u + u/2 + u/2), le altre — cloni compresi — stanno a 0
   *   e servono solo come appoggio invisibile durante il volo;
   * - quella che esce collassa a 0 in place e trascina la nuova verso
   *   sinistra; quella che entra cresce da 0 solo verso destra — anche al
   *   giro (pacman), grazie al clone oltre l'ultima e prima della prima;
   * - le celle a 0 occuperebbero comunque i gap del flexbox: margini negativi
   *   pari a mezzo gap per lato li cancellano, così il totale resta sempre
   *   esattamente la viewport;
   * - le transizioni partono dallo stesso commit con lo stesso easing, quindi
   *   larghezze e margini si compensano frame per frame senza salti;
   * - le larghezze sono pura funzione di `pos` (niente timer): click rapidi
   *   o autoscroll ri-mirano il volo senza scatti.
   *
   * Contenimento dell'overflow (senza questo, restringere la finestra o
   * aprire la sidebar mandava la pagina in overflow permanente: il
   * `min-width: auto` del contenitore varrebbe quanto la somma delle celle
   * e rifiuterebbe di restringersi, il ResizeObserver non scatterebbe più
   * e `vw` resterebbe inchiodato al valore vecchio):
   * - il contenitore ha `min-w-0`, così segue sempre il genitore e `vw`
   *   si aggiorna;
   * - le celle hanno `flex-shrink: 1` con base la propria larghezza: un
   *   restringimento improvviso viene assorbito in proporzione (le frazioni
   *   restano esatte) mentre `vw` insegue, invece di sbordare;
   * - `overflow-hidden` sul contenitore taglia solo scarti sub-pixel e i
   *   ±5px dei margini negativi delle celle di bordo: a riposo non c'è
   *   mai niente da tagliare.
   */
  const ready = vw > 0
  /**
   * Finestra in base a n: a riposo si vedono solo le slide distinte (mai
   * duplicati), i cloni stanno a 0 e servono solo come appoggio invisibile
   * durante il volo:
   * - n = 2: 3u + 2u = 5u, più 1 gap = viewport (la prima è sempre 3/5);
   * - n = 3: 3u + u + u = 5u, più 2 gap = viewport;
   * - n ≥ 4: 3u + u + u/2 + u/2 = 5u, più 3 gap = viewport.
   * Con 1 slide sola, tutta la viewport.
   */
  const gaps = n <= 1 ? 0 : Math.min(n, 4) - 1
  /** Clampato a 0: in un contenitore strettissimo le larghezze negative
   * verrebbero chiuse a 0 dal browser ma i margini resterebbero a 0
   * (non cancellati), e i gap pieni sborderebbero. */
  const unit = ready && n >= 2 ? Math.max(0, (vw - gaps * GAP) / 5) : 0

  /**
   * Striscia cloni: le slide ripetute quanto basta a coprire ogni finestra
   * [pos, pos+3] con pos in [-1, n], così l'offset è una semplice
   * sottrazione (niente moduli) e l'ordine nel DOM è sempre quello visuale:
   * - p = -1 serve al passo indietro dallo 0;
   * - p = n..n+3 al passo avanti dall'ultima (n è il copy-stop identico a 0);
   * - i click oltre n si piegano di n (layout identico, volo continuo).
   */
  const firstP = n <= 1 ? 0 : -1
  const lastP = n <= 1 ? 0 : n + 3
  const cells: number[] = []
  for (let p = firstP; p <= lastP; p++) cells.push(p)

  /** Offset della cella rispetto alla corrente; solo 0..3 è in finestra. */
  const offsetOf = (p: number): number => p - pos

  /** Offset 0 = corrente, 1..n-1 = vicine visibili, il resto sta a 0. */
  const widthFor = (p: number): number => {
    if (n <= 1) return vw
    const offset = offsetOf(p)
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

  /** Celle fuori finestra: larghezza 0 + margini negativi = ingombro nullo. */
  const marginFor = (p: number): number => (widthFor(p) === 0 ? -GAP / 2 : 0)

  const cellTransition = `width ${FLY_MS}ms ${EASE}, margin-left ${FLY_MS}ms ${EASE}, margin-right ${FLY_MS}ms ${EASE}`

  return (
    <div
      ref={vpRef}
      className="flex h-[540px] w-full min-w-0 flex-row overflow-hidden bg-white rounded-[24px] p-[10px]"
      style={{ gap: GAP }}
    >
      {ready &&
        cells.map((p) => {
          const slide = slides[((p % n) + n) % n]
          const offset = offsetOf(p)
          const isFirst = offset === 0
          /** 1..n-1 = quelle vicine, cliccabili; fuori = invisibili. */
          const near = offset >= 1 && offset <= Math.min(3, n - 1)
          const m = marginFor(p)
          const w = widthFor(p)
          /**
           * Titolo mini sulle vicine larghe almeno 1/5 (le u/2 da 1/10
           * restano senza testo: troppo strette anche per una riga troncata).
           */
          const showMiniTitle = near && unit > 0 && w >= unit
          return (
            <div
              key={p}
              className="h-full min-w-0 overflow-hidden"
              aria-hidden={!isFirst && !near}
              style={{
                /**
                 * Crescita 0, restringimento proporzionale alla base (che è
                 * la larghezza stessa): se il contenitore si stringe prima
                 * che `vw` si aggiorni, le celle scalano tutte dello stesso
                 * fattore e le frazioni restano esatte invece di sbordare
                 * (vedi "Contenimento dell'overflow" sopra).
                 */
                flex: "0 1 auto",
                width: w,
                marginLeft: m,
                marginRight: m,
                pointerEvents: isFirst || near ? "auto" : "none",
                transition: snap ? "none" : cellTransition,
              }}
            >
              {/**
               * Tutte le celle montano lo stesso componente con la stessa
               * struttura e non si rimontano mai (l'ordine nel DOM non
               * cambia, le chiavi `p` sono stabili): solo la corrente ha la
               * tacca (`notch`), le altre la hanno a 0. Il testo invece si
               * vede anche sulle vicine larghe almeno 1/5 (titolo mini
               * troncato a una riga, descrizione solo sulla corrente); se
               * la slide ha `content` si monta quello al posto del blocco
               * titolo/descrizione. L'`overflow-hidden` è sulla
               * singola cella e serve a ritagliare il suo contenuto mentre
               * collassa; quello sul contenitore copre solo scarti
               * sub-pixel e i margini negativi delle celle di bordo.
               *
               * Solo la corrente tiene `href`/`onClick` della slide:
               * cliccare una delle vicine la porta al posto della prima
               * (`requestGo`) invece di navigare. La corrente senza link non
               * fa nulla, così non si apre una scheda vuota su `href="#"`.
               */}
              <CarouselButton
                className="h-full w-full"
                image={slide.image}
                href={isFirst ? slide.href : undefined}
                onClick={
                  isFirst
                    ? (slide.onClick ?? (slide.href === undefined ? () => {} : undefined))
                    : near
                      ? () => {
                          const t = fold(pos) + offset
                          requestGo(t > n ? t - n : t)
                        }
                      : undefined
                }
                notch={isFirst ? undefined : 0}
                notchHover={isFirst ? undefined : 0}
                noOverlay={noOverlay}
              >
                {slide.content ?? (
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
                      * Sempre montata quando definita (mai smontata): l'entrata
                      * è fade + risalita di 8px con 200ms di ritardo (entra
                      * dopo che la slide si è allargata), l'uscita è immediata.
                      * `maxHeight` invece di `hidden` così l'uscita si anima
                      * anche lei; il `marginTop` animato sostituisce il gap del
                      * contenitore, così da chiusa occupa zero spazio e il
                      * titolo mini resta dov'è.
                      */}
                    {slide.description !== undefined && (
                      <span
                        className="overflow-hidden text-[20px] font-ibm-plex-sans font-regular text-virgo-gray-140 transition-all duration-500"
                        style={{
                          maxHeight: isFirst ? 120 : 0,
                          opacity: isFirst ? 1 : 0,
                          transform: isFirst ? "translateY(0)" : "translateY(8px)",
                          marginTop: isFirst ? 4 : 0,
                          transitionDelay: isFirst ? "200ms" : "0ms",
                        }}
                      >
                        {slide.description}
                      </span>
                    )}
                  </div>
                )}
              </CarouselButton>
            </div>
          )
        })}
    </div>
  )
}

type CarouselButtonProps = {
  image?: string | React.ReactElement | React.ReactNode
  /** @deprecated use `image` instead */
  src?: string
  notch?: number
  notchHover?: number
  radius?: number
  className?: string
  animationMs?: number
  onClick?: () => void
  href?: string
  blank?: boolean
  /** quando `true` non disegna l'overlay nero 20% sopra l'immagine. Default `false`. */
  noOverlay?: boolean
  hoverBorderWidth?: number
  hoverBorderColor?: string
  children?: ReactNode
  fitChildren?: boolean
}

/** Direzione della freccia per l'unico angolo possibile (tr → bl). */
const FIXED_DIRECTION = IconDirection.bl

/** Curva di easing condivisa da tacca e bottone, così restano sincronizzati. */
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)"

/**
 * Ancoraggio del bottone interno all'angolo in alto a destra.
 * Il bottone resta inchiodato all'angolo (`top/right: 0`) e lo scostamento
 * passa da `transform: translate`, non dalle proprietà di posizionamento:
 * così l'animazione gira sul compositor e non provoca layout ad ogni frame.
 */
function anchorStyle(offset: number): CSSProperties {
  return { top: 0, right: 0, transform: `translate(${-offset}px, ${offset}px)` }
}

/**
 * Sagoma del `border` (viewBox 926x520, raggio 20, tacca 50 in alto a destra),
 * ricostruita in coordinate assolute così segue qualsiasi dimensione del
 * contenitore. La tacca è inchiodata in `tr`: non c'è nessuna prop per
 * spostarla.
 *
 * Percorso orario a partire dal bordo superiore, subito dopo l'angolo tl.
 * L'angolo tr è tagliato (tre archi: convesso in entrata, concavo sul vertice
 * interno, convesso in uscita), gli altri tre sono pieni (un solo arco
 * convesso). Tutti gli archi sono `A r r` circolari: il raggio è identico
 * ovunque e la tacca resta un quadrato esatto a qualsiasi dimensione del
 * contenitore. Sweep-flag 1 sugli angoli convessi (il verso orario del giro
 * esterno), 0 sul solo arco concavo, che curva verso l'interno della forma.
 */
function fixedNotchedPath(w: number, h: number, r: number, n: number) {
  const d: string[] = []

  /* Tacca a 0 = angolo pieno: rettangolo arrotondato senza tagli. */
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

  /* bordo superiore → angolo tr (tagliato) */
  d.push(`H ${w - (n + r)}`)
  d.push(`A ${r} ${r} 0 0 1 ${w - n} ${r}`)
  d.push(`V ${n - r}`)
  d.push(`A ${r} ${r} 0 0 0 ${w - n + r} ${n}`)
  d.push(`H ${w - r}`)
  d.push(`A ${r} ${r} 0 0 1 ${w} ${n + r}`)

  /* bordo destro → angolo br (pieno) */
  d.push(`V ${h - r}`)
  d.push(`A ${r} ${r} 0 0 1 ${w - r} ${h}`)

  /* bordo inferiore → angolo bl (pieno) */
  d.push(`H ${r}`)
  d.push(`A ${r} ${r} 0 0 1 0 ${h - r}`)

  /* bordo sinistro → angolo tl (pieno) */
  d.push(`V ${r}`)
  d.push(`A ${r} ${r} 0 0 1 ${r} 0`)

  d.push("Z")
  return d.join(" ")
}

/**
 * Clamp difensivo per l'unica tacca: se non ci sta sul bordo superiore o su
 * quello destro viene ridotta invece di generare archi sovrapposti e
 * coordinate negative. Sotto `2 * r` non ha più tratti dritti (l'arco in
 * entrata e quello in uscita si mangerebbero a vicenda), quindi collassa a
 * angolo pieno.
 */
function clampNotch(w: number, h: number, r: number, raw: number): number {
  const clamped = Math.min(raw, Math.max(0, w - 2 * r), Math.max(0, h - 2 * r))
  return clamped < 2 * r ? 0 : clamped
}

/**
 * Bottone con la stessa meccanica di `NotchedButton` (maschera SVG generata a
 * runtime, tacca che cresce in hover, bordo interno, freccia ancorata
 * all'angolo, children sopra l'immagine) ma con la sagoma del `border` di
 * questo file e la tacca fissa in alto a destra.
 *
 * @param image string | ReactElement | ReactNode - the background image (url o tag `<img>`/`<svg>`).
 * @param notch number? - the notch size. Default `50` (come il `border` originale). `0` = angolo pieno, senza tacca né freccia.
 * @param notchHover number? - the size of the notch when hovered. Default `100.38`.
 * @param radius number? - the radius of the corners. Default `20` (come il `border` originale).
 * @param className string? - classNames added to the external div. Default `none`.
 * @param animationMs number? - the notch resizing animation duration in ms. Default `400`.
 * @param href string? - the href for the click. Default `#`.
 * @param blank boolean? - when `true` the click opens `href` in a new tab (`noopener,noreferrer`); when `false` it navigates the current one. Default `true`.
 * @param noOverlay boolean? - when `true` skips the 20% black overlay above the image. Default `false`.
 * @param hoverBorderWidth number? - the width of the border drawn on hover, in px. Default `2`.
 * @param hoverBorderColor string? - the color of that border. Default `#f20050`.
 * @param children ReactNode? - content laid out on top of the image, inset from the right by the notch when `fitChildren` is `true`.
 * @param fitChildren boolean? - when `true` the children area is inset by the current notch width on the right (and follows it while it animates); when `false` it spans the whole container. Default `false`.
 *
 * @example <CarouselButton href="/progetti/12">…</CarouselButton>
 * @returns `React.ReactNode`
 */
export function CarouselButton({
  image = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5kLRIRd94ZlUnrggAMYffdYwx-r9u1oXZ7MmXkk3z5gcvIK_yvozpnJo&s=10",
  src,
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
  /**
   * @deprecated @todo rimuovere quando viene deprecata `src`
   */
  if (src != undefined) {
    image = src
    console.warn(
      "CarouselButton's `src` tag is deprecated, and will be removed in future upgrade. Please switch to `image` as soon as possible.",
    )
  }

  if (typeof image != "string" && !isValidElement<React.HTMLAttributes<HTMLElement>>(image)) {
    throw new Error("The `image` tag accepts either an url or an `<img>` or `<svg>` tag")
  }

  if (href != "#" && onClick != undefined) {
    throw new Error("You must choose either `onClick` or `href`")
  }

  const maskId = useId()
  const hostRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  /**
   * L'hover deve stare in stato React e non in CSS: il path della maschera è
   * generato in JS, quindi `:hover` da solo non potrebbe ridisegnarlo.
   * `pointerenter`/`pointerleave` non fanno bubbling dai figli, quindi il
   * bottone `External` sopra l'immagine non genera falsi leave.
   */
  const [hovered, setHovered] = useState(false)

  /**
   * `d` cambia sia per l'hover sia per il resize, ma va animato solo nel primo
   * caso: durante un ridimensionamento la transizione farebbe inseguire al
   * path la box dell'SVG con `animationMs` di ritardo, con i bordi che restano
   * indietro rispetto al contenitore. Questo flag spegne la transizione sui
   * render causati dal ResizeObserver e la riaccende subito dopo il commit —
   * è un ref e non uno state proprio per non innescare un altro render.
   */
  const resizingRef = useRef(false)

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return

    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (!box) return
      resizingRef.current = true
      setSize({ w: box.width, h: box.height })
    })
    observer.observe(host)

    return () => observer.disconnect()
  }, [])

  const animateShape = !resizingRef.current
  useLayoutEffect(() => {
    resizingRef.current = false
  })

  const { w, h } = size
  const r = Math.min(radius, w / 2, h / 2)
  const ready = w > 0 && h > 0 && r > 0

  /** Solo la tacca fissa reagisce all'hover: cresce da `notch` a `notchHover`. */
  const sizeNow = clampNotch(w, h, r, hovered ? notchHover : notch)

  const path = ready ? fixedNotchedPath(w, h, r, sizeNow) : ""

  /**
   * Il bottone non cambia taglia con l'hover: scivola lungo la diagonale
   * restando incollato all'angolo concavo della tacca. Lo scostamento è la
   * crescita della tacca stessa (80 - 50 = 30 con i default), presa
   * dalla taglia già clampata così che su contenitori piccoli il bottone non
   * esca dalla maschera. `Math.max(0, …)` copre il primo frame, prima della misura,
   * e le celle senza tacca (`notch` a 0), dove la freccia resta nascosta.
   */
  const buttonSize = Math.max(0, notch - radius / 2)
  const buttonVisible = buttonSize > 0
  const buttonOffset = Math.max(0, sizeNow - notch)

  /**
   * Area dei children: alta quanto il contenitore e rientrata a destra di
   * quanto misura la tacca. Uso `right` e non un padding perché così la box
   * *è* l'area utile: `overflow-hidden` ritaglia esattamente lì, mentre con
   * il padding l'overflow verrebbe ritagliato sulla padding box, cioè sopra
   * la tacca.
   *
   * Il valore arriva da `sizeNow`, quindi già clampato e soprattutto già
   * animato: durante l'hover il rientro segue la tacca che si allarga e il
   * contenuto non le finisce mai sotto. Il prezzo è che i children rifluiscono
   * per la durata dell'animazione.
   *
   * Con `fitChildren` a `false` il calcolo salta del tutto e il layer occupa
   * tutto il contenitore: il layout resta fermo, ma il contenuto passa sotto
   * la tacca — sensato per uno sfondo o per children che si posizionano da sé.
   */
  const contentRight = fitChildren ? sizeNow : 0

  /**
   * Stessa `d` e stessa transizione della maschera, così il bordo e il
   * ritaglio dell'immagine restano allineati frame per frame.
   */
  const pathStyle = {
    d: `path("${path}")`,
    transition: animateShape ? `d ${animationMs}ms ${EASE}` : "none",
  } as CSSProperties

  /**
   * Con `blank` la navigazione va in una nuova scheda invece di sostituire il
   * documento corrente. Uso `window.open` e non un `<a target="_blank">`
   * perché l'host è un `div`: il click arriva qui e basta cambiare la
   * destinazione. `noopener,noreferrer` è obbligatorio con `_blank`, altrimenti
   * la pagina aperta riceve un `window.opener` vivo sulla nostra e può
   * riscriverne la location (tabnabbing); passa anche via il Referer.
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
               * `d` è animabile da CSS (proprietà SVG2): due path
               * con la stessa sequenza di comandi vengono
               * interpolati numero per numero, così la tacca
               * cresce restando quadrata e con i raggi circolari
               * ad ogni frame intermedio.
               * L'attributo `d` resta come fallback: nei browser
               * senza la proprietà CSS la forma scatta invece di
               * animarsi, ma si disegna comunque.
               */}
              <path d={path} fill="white" style={pathStyle} />
            </mask>
          </defs>

          {/**
           * L'immagine copre tutta l'area dell'SVG (`fill` del
           * contenitore) e `xMidYMid slice` è l'equivalente di
           * `object-fit: cover`: riempie senza deformare la foto.
           * Per uno stretch puro (`object-fit: fill`) basta
           * `preserveAspectRatio="none"`.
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
            * Overlay nero 20% tra immagine e testo, su tutta la slide
            * (anche dove non c'è testo). Passa nella stessa maschera della
            * foto così segue la tacca e non sporca l'angolo tagliato.
            */}
          {!noOverlay && (
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="#000"
              opacity={0.2}
              mask={`url(#${maskId})`}
            />
          )}

          {/**
            * Bordo interno: la stroke SVG è centrata sul path, quindi
           * metà cadrebbe fuori dalla box e verrebbe tagliata dai
           * limiti dell'SVG. Disegnandola a spessore doppio e passandola
           * nella stessa maschera della foto sopravvive solo la metà
           * interna, che vale esattamente `hoverBorderWidth` e segue la
           * tacca senza sbordare.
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
       * Layer dei children, sopra l'immagine e sotto la freccia: piena
       * altezza del contenitore, rientrato dalla tacca laterale. Sta
       * fuori dall'SVG perché sono componenti React veri, non contenuto
       * SVG — dentro un `<foreignObject>` perderebbero il layout normale.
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
       * Il bottone vive nell'angolo tagliato: `anchorStyle` lo ancora
       * in alto a destra e la taglia deriva da `notch - radius`, così
       * resta il gioco di un raggio verso l'angolo concavo della
       * maschera anche cambiando `notch` o `radius`.
       * Resta montato anche nelle celle senza tacca (stesso albero DOM per
       * le transizioni), ma invisibile e senza taglia.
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
