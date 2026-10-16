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

import {
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  isValidElement,
  cloneElement,
} from "react"
import { External } from "@virgositesdev/icons/icon"
/**
 * @review - 2026-07-30
 * `NotchSide` e `NotchSizes` sono nel file unico dei tipi (lib/types.ts);
 * `Direction` di icon.tsx si chiama ora `IconDirection`.
 */
import { IconDirection, NotchSide, type NotchSizes } from "../lib/types"
import { isTestingEnvironment } from "../lib/utils"

type NotchedButtonProps = {
  image?: React.ReactNode
  /** @deprecated use `image` instead */
  src?: string
  notch?: number
  notchHover?: number
  radius?: number
  className?: string
  notchSides?: NotchSide[]
  arrowSide?: NotchSide
  animationMs?: number
  onClick?: () => void
  href?: string
  blank?: boolean
  hoverBorderWidth?: number
  hoverBorderColor?: string
  children?: ReactNode
  fitChildren?: boolean
}

/**
 * @review - 2026-07-27
 * `NotchSide` e `IconDirection` sono due enum numerici distinti con ordinamenti
 * diversi (NotchSide.tl = 0 ma IconDirection.tl = 3), quindi passare direttamente
 * `notchSide` a `<External direction>` puntava la freccia dalla parte sbagliata.
 * Questa mappa fa la traduzione esplicita.
 */
const NOTCH_DIRECTION: Record<NotchSide, IconDirection> = {
  [NotchSide.tl]: IconDirection.br,
  [NotchSide.tr]: IconDirection.bl,
  [NotchSide.bl]: IconDirection.tr,
  [NotchSide.br]: IconDirection.tl,
}

/** Curva di easing condivisa da tacca e bottone, così restano sincronizzati. */
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)"

/**
 * @review - 2026-07-27
 * Ancoraggio del bottone interno all'angolo corrispondente alla tacca.
 * Il bottone resta inchiodato all'angolo (`top/left/right/bottom: 0`) e lo
 * scostamento passa da `transform: translate`, non dalle proprietà di
 * posizionamento: così l'animazione gira sul compositor e non provoca layout
 * ad ogni frame. Il movimento è sempre diagonale verso il centro, quindi
 * l'offset è lo stesso sui due assi - cambia solo il segno per angolo.
 */
function anchorStyle(side: NotchSide, offset: number): CSSProperties {
  switch (side) {
    case NotchSide.tl:
      return { top: 0, left: 0, transform: `translate(${offset}px, ${offset}px)` }
    case NotchSide.tr:
      return { top: 0, right: 0, transform: `translate(${-offset}px, ${offset}px)` }
    case NotchSide.bl:
      return { bottom: 0, left: 0, transform: `translate(${offset}px, ${-offset}px)` }
    case NotchSide.br:
      return { bottom: 0, right: 0, transform: `translate(${-offset}px, ${-offset}px)` }
    default:
      throw new Error("notchSide must be one of: tl, tr, bl, br.")
  }
}

/**
 * @review - 2026-07-27
 * Con più tacche il vecchio trucco dello specchio (`notchTransform`) non basta
 * più: rifletteva l'intera forma per spostare l'unica tacca, e con due angoli
 * tagliati contemporaneamente non esiste una riflessione che li porti entrambi
 * al posto giusto. Il path ora è costruito angolo per angolo in coordinate
 * assolute, quindi ogni tacca ha la sua taglia indipendente.
 *
 * Percorso orario a partire dal bordo superiore, subito dopo l'angolo tl. Ogni
 * angolo è pieno (un solo arco convesso) oppure tagliato (tre archi: convesso
 * in entrata, concavo sul vertice interno, convesso in uscita). Tutti gli archi
 * sono `A r r` circolari: il raggio è identico ovunque e la tacca resta un
 * quadrato esatto a qualsiasi dimensione del contenitore.
 * Sweep-flag 1 sugli angoli convessi (il verso orario del giro esterno), 0 sul
 * solo arco concavo, che curva verso l'interno della forma.
 */
