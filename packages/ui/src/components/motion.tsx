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
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react"
import { colSpan } from "../lib/grid"
import { motionTiming, prefersReducedMotion, type SlideDirection } from "../lib/transition"

/**
 * @review - 2026-09-03
 * Le primitive del movimento. Sono due, e la divisione fra loro non è
 * stilistica ma tecnica:
 *
 * - `<Motion>` per chi RESTA MONTATO. E' CSS e nient'altro: nessun motore,
 *   nessun coordinamento, nessun JS a ogni fotogramma.
 * - `<Swap>` per chi viene SOSTITUITO (il foglio di pagina, il file in
 *   anteprima). E' l'unico caso che ha bisogno di codice, perché l'uscente
 *   viene smontato e non si anima ciò che non c'è.
 *
 * Il perché per esteso - e perché la View Transition API è stata abbandonata -
 * sta in lib/transition.ts.
 */

/**
 * L'elenco CHIUSO delle proprietà che possono scorrere, tutte geometria.
 *
 * Si usa direttamente su un elemento che ha già le sue classi e deve solo
 * interpolare una misura che cambia (una colonna della griglia, una larghezza
 * minima): lì un involucro aggiungerebbe un nodo per niente.
 *
 * Niente `transition-all`: colori, sfondi e anelli cambiano di scatto. Durata
 * ed easing sono le variabili uniche dell'app (stylesheets/transitions.css),
 * così ciò che si muove insieme resta coordinato perché legge lo stesso numero.
 *
 * `opacity` sta con la geometria e non in una classe a parte perché è la stessa
 * transizione: due `transition-property` sullo stesso elemento si risolvono per
 * ordine nel foglio compilato - cioè una delle due sparisce, a caso.
 *
 * `visibility` è in lista di proposito: è discreta, ma la sua interpolazione è
 * definita apposta per questo - resta `visible` per tutta la chiusura e scatta
 * a `hidden` solo alla fine, mentre in apertura è visibile dal primo istante.
 * E' ciò che toglie un elemento chiuso dal focus e dagli screen reader senza
 * doverlo smontare.
 */
export const SLIDE =
  "transition-[grid-template-rows,grid-template-columns,flex-grow,flex-basis,width,height,min-width,max-width,padding,margin,visibility,opacity] duration-[var(--motion-duration)] ease-[var(--motion-ease)]"

/**
 * Come un elemento entra in scena o se ne va. Il valore dice il VERSO DEL
 * MOVIMENTO, non il lato: `slide-down` scende (quindi entra dall'alto).
 */
export type MotionEffect =
  "none" | "fade" | "slide-up" | "slide-down" | "slide-left" | "slide-right"

/** L'uscita predefinita è l'entrata specchiata: si esce da dove si è entrati. */
function mirror(effect: MotionEffect): MotionEffect {
  switch (effect) {
    case "slide-up":
      return "slide-down"
    case "slide-down":
      return "slide-up"
    case "slide-left":
      return "slide-right"
    case "slide-right":
      return "slide-left"
    default:
      return effect
  }
}

/**
 * @review - 2026-09-03
 * L'attesa che un `Motion` fa fare a quelli DENTRO di lui: finché lo spazio si
 * sta aprendo, il contenuto annidato non ha ancora dove entrare.
 *
 * Passa per contesto e non per un `id` da citare (`waitEntryFor="..."`) perché i
 * due sono già in rapporto padre-figlio, e un riferimento per stringa
 * aggiungerebbe l'unica cosa che qui non serve: un nome da tenere sincronizzato
 * a mano, che sbagliato non dà un errore ma un movimento leggermente storto.
 * Chi entra dentro uno spazio che si sta facendo aspetta perché ci sta dentro,
 * non perché lo ha dichiarato.
 *
 * Il verso opposto - lo spazio che aspetta il contenuto - non ha bisogno di
 * niente: chi esce resta montato fino a fine uscita (`onRest`), quindi il
 * padre si accorge che non c'è più esattamente quando lei ha finito. E' il
 * ciclo di vita del montaggio a fare da attesa, ed è più solido di un id
 * perché non si può dimenticare.
 */
const SpaceOpening = createContext<string | null>(null)

