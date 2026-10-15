"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { animate } from "@virgositesdev/ui/lib/transition"

import { Button } from "@virgositesdev/ui/components/button"

/**
 * Il tasto sta nell'header del riquadro e il contenuto animato nel corpo:
 * sono due rami diversi dell'albero, quindi lo stato viaggia in un contesto
 * invece che come prop.
 */
/**
 * Marca la tela che sta animando, per la sola durata del replay. Con il motore
 * attuale (Motion, CSS-only) il marcatore non serve a nulla - Motion non usa
 * `view-transition-name` - ma il codice lo tocca ancora per i demo legacy che
 * dentro la tela hanno `.vt`.
 */
const REPLAYING_ATTRIBUTE = "data-replaying"

/**
 * Marca OGNI tela, sempre. E' il perimetro dentro cui un replay può agire: il
 * marcatore riaccende (o spegne) soltanto ciò che è qui dentro, senza toccare
 * le animazioni del resto della pagina. La regola vera sta in app/globals.css.
 */
const STAGE_ATTRIBUTE = "data-preview-stage"

/**
 * Quanto dura un replay dall'avvio alla fine: `--motion-duration` di
 * transitions.css è 600ms, più un margine per l'avvio. Serve a due cose - per
 * quanto tenere il marcatore (va tolto, o resterebbe spento il resto della
 * pagina) e da quanto tempo un giro occupa, per calcolare il ritmo di un loop.
 */
export const REPLAY_PERIOD_MS = 900

type ReplayState = {
  replay: () => void
  /** Cambia a ogni replay: è la `key` che forza il rimontaggio dei figli. */
  run: number
  mounted: boolean
}

const ReplayContext = React.createContext<ReplayState | null>(null)

/**
 * Il battito condiviso da una griglia di celle.
 *
 * Un timer per cella non le terrebbe mai allineate: partono in momenti
 * leggermente diversi e ognuna deriva per conto suo, quindi dopo qualche giro
 * la griglia sembra sfilacciata. Con un solo contatore che cresce, tutte le
 * celle iscritte rianimano sullo stesso tick.
 *
 * `null` quando nessuno fa da metronomo: la cella allora usa il proprio timer,
 * se le è stato chiesto.
 */
const BeatContext = React.createContext<number | null>(null)

/**
 * Vero se un `<ReplayBeat>` sta scandendo il tempo più in alto nell'albero.
 * Serve alle celle per capire che devono montare lo scope anche senza che a
 * loro sia stato chiesto un `autoReplay` proprio.
 */
export function useHasBeat() {
  return React.useContext(BeatContext) !== null
}

/**
 * Il metronomo: emette un battito ogni `interval` ms e non renderizza nulla di
 * suo. Lo monta `Variants` una volta sola per griglia.
 */