function notchedPath(w: number, h: number, r: number, n: NotchSizes) {
  const tl = n[NotchSide.tl]
  const tr = n[NotchSide.tr]
  const bl = n[NotchSide.bl]
  const br = n[NotchSide.br]
  const d: string[] = []

  d.push(`M ${tl ? tl + r : r} 0`)

  /* bordo superiore -> angolo tr */
  d.push(`H ${w - (tr ? tr + r : r)}`)
  if (tr) {
    d.push(`A ${r} ${r} 0 0 1 ${w - tr} ${r}`)
    d.push(`V ${tr - r}`)
    d.push(`A ${r} ${r} 0 0 0 ${w - tr + r} ${tr}`)
    d.push(`H ${w - r}`)
    d.push(`A ${r} ${r} 0 0 1 ${w} ${tr + r}`)
  } else {
    d.push(`A ${r} ${r} 0 0 1 ${w} ${r}`)
  }

  /* bordo destro -> angolo br */
  d.push(`V ${h - (br ? br + r : r)}`)
  if (br) {
    d.push(`A ${r} ${r} 0 0 1 ${w - r} ${h - br}`)
    d.push(`H ${w - br + r}`)
    d.push(`A ${r} ${r} 0 0 0 ${w - br} ${h - br + r}`)
    d.push(`V ${h - r}`)
    d.push(`A ${r} ${r} 0 0 1 ${w - br - r} ${h}`)
  } else {
    d.push(`A ${r} ${r} 0 0 1 ${w - r} ${h}`)
  }

  /* bordo inferiore -> angolo bl */
  d.push(`H ${bl ? bl + r : r}`)
  if (bl) {
    d.push(`A ${r} ${r} 0 0 1 ${bl} ${h - r}`)
    d.push(`V ${h - bl + r}`)
    d.push(`A ${r} ${r} 0 0 0 ${bl - r} ${h - bl}`)
    d.push(`H ${r}`)
    d.push(`A ${r} ${r} 0 0 1 0 ${h - bl - r}`)
  } else {
    d.push(`A ${r} ${r} 0 0 1 0 ${h - r}`)
  }

  /* bordo sinistro -> angolo tl */
  d.push(`V ${tl ? tl + r : r}`)
  if (tl) {
    d.push(`A ${r} ${r} 0 0 1 ${r} ${tl}`)
    d.push(`H ${tl - r}`)
    d.push(`A ${r} ${r} 0 0 0 ${tl} ${tl - r}`)
    d.push(`V ${r}`)
    d.push(`A ${r} ${r} 0 0 1 ${tl + r} 0`)
  } else {
    d.push(`A ${r} ${r} 0 0 1 ${r} 0`)
  }

  d.push("Z")
  return d.join(" ")
}

/**
 * @review - 2026-07-27
 * Clamp difensivo, ora per lato e non più per singola tacca: due tacche sullo
 * stesso bordo se lo spartiscono, e se insieme non ci stanno vengono ridotte in
 * proporzione invece di generare archi sovrapposti e coordinate negative.
 * Sotto `2 * r` una tacca non ha più tratti dritti (l'arco in entrata e quello
 * in uscita si mangerebbero a vicenda), quindi collassa a angolo pieno.
 */
function clampNotches(w: number, h: number, r: number, raw: NotchSizes): NotchSizes {
  const fit = (a: number, b: number, edge: number): [number, number] => {
    const total = a + b
    const avail = Math.max(0, edge - 2 * r)
    if (total === 0 || total <= avail) return [a, b]
    const k = avail / total
    return [a * k, b * k]
  }

  const [topTl, topTr] = fit(raw[NotchSide.tl], raw[NotchSide.tr], w)
  const [botBl, botBr] = fit(raw[NotchSide.bl], raw[NotchSide.br], w)
  const [leftTl, leftBl] = fit(raw[NotchSide.tl], raw[NotchSide.bl], h)
  const [rightTr, rightBr] = fit(raw[NotchSide.tr], raw[NotchSide.br], h)

  const snap = (v: number) => (v < 2 * r ? 0 : v)

  return {
    [NotchSide.tl]: snap(Math.min(topTl, leftTl)),
    [NotchSide.tr]: snap(Math.min(topTr, rightTr)),
    [NotchSide.bl]: snap(Math.min(botBl, leftBl)),
    [NotchSide.br]: snap(Math.min(botBr, rightBr)),
  }
}