function effectClass(effect: MotionEffect, open: boolean): string {
  if (effect === "none") return ""
  return `motion-${open ? "in" : "out"}-${effect === "fade" ? "fade" : effect.replace("slide-", "")}`
}

/**
 * Un elemento che c'è o non c'è, e che quando cambia si muove invece di
 * scattare.
 *
 * ATTENZIONE: Il figlio NON va renderizzato condizionato (`{cond ? <div/> : null}`):
 * resta montato sempre e la condizione diventa `open`. E' il cuore della
 * faccenda - il CSS non può animare l'uscita di un elemento che React ha già
 * staccato dal DOM (`@starting-style` copre l'entrata, l'uscita non la copre
 * nessuno). Restando montati, apertura e chiusura sono lo stesso cambio di
 * classi al contrario.
 *
 * Resta la regola, ma non è più una trappola: quando la condizione dei figli è
 * lo STESSO dato di `open` - e capita di continuo, il box lavoro dell'Header
 * ne è l'esempio - il contenuto se ne andrebbe di colpo mentre la scatola si
 * stringe. Da chiuso viene quindi mostrato l'ultimo contenuto visto da aperto
 * (`lastOpenChildren` più sotto), così l'uscita è l'entrata al contrario anche
 * per chi il dato lo perde nello stesso istante in cui chiude.
 *
 * DUE ASSI, e sono indipendenti perché sono due fatti diversi:
 *
 * - `space` - lo SPAZIO che l'elemento occupa nel flusso. E' layout: aprendosi
 *   sposta i vicini, che si riassestano da soli senza dichiarare niente.
 * - `entry` / `exit` - il CONTENUTO che entra o esce. E' pittura: non sposta
 *   nessuno, scorre dentro lo spazio che ha.
 *
 * Tenerli separati è ciò che permette di METTERLI IN FILA. Quando un elemento
 * fa tutti e due - la notifica: prima il riquadro accanto si stringe, poi lei
 * scende dall'alto - i due movimenti non devono sovrapporsi, perché finché lo
 * spazio non c'è non c'è nemmeno dove entrare. La messa in fila è automatica:
 * in apertura il contenuto aspetta lo spazio, in chiusura lo spazio aspetta il
 * contenuto. Nessun `waitFor`, nessun id da tenere sincronizzato.
 *
 * Come si apre uno spazio senza sapere quanto è largo il contenuto: è una grid
 * di una traccia sola, che passa da `0fr` a `1fr`. E' l'unico modo, in CSS puro,
 * di scorrere fino alla misura NATURALE di un contenuto - `width` da 0 a
 * `fit-content` non si interpola (`interpolate-size` è solo Chrome), e
 * inventare una larghezza fissa vorrebbe dire ricopiare a mano una misura che
 * cambia col testo dentro. Chi invece una larghezza dichiarata ce l'ha la passa
 * con `span`.
 */