export function ReplayBeat({
  interval,
  children,
}: {
  interval: number
  children: React.ReactNode
}) {
  const [beat, setBeat] = React.useState(0)

  React.useEffect(() => {
    if (!interval) return

    let timer: ReturnType<typeof setInterval> | undefined

    const stop = () => {
      if (timer) clearInterval(timer)
      timer = undefined
    }
    // Fermo quando la scheda non è visibile: le animazioni non girano in
    // background, e al rientro si vedrebbe solo l'ultimo scatto arretrato.
    const sync = () => {
      stop()
      if (document.visibilityState === "visible") {
        timer = setInterval(() => setBeat((previous) => previous + 1), interval)
      }
    }

    sync()
    document.addEventListener("visibilitychange", sync)

    return () => {
      stop()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [interval])

  return <BeatContext.Provider value={beat}>{children}</BeatContext.Provider>
}

/**
 * Il tasto "replay" delle anteprime animate.
 *
 * Con il motore attuale (Motion, CSS-only) non c'è nessuna transizione di
 * documento: ogni elemento anima per conto proprio, e il replay è un semplice
 * rimontaggio (cambia la `key` dei figli e il componente riparte da capo).
 * Quello che si vede qui è quindi il movimento vero, non una sua imitazione.
 *
 * Il codice sotto conserva ancora la strada della View Transition API per i
 * demo che usano la vecchia classe `.vt`: li si riconosce leggendo il DOM
 * prima di smontare, e li si riavvolge con `animate()`. E' un retaggio: il
 * motore attuale non ne ha bisogno, ma una tela legacy che lo rivuole deve
 * poterlo usare.
 */
/**
 * Il provider avvolge TUTTO il riquadro, non solo la tela: il tasto sta
 * nell'header dei tab e la tela nel corpo, e se il provider partisse dalla
 * tela il tasto resterebbe fuori dal contesto - leggerebbe `null` e non si
 * disegnerebbe affatto.
 */
export function ReplayScope({
  children,
  replayOnHover = false,
  autoReplay = 0,
}: {
  children: React.ReactNode
  /**
   * Rianima quando il puntatore entra nella tela. Il puntatore è uno solo,
   * quindi non fa mai partire due animazioni insieme: è l'unico modo sicuro di
   * rianimare più celle che fanno replay contemporaneamente.
   */
  replayOnHover?: boolean
  /**
   * Millisecondi fra un replay e il successivo; `0` (default) = nessun loop.
   *
   * @review
   * Il loop convive con tante celle grazie al motore attuale: CSS-only, ogni
   * elemento anima per conto proprio, senza risorse condivise, e più loop
   * simultanei non si toccano. L'unica risorsa contesa qui è il `busy` della
   * singola tela.
   */
  autoReplay?: number
}) {
  const [run, setRun] = React.useState(0)
  const [mounted, setMounted] = React.useState(true)
  const stage = React.useRef<HTMLDivElement>(null)
  const busy = React.useRef(false)
  const beat = React.useContext(BeatContext)

  /**
   * @review
   * Perché serviva marcare la tela prima di animare.
   *
   * Con la View Transition API il replay isolava la tela dalla pagina: senza
   * la marcatura, `startViewTransition` fotografava TUTTO il documento e ogni
   * `Animated` in pagina con un `view-transition-name` acceso (`.vt` in
   * transitions.css) si rigiocava a ogni giro della griglia.
   *
   * Con il motore attuale (Motion, CSS-only) non c'è nessuna transizione di
   * documento da cui isolarsi: il marcatore resta solo come perimetro dei
   * demo legacy che usano `.vt`, ed è il motivo per cui il codice qui sotto
   * lo tocca ancora. Il motore nuovo non ne ha bisogno.
   */
  const replay = React.useCallback(() => {
    // Un replay già in corso non si interrompe: riaprirne uno lo farebbe
    // saltare a metà movimento. Rientrare con l'hover mentre l'animazione
    // gira è normale, e va semplicemente ignorato.
    if (busy.current) return
    busy.current = true

    /**
     * @review
     * Il motore lo si legge dal DOM PRIMA di smontare, perché dopo non c'è più
     * niente da leggere. La vecchia classe `.vt` segnala i demo della View
     * Transition API; chi la porta anima al rimontaggio con `animate()`, il
     * resto - il motore attuale - rimonta e basta.
     *
     * La distinzione esiste perché i due mondi si rianimano in modo diverso, e
     * confonderli era il bug: una tela del motore nuovo in `autoReplay` apriva
     * una view transition di DOCUMENTO pur non avendone alcun bisogno, e quella
     * transizione fotografava anche le altre anteprime della pagina. Una
     * `<Preview>` con il tasto replay, ferma in cima, si rigiocava da sola a
     * ogni giro della griglia sotto. La cura è non aprire la transizione quando
     * non serve: oggi non serve quasi mai.
     */
    const usesViewTransition = !!stage.current?.querySelector(".vt")

    setMounted(false)

    requestAnimationFrame(() => {
      /**
       * Con il motore attuale il replay è il semplice rimontaggio: `Motion`
       * anima le sue classi e la `key` nuova lo fa ripartire da capo, senza
       * niente di condiviso - più tele in loop convivono senza toccarsi.
       */
      if (!usesViewTransition) {
        setRun((previous) => previous + 1)
        setMounted(true)

        window.setTimeout(() => {
          busy.current = false
        }, REPLAY_PERIOD_MS)
        return
      }

      // Solo la tela (demo legacy `.vt`): il marcatore è ciò che riaccende i
      // propri nomi di transizione per la durata del giro. Per il motore
      // attuale non serve, ed è il motivo per cui qui `busy` si riabbassa e
      // basta.
      stage.current?.setAttribute(REPLAYING_ATTRIBUTE, "")

      animate(() => {
        setRun((previous) => previous + 1)
        setMounted(true)
      })

      // La pulizia dopo che la transizione è partita e conclusa: `animate` non
      // espone la promise, quindi ci si appoggia al giro successivo di eventi.
      window.setTimeout(() => {
        stage.current?.removeAttribute(REPLAYING_ATTRIBUTE)
        busy.current = false
      }, REPLAY_PERIOD_MS)
    })
  }, [])

  /**
   * Il loop si ferma quando la scheda non è visibile e riparte al ritorno: le
   * animazioni non girano in background, quindi un timer cieco accumulerebbe
   * repliche mai viste e al rientro si vedrebbe uno scatto.
   *
   * `autoReplay` è la PAUSA fra un giro e il successivo, non il periodo totale:
   * l'intervallo la somma alla durata dell'animazione. Altrimenti un valore più
   * corto dei 600ms di `--motion-duration` - `autoReplay={200}` - ritenterebbe
   * il replay mentre l'animazione è ancora in corso, la guardia `busy` lo
   * scarterebbe, e il loop si vedrebbe a scatti invece che a ritmo.
   */
  React.useEffect(() => {
    // Con un metronomo sopra (una griglia `<Variants autoReplay>`) il timer
    // locale non serve: ci pensa l'effect del battito, qui sotto.
    if (!autoReplay || beat !== null) return

    let timer: ReturnType<typeof setInterval> | undefined
    const period = REPLAY_PERIOD_MS + autoReplay

    const stop = () => {
      if (timer) clearInterval(timer)
      timer = undefined
    }
    const sync = () => {
      stop()
      if (document.visibilityState === "visible") {
        timer = setInterval(replay, period)
      }
    }

    sync()
    document.addEventListener("visibilitychange", sync)

    return () => {
      stop()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [autoReplay, beat, replay])

  /**
   * Il battito condiviso. Si salta il valore iniziale: al mount il contenuto è
   * già stato disegnato una volta, e rianimarlo subito sarebbe uno sfarfallio.
   */
  const firstBeat = React.useRef(true)

  React.useEffect(() => {
    if (beat === null) return
    if (firstBeat.current) {
      firstBeat.current = false
      return
    }
    replay()
  }, [beat, replay])

  const value = React.useMemo(() => ({ replay, run, mounted }), [
    replay,
    run,
    mounted,
  ])

  // `display: contents` non crea un box: il <div> serve come antenato nel DOM
  // per il selettore CSS, e non tocca il layout dell'anteprima. Con l'hover
  // attivo diventa anche l'area sensibile, quindi lì il box serve davvero.
  return (
    <ReplayContext.Provider value={value}>
      <div
        {...{ [STAGE_ATTRIBUTE]: "" }}
        className={replayOnHover ? "flex h-full w-full" : "contents"}
        onPointerEnter={replayOnHover ? replay : undefined}
        ref={stage}
      >
        {children}
      </div>
    </ReplayContext.Provider>
  )
}

/**
 * La tela vera e propria: è qui che il contenuto si smonta e si rimonta, ed è
 * questo elemento a portare il marcatore che dice al CSS quale animazione
 * lasciare accesa.
 */
export function ReplayableStage({ children }: { children: React.ReactNode }) {
  const state = React.useContext(ReplayContext)

  if (!state) return <>{children}</>

  return state.mounted ? (
    <React.Fragment key={state.run}>{children}</React.Fragment>
  ) : null
}

export function ReplayButton() {
  const state = React.useContext(ReplayContext)

  if (!state) return null

  return (
    <Button
      aria-label="Riesegui l'animazione"
      className="ml-auto"
      onClick={state.replay}
      variant="icon-square"
    >
      <RotateCcwIcon className="size-3.5" />
    </Button>
  )
}