/**
 *
 * @param image string | React.ReactElement | React.ReactNode - the background image: an url string, or an `<img>` / `<svg>` element. Default: test image url.
 * @param src string? - @deprecated use `image` instead.
 * @param notch number? - the notch size. Default `48.19`.
 * @param notchHover number? - the size of the `arrowSide` notch when hovered. Default `100.38`.
 * @param radius number? - the radius of the corners. Default `10`.
 * @param className string? - classNames added to the external div. Default `none`.
 * @param notchSides NotchSide[]? - every corner that gets a notch. Default `[tr]`.
 * @param arrowSide NotchSide? - the notch hosting the arrow button, the only one that expands on hover. Default: the first of `notchSides`.
 * @param animationMs number? - the notch resizing animation duration in ms. Default `400`.
 * @param href string? - the href for the click. Default `#`.
 * @param blank boolean? - when `true` the click opens `href` in a new tab (`noopener,noreferrer`); when `false` it navigates the current one. Default `true`.
 * @param hoverBorderWidth number? - the width of the border drawn on hover, in px. Default `2`.
 * @param hoverBorderColor string? - the color of that border. Default `#f20050`.
 * @param children ReactNode? - content laid out on top of the image, inset by the notches on the sides that have one.
 * @param fitChildren boolean? - when `true` the children area is inset by the current notch width on each side (and follows it while it animates); when `false` it spans the whole container. Default `false`.
 *
 * @example <NotchedButton image="https://www.veneziatoday.it/~media/horizontal-hi/26967355585921/andrea-dipre.jpg" />
 * @example <NotchedButton notchSides={[NotchSide.tl, NotchSide.br]} arrowSide={NotchSide.br} />
 * @returns `React.ReactNode`
 */