export function Motion({
  open,
  space = "x",
  entry = "none",
  exit,
  delay,
  span,
  basis,
  gap = 20,
  grow = false,
  height,
  style,
  className = "",
  contentClassName = "",
  onRest,
  onClick,
  children,
}: {
  open: boolean
  /** L'asse su cui si libera lo spazio, o `none` per chi non ne occupa (gli overlay). */
  space?: "x" | "y" | "none"
  entry?: MotionEffect
  /** Default: `entry` specchiato. */
  exit?: MotionEffect
  /** Ritardo dell'entrata, quando lo spazio lo fa qualcun altro. */
  delay?: string
  /** Larghezza in colonne della griglia (lib/grid.ts): `span={2}` sono due colonne su cinque. */
  span?: number | [number, number]
  /**
   * @review - 2026-09-04
   * La larghezza di BASE in px da aperto, per chi da aperto ha due misure:
   * `basis` quando sta stretto e `basis` + spazio libero quando `grow`.
   *
   * Serve a chi passa fra le due SENZA chiudersi, ed è l'unico caso in cui la
   * misura naturale del contenuto non basta: la larghezza intrinseca di una
   * riga flex NON è una funzione continua del `flex-grow` dei figli - un
   * figlio con `flex-grow: 0` contribuisce la sua base, con un `flex-grow`
   * anche minimo contribuisce tutto il suo contenuto. Quindi mentre il
   * flex-grow scorre da 1 a 0 la misura intrinseca del padre resta quella
   * larga e crolla di scatto sull'ultimo fotogramma, che è esattamente ciò
   * che si vede: il box "si anima" e poi scatta alla fine.
   *
   * Dichiarando la base in px il padre smette di leggere l'intrinseco dei
   * figli: la larghezza diventa `basis + flex-grow x spazio libero`, cioè due
   * lunghezze e un numero, tutti e tre interpolabili. Da chiuso vale zero,
   * quindi prende il posto del meccanismo di `space` (che agisce su `width`,
   * ignorato quando c'è un flex-basis) senza cambiarne il risultato.
   */
  basis?: number
  /** Il gap del contenitore, da riassorbire da chiuso. */
  gap?: number
  /** Da aperto si prende lo spazio libero della riga. */
  grow?: boolean
  height?: string
  style?: CSSProperties
  className?: string
  contentClassName?: string
  /** A movimento finito. Sull'uscita è il segnale per smontare, se serve. */
  onRest?: () => void
  onClick?: () => void
  children?: ReactNode
}) {
  const leave = exit ?? mirror(entry)
  const animation = effectClass(open ? entry : leave, open)
  /**
   * @review - 2026-09-07
   * L'ULTIMO contenuto visto da aperto, ed è ciò che si mostra da chiuso.
   *
   * Il docblock qui sopra dice di non renderizzare i figli condizionati, ma
   * spesso non è un errore del chiamante: è lo stesso dato a governare `open`
   * e il contenuto. Nel box lavoro dell'Header `open` E'
   * `presentWorkCustomerName != null`, e quel nome è anche ciò che si scrive
   * dentro - deselezionando il lavoro la scatola comincia a chiudersi e nello
   * stesso render React stacca il testo, quindi il riquadro si stringe su un
   * vuoto invece di scorrere sopra il contenuto. In apertura non si nota
   * perché il dato arriva INSIEME all'apertura: l'asimmetria è tutta qui.
   *
   * Trattenendolo qui il chiamante non deve più duplicare la condizione né
   * tenersi da parte il dato precedente: chiude e basta, e il contenuto esce
   * di scena con la scatola. E' l'equivalente React della copia del DOM che fa
   * `Swap` (stesso problema: il CSS non può animare ciò che non c'è più),
   * senza clonare niente - l'albero è già montato e resta quello.
   *
   * La scrittura in fase di render è la stessa di `Swap` ed è sicura perché
   * idempotente: due render di fila con lo stesso `open` scrivono lo stesso
   * valore. Da chiuso l'albero trattenuto è congelato alle props di allora,
   * il che è esattamente ciò che si vuole (sta uscendo di scena) ed è
   * invisibile e non focalizzabile - `visibility: hidden` a fine corsa. Alla
   * riapertura si torna ai figli veri nello stesso render, senza un
   * fotogramma di contenuto vecchio.
   */
  const lastOpenChildren = useRef<ReactNode>(children)
  if (open) lastOpenChildren.current = children
  const shownChildren = open ? children : lastOpenChildren.current
  /**
   * Lo spazio dentro cui stiamo entrando, se qualcuno lo sta facendo per noi.
   * `delay` esplicito ha comunque la precedenza: è la via d'uscita per le
   * attese che il contesto non può conoscere.
   */
  const inherited = useContext(SpaceOpening)
  /**
   * `animationend` RISALE dai figli: senza il confronto fra `target` e
   * `currentTarget`, la fine di una qualunque animazione interna (la barra di
   * avanzamento di una notifica) verrebbe scambiata per la fine dell'uscita.
   */
  const rest = onRest
    ? (event: { target: EventTarget | null; currentTarget: EventTarget | null }) => {
        if (event.target === event.currentTarget) onRest()
      }
    : undefined

  /**
   * Senza spazio da liberare non serve nessun involucro: un nodo solo, con
   * sopra l'animazione. E' il caso degli overlay, che sono `absolute` e non
   * partecipano al flusso.
   */
  if (space === "none") {
    return (
      <div
        style={{
          height,
          animationDelay: open ? (delay ?? inherited ?? undefined) : undefined,
          ...style,
        }}
        onClick={open ? onClick : undefined}
        onAnimationEnd={rest}
        className={`${animation} ${entry === "none" ? `${SLIDE} ${open ? "" : "invisible opacity-0"}` : ""} ${open ? "" : "pointer-events-none"} ${className}`}
      >
        {shownChildren}
      </div>
    )
  }

  const horizontal = space === "x"
  /**
   * @review - 2026-09-03
   * ATTENZIONE: Si ritaglia SOLO l'asse che collassa, e `clip` invece di `hidden`.
   *
   * Un `overflow-hidden` pieno taglia anche l'altro asse, e lì dentro
   * un'entrata verticale non si vede mai: la notifica scende da sopra il
   * bordo, cioè da una zona che il posto stava già ritagliando, quindi
   * compariva e spariva di colpo - che è come si legge "non aspetta
   * l'animazione di uscita", mentre l'attesa c'era e non si vedeva.
   *
   * `clip` e non `hidden` perché con `hidden` su un asse solo l'altro diventa
   * `auto` per specifica - cioè un contenitore che scorre, con la barra e il
   * contenuto raggiungibile trascinando. `clip` lascia l'altro asse
   * `visible`, che è l'unica combinazione che serve qui.
   */
  const clip = horizontal
    ? "overflow-x-clip overflow-y-visible"
    : "overflow-y-clip overflow-x-visible"
  /**
   * Lo spazio non è più una utility Tailwind ma due classi di
   * stylesheets/transitions.css: lì la stessa apertura è scritta in due modi
   * - la misura vera dove il browser sa interpolare `auto`, la traccia grid
   * dove non lo sa - e quale delle due valga lo decide un `@supports`, non
   * questo file.
   */
  const track = `motion-space-${space} ${open ? "motion-open" : ""}`
  /**
   * @review - 2026-09-08
   * ATTENZIONE: IL RITAGLIO E LA MISURA NON POSSONO STARE SULLO STESSO ELEMENTO.
   *
   * `overflow: clip` DISATTIVA l'interpolazione delle parole chiave: su un
   * elemento ritagliato `height: 0 -> auto` non scorre, salta al valore finale
   * al primo fotogramma. Misurato in Chrome 151, con la transizione
   * `linear` per non confondere la curva con l'easing:
   *
   *                        0ms    60ms   150ms   300ms   600ms
   *   ritaglio sull'animato   320     320     320     320     320   <- salto
   *   ritaglio separato         0      36      80     160     320   <- lineare
   *
   * Vale per qualunque asse (anche `overflow-x: clip` blocca l'altezza) e
   * sparisce solo se un asse è `hidden`, che qui non si può usare - è la
   * ragione per cui `clip` era stato scelto, vedi sopra. Siccome `Motion` ha
   * SEMPRE messo una classe `clip` sull'elemento che porta la misura, il ramo
   * `@supports` di transitions.css non ha mai funzionato in tutta l'app: si
   * animava il solo margine negativo, cioè il contenuto compariva di colpo e
   * poi la scatola strisciava di `gap` px. E' il "tempo che fa i capricci".
   *
   * Da qui i TRE nodi al posto di due, uno per mestiere:
   *
   *   guscio   ritaglia, e porta ciò che riguarda il POSTO nel flusso -
   *            margine negativo, colonne, flex-basis, grow
   *   misura   si apre e si chiude, e non ritaglia niente
   *   corpo    entra ed esce (l'`animation`), ritaglia il proprio contenuto
   *
   * Il corpo resta figlio della misura e nipote del guscio, quindi la sua
   * traslazione d'entrata è ritagliata dal guscio esattamente come prima. Il
   * `clip` sul corpo non dà fastidio: la sua altezza è una PERCENTUALE
   * (`h-full`), non una parola chiave, e le percentuali si interpolano da
   * sempre.
   *
   * Il ripiego a traccia grid (browser senza `interpolate-size`) sta sulla
   * misura per lo stesso motivo per cui ci sta l'altezza: è la stessa
   * apertura scritta in due modi, e deve muoversi lo stesso elemento.
   */
  const columns =
    span === undefined ? undefined : Array.isArray(span) ? colSpan(span[0], span[1]) : colSpan(span)
  /**
   * La messa in fila, ed è tutta qui: in apertura aspetta il contenuto (lo
   * spazio si sta ancora facendo), in chiusura aspetta lo spazio (il
   * contenuto se ne sta ancora andando).
   */
  const sequenced = entry !== "none"
  const contentDelay =
    delay ?? inherited ?? (sequenced && open ? "var(--motion-duration)" : undefined)
  const spaceDelay = sequenced && !open ? "var(--motion-duration)" : undefined

  return (
    <div
      style={{
        height,
        ...(open
          ? {}
          : horizontal
            ? { marginInlineEnd: `${-gap}px` }
            : { marginBlockEnd: `${-gap}px` }),
        ...(columns ? (open ? columns : { width: 0, flexShrink: 0 }) : {}),
        ...(basis === undefined ? {} : { flexBasis: open ? `${basis}px` : 0 }),
        ...style,
      }}
      onClick={open ? onClick : undefined}
      className={`grid ${clip} ${SLIDE} ${open ? "" : "invisible"} ${open && grow ? "grow" : "grow-0"} ${className}`}
    >
      <div style={{ transitionDelay: spaceDelay }} className={`grid min-h-0 ${SLIDE} ${track}`}>
        <div
          style={{ animationDelay: open ? contentDelay : undefined }}
          onAnimationEnd={rest}
          className={`min-w-0 min-h-0 h-full ${clip} ${animation} ${contentClassName}`}
        >
          {/**
           * Chi sta dentro aspetta che il posto ci sia: la sua
           * entrata parte quando questo spazio ha finito di aprirsi.
           * Da chiuso non si eredita niente - non c'è nessuna
           * apertura da attendere.
           *
           * Il limite noto, per non cercarlo: si eredita finché lo
           * spazio è APERTO, non solo mentre si sta aprendo. Un
           * figlio che arriva in un posto già fatto (la seconda
           * notifica di una fila) aspetta comunque un giro. Saperlo
           * vorrebbe dire leggere in fase di render se `open` è
           * appena cambiato, che è proprio ciò che React vieta; un
           * `delay` esplicito resta la via d'uscita.
           */}
          <SpaceOpening.Provider value={open ? "var(--motion-duration)" : null}>
            {shownChildren}
          </SpaceOpening.Provider>
        </div>
      </div>
    </div>
  )
}