export function NotchedButton({
  image = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5kLRIRd94ZlUnrggAMYffdYwx-r9u1oXZ7MmXkk3z5gcvIK_yvozpnJo&s=10",
  src,
  notch = 48.19,
  notchHover = 100.38,
  radius = 10,
  className,
  notchSides = [NotchSide.tr],
  arrowSide,
  animationMs = 400,
  onClick,
  href = "#",
  blank = true,
  hoverBorderWidth = 2,
  hoverBorderColor = "#f20050",
  children,
  fitChildren = false,
}: NotchedButtonProps) {
  /**
   * @deprecated @todo rimuovere quando viene deprecata `src`
   */
  if (src != undefined) {
    image = src
    if (isTestingEnvironment()) {
      console.warn(
        "NotchedButton's `src` tag is deprecated, and will be removed in future upgrade. Please switch to `image` as soon as possible.",
      )
    }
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
   * render causati dal ResizeObserver e la riaccende subito dopo il commit -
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

  /**
   * @review - 2026-07-27
   * Solo la tacca che ospita la freccia reagisce all'hover: le altre restano
   * ferme a `notch`. `external` cade sulla prima di `notchSides` se non viene
   * passato, e se viene passato un angolo che non è nell'elenco lo si taglia
   * comunque - il bottone senza la sua tacca sarebbe appoggiato sull'immagine.
   */
  const external = arrowSide ?? notchSides[0]
  const corners =
    external !== undefined && !notchSides.includes(external)
      ? [...notchSides, external]
      : notchSides

  const sizeOf = (side: NotchSide) =>
    corners.includes(side) ? (side === external && hovered ? notchHover : notch) : 0

  const sizes = clampNotches(w, h, r, {
    [NotchSide.tl]: sizeOf(NotchSide.tl),
    [NotchSide.tr]: sizeOf(NotchSide.tr),
    [NotchSide.bl]: sizeOf(NotchSide.bl),
    [NotchSide.br]: sizeOf(NotchSide.br),
  })

  const path = ready ? notchedPath(w, h, r, sizes) : ""

  /**
   * [Testo di "Batman (SWAG EROE) 2016"]
   *
   * [Intro]
   * 'Kay!
   * Oh! Ah!
   * Olè olè!
   * Olè olè!
   * Olè olè (he!)
   *
   * [Ritornello]
   * Io sono nero
   * Nero e anche ricco
   * Rico come Batman
   * Ricco come Batman
   * Io sono magro (Magro)
   * Magro e anche sessio (sessio)
   * Sessi come Batman, sessi come Batman
   *
   * [Strofa 1]
   * Come Batmai
   * Scopo le duemila come-come
   * Come Batmai
   * Tute le mie fighe bianke
   * Come Batmai
   * Io sono nero come
   * Come Batmai
   * Mi faccio le seghe
   * [Bridge]
   * Come Batmai
   * Io sono-sesi
   * Come Batmai
   * Tutti sanno che io sembro
   * Olè olè!
   * Olè olè!
   * Olè olè (Eh!)
   *
   * [Strofa 2]
   * Come Batmai
   * Guido Lamborghini come
   * Come Batmai
   * La polizia mi ferma
   * Come Batmai
   * Io le dico che io sono un eroi
   * Quindi dovete lasciarmi stare...
   * Come Batmai
   * Tute le mie fighe sono magre
   * Mi scopano in faccia io le scopo in bocca (Ah)
   * Belo Figo io sono swag
   * Belo Figo io-ai gai cash
   * Belo Figo io dico "Yeah"
   * Belo Figo aye
   * Come Batmai
   * Non mangio verdure come
   * Come Batmai
   * Mangio teste di capra come
   * Come Batmai
   * Bevo Acqua Guizza come
   * Come Batmai
   * Tuti i miei amici sono neri
   * [Bridge]
   * Come Batmai
   * Io sono sexy
   * Come Batmai
   * Tutti sanno che io sembro
   * Olè olè!
   * Olè olè!
   * Olè olè (Eh!)
   *
   * [Ritornello]
   * Io sono nero
   * Nero e anche ricco
   * Rico come Batman
   * Ricco come Batman
   * Io sono magro (Magro)
   * Magro e anche sessio (sessio)
   * Sessi come Batman, sessi come Batman
   *
   * [Strofa 3]
   * Come Batmai
   * Scopo le duemila come-come
   * Come Batmai
   * Tute le mie fighe bianche
   * Come Batmai
   * Io sono nero come
   * Come Batmai
   * Mi faccio le seghe
   * Come Batmai
   * Io sono ricco famoso
   * Come Batmai
   * Io faccio tante coseo
   * Come Batmai
   * Tute le mie fighe sono bianche
   * Come Batmai
   * Ah, AH!
   * Sto trappando nella bando, Bello Figo, sembro i Migo
   * Tu non mi parlare perchè non sono tuo amico
   * Prima di salvare la figa le ho detto di darmi la figa perchè io sono swaggo
   * Sennò la lascio in mezzo alla strada a morire, non me ne frega un cazzo anche se se sono Batman (Ah)
   * Come Batmai
   * Chop of yo' head e ti rompo il collo
   * Se la figa non vuole scopare la mando a cagaro
   * Perchè io sono swag
   * Perchè io sembro Batman
   * E ciò il cazzo di ferro come
   * [Bridge]
   * Come Batmai
   * Io sono sexy
   * Come Batmai
   * Tutti sanno che io sembro
   * Olè olè!
   * Olè olè!
   * Olè olè (Eh!)
   *
   * [Ritornello]
   * Io sono nero
   * Nero e anche ricco
   * Rico come Batman
   * Ricco come Batman
   * Io sono magro (Magro)
   * Magro e anche sessio (sessio)
   * Sessi come Batman, sessi come Batman
   *
   * [Outro]
   * Come Batmai
   * Io sono sexy
   * Come Batmai
   * Tutti sanno che io sembro
   * Olè olè!
   * Olè olè!
   * Olè olè (Eh!)
   */

  /**
   * Il bottone non cambia taglia con l'hover: scivola lungo la diagonale
   * restando incollato all'angolo concavo della tacca. Lo scostamento è la
   * crescita della tacca stessa (100.38 - 48.19 = 52.19 con i default), presa
   * dalla taglia già clampata così che su contenitori piccoli il bottone non
   * esca dalla maschera. `Math.max(0, ...)` copre il primo frame, prima della misura.
   */
  const buttonSize = notch - radius
  const buttonOffset = external === undefined ? 0 : Math.max(0, sizes[external] - notch)

  /**
   * @review - 2026-07-27
   * Area dei children: alta quanto il contenitore e rientrata a sinistra e a
   * destra di quanto misura la tacca su quel fianco (la maggiore delle due,
   * se sono tagliati entrambi gli angoli di quel lato). Uso `left`/`right` e
   * non un padding perché così la box *è* l'area utile: `overflow-hidden`
   * ritaglia esattamente lì, mentre con il padding l'overflow verrebbe
   * ritagliato sulla padding box, cioè sopra la tacca.
   *
   * I valori arrivano da `sizes`, quindi già clampati e soprattutto già
   * animati: durante l'hover il rientro segue la tacca che si allarga e il
   * contenuto non le finisce mai sotto. Il prezzo è che i children rifluiscono
   * per la durata dell'animazione.
   *
   * Con `fitChildren` a `false` il calcolo salta del tutto e il layer occupa
   * tutto il contenitore: il layout resta fermo, ma il contenuto passa sotto
   * le tacche - sensato per uno sfondo o per children che si posizionano da sé.
   */
  const contentLeft = fitChildren ? Math.max(sizes[NotchSide.tl], sizes[NotchSide.bl]) : 0
  const contentRight = fitChildren ? Math.max(sizes[NotchSide.tr], sizes[NotchSide.br]) : 0

  /**
   * @review - 2026-07-27
   * Stessa `d` e stessa transizione della maschera, così il bordo e il
   * ritaglio dell'immagine restano allineati frame per frame.
   */
  const pathStyle = {
    d: `path("${path}")`,
    transition: animateShape ? `d ${animationMs}ms ${EASE}` : "none",
  } as CSSProperties

  /**
   * @review - 2026-07-31
   * Con `blank` la navigazione va in una nuova scheda invece di sostituire il
   * documento corrente. Uso `window.open` e non un `<a target="_blank">`
   * perché l'host è un `div`: il click arriva qui e basta cambiare la
   * destinazione. `noopener,noreferrer` è obbligatorio con `_blank`, altrimenti
   * la pagina aperta riceve un `window.opener` vivo sulla nostra e può
   * riscriverne la location (tabnabbing); passa anche via il Referer.
   */
  const handleClick = () => {
    if (onClick != undefined) {
      onClick
      return
    }
    if (blank && onClick == undefined) {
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
               * ad ogni frame intermedio. La sequenza dipende solo
               * da quali angoli sono tagliati, che è una prop e non
               * cambia durante l'hover.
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
           * @review - 2026-07-27
           * Bordo interno: la stroke SVG è centrata sul path, quindi
           * metà cadrebbe fuori dalla box e verrebbe tagliata dai
           * limiti dell'SVG. Disegnandola a spessore doppio e passandola
           * nella stessa maschera della foto sopravvive solo la metà
           * interna, che vale esattamente `hoverBorderWidth` e segue le
           * tacche senza sbordare.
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
       * @review - 2026-07-27
       * Layer dei children, sopra l'immagine e sotto la freccia: piena
       * altezza del contenitore, rientrato dalle tacche laterali. Sta
       * fuori dall'SVG perché sono componenti React veri, non contenuto
       * SVG - dentro un `<foreignObject>` perderebbero il layout normale.
       */}
      {children !== undefined && (
        <div
          className="absolute overflow-hidden"
          style={{
            top: 0,
            bottom: 0,
            left: contentLeft,
            right: contentRight,
            transition: animateShape
              ? `left ${animationMs}ms ${EASE}, right ${animationMs}ms ${EASE}`
              : "none",
          }}
        >
          {children}
        </div>
      )}

      {/**
       * Il bottone vive nell'angolo tagliato: `anchorStyle` lo ancora
       * al lato giusto e la taglia deriva da `notch - radius`, così
       * resta il gioco di un raggio verso l'angolo concavo della
       * maschera anche cambiando `notch` o `radius`.
       */}
      {external !== undefined && (
        <div
          className="absolute bg-virgo flex flex-row items-center justify-center"
          style={{
            ...anchorStyle(external, buttonOffset),
            width: buttonSize,
            height: buttonSize,
            borderRadius: radius,
            transition: animateShape ? `transform ${animationMs}ms ${EASE}` : "none",
          }}
        >
          <External direction={NOTCH_DIRECTION[external]} />
        </div>
      )}
    </div>
  )
}