/**
 * Il RITAGLIO, cioè ciò che rende lo scorrimento tale: il contenuto resta alla
 * sua misura naturale e viene scoperto dal bordo che avanza, invece di essere
 * schiacciato o di sbordare.
 *
 * Va messo attorno al contenuto di un box che si allarga e si stringe - la riga
 * icona+testo dell'Header è il caso tipico. Le due classi non sono
 * intercambiabili e servono tutte e due: `overflow-hidden` taglia ciò che
 * avanza, `min-w-0` è ciò che PERMETTE di tagliarlo, perché un elemento non
 * scende mai sotto il proprio min-content - e per una scritta che non va a capo
 * il min-content è tutta la sua larghezza. Senza, il testo esce dal box e si
 * vede anche da fermo.
 *
 * Il contenuto dentro non va mai renderizzato condizionato: se compare di
 * colpo, la larghezza naturale salta e il movimento parte da dove il testo è
 * già arrivato.
 */
export function Reveal({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`min-w-0 overflow-hidden ${className}`}>{children}</div>
}

/**
 * Due contenuti che si danno il cambio scorrendo: il foglio di pagina alla
 * navigazione, il file nella preview alle frecce < >.
 *
 * E' separato da `Motion` e non una sua prop perché è un MECCANISMO diverso, non
 * un effetto diverso: qui non c'è nessun `open` da ribaltare - l'uscente viene
 * SMONTATO da chi possiede i dati (il router, la lista dei file), quindi il CSS
 * non ha niente su cui interpolare e bisogna tenerne una copia.
 *
 * Il punto delicato è QUANDO copiarlo. Quando React ha già montato il contenuto
 * nuovo è troppo tardi (il vecchio non esiste più), e un `useLayoutEffect` gira
 * proprio lì. La copia si scatta quindi in FASE DI RENDER, all'unico istante in
 * cui si sa che il contenuto cambierà ma il DOM è ancora quello vecchio: React
 * esegue il render prima di toccare il DOM.
 *
 * E' una scrittura fuori da React durante il render, quindi va messo in conto
 * che possa girare a vuoto (StrictMode rende due volte, e un render concorrente
 * può essere buttato): per questo ogni copia nuova rimuove la precedente, e
 * quella che al commit non serve viene buttata lì. Nessuna copia resta appesa.
 *
 * La copia è inerte - niente React, `inert`, `aria-hidden`, `pointer-events:
 * none` - ed è appoggiata sopra il contenuto reale, `absolute inset-0` dentro
 * la cornice. Per il tempo dell'attesa mostra pixel identici a quelli che
 * copre, quindi non si vede nulla finché non parte lo scorrimento.
 *
 * Perché una copia del DOM e non l'albero React uscente tenuto in vita
 * (AnimatePresence + FrozenRouter): quella strada richiede di congelare il
 * router leggendo `next/dist`, cioè un aggancio agli interni di Next da
 * rivedere a ogni aggiornamento. Una copia del DOM non ha interni da conoscere.
 *
 * Il prezzo, per non scoprirlo dopo: la copia è una FOTOGRAFIA. Se nel
 * contenuto uscente qualcosa era in movimento (un video, uno spinner), durante
 * l'uscita resta fermo. Gli scroll vengono ricopiati a mano, se no una lista
 * scorsa a metà ripartirebbe dall'inizio proprio mentre esce di scena.
 *
 * Si anima solo `transform`: nessun reflow, tutto sul compositor.
 */
export function Swap({
  swapKey,
  direction = "forward",
  className = "",
  contentClassName = "",
  children,
}: {
  /** Cambiando, fa scorrere: è l'identità del contenuto (pathname, id del file). */
  swapKey: unknown
  direction?: SlideDirection
  /** La cornice, che ritaglia. Porta le classi di layout del posto. */
  className?: string
  /** Il contenuto che scorre. */
  contentClassName?: string
  children: ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const leaving = useRef<{ node: HTMLElement; direction: SlideDirection } | null>(null)
  const shown = useRef(swapKey)

  if (shown.current !== swapKey) {
    shown.current = swapKey
    const node = content.current
    if (node && !prefersReducedMotion()) {
      leaving.current?.node.remove()
      const copy = node.cloneNode(true) as HTMLElement
      copyScroll(node, copy)
      copy.setAttribute("aria-hidden", "true")
      copy.inert = true
      copy.style.position = "absolute"
      copy.style.inset = "0"
      copy.style.pointerEvents = "none"
      frame.current?.appendChild(copy)
      leaving.current = { node: copy, direction }
    }
  }

  useLayoutEffect(() => {
    const going = leaving.current
    leaving.current = null
    if (!going) return
    if (!content.current) {
      going.node.remove()
      return
    }

    const { duration, easing } = motionTiming()
    const away = going.direction === "forward" ? "-100%" : "100%"
    const from = going.direction === "forward" ? "100%" : "-100%"

    const out = going.node.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${away})` }],
      { duration, easing },
    )
    const drop = () => going.node.remove()
    out.finished.then(drop, drop)

    content.current.animate(
      [{ transform: `translateX(${from})` }, { transform: "translateX(0)" }],
      { duration, easing },
    )
  })

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div ref={content} className={contentClassName}>
        {children}
      </div>
    </div>
  )
}

/**
 * Gli scroll non vengono copiati insieme al DOM: senza ricopiarli, una lista
 * scorsa a metà riparte dall'inizio proprio mentre esce di scena.
 */
function copyScroll(from: HTMLElement, to: HTMLElement) {
  const originals = [from, ...from.querySelectorAll<HTMLElement>("*")]
  const copies = [to, ...to.querySelectorAll<HTMLElement>("*")]
  for (let i = 0; i < originals.length; i++) {
    const original = originals[i]
    const copy = copies[i]
    if (!original || !copy) break
    if (original.scrollTop) copy.scrollTop = original.scrollTop
    if (original.scrollLeft) copy.scrollLeft = original.scrollLeft
  }
}
