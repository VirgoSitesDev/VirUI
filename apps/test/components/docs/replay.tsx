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
 * Marca la tela che sta animando, per la sola durata del replay: è ciò che
 * riaccende i `view-transition-name` al suo interno.
 */
const REPLAYING_ATTRIBUTE = "data-replaying"

/**
 * Marca OGNI tela, sempre. Dentro un'anteprima i nomi di transizione sono
 * spenti di default, e solo la tela che rianima li riaccende: senza questo
 * marcatore la regola non saprebbe dove smettere di valere, e spegnerebbe le
 * animazioni del resto dell'applicazione. Le due regole stanno in
 * app/globals.css.
 */
const STAGE_ATTRIBUTE = "data-preview-stage"

/**
 * Quanto dura un replay dall'avvio alla fine: `--vt-duration` di
 * transitions.css è 600ms, più un margine per l'avvio. Serve a due cose — per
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
 * `Animated` non anima al mount: usa la View Transition API, che anima il
 * passaggio FRA due stati del DOM (vedi packages/ui/src/lib/transition.ts).
 * Rimontare e basta farebbe ricomparire il contenuto di scatto — quindi il
 * replay smonta i figli e li rimonta dentro `animate()`, che è la stessa
 * funzione con cui l'app vera avvia le sue transizioni. Quello che si vede
 * qui è quindi il movimento vero, non una sua imitazione.
 *
 * I due passaggi sono separati da un frame: dentro una sola view transition
 * smontare e rimontare si annullerebbe (per il browser nulla è cambiato).
 */
/**
 * Il provider avvolge TUTTO il riquadro, non solo la tela: il tasto sta
 * nell'header dei tab e la tela nel corpo, e se il provider partisse dalla
 * tela il tasto resterebbe fuori dal contesto — leggerebbe `null` e non si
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
   * rianimare più celle che usano `engine="view-transition"`.
   */
  replayOnHover?: boolean
  /**
   * Millisecondi fra un replay e il successivo; `0` (default) = nessun loop.
   *
   * @review
   * Il loop è tornato possibile solo grazie a `engine="css"`. Con il motore
   * View Transition non poteva funzionare: di transizione ne esiste UNA per
   * documento, quindi fra più celle in loop la prima apriva la transizione e le
   * altre — per la guardia `running` di animate() — rimontavano di scatto,
   * oppure venivano fuse dal batching e si vedevano troncate. Da fuori: "se ne
   * anima una a caso" e "durano meno del tempo indicato".
   *
   * Con il motore CSS ogni elemento anima per conto proprio, senza risorse
   * condivise, e più loop simultanei convivono senza interferenze. Su una cella
   * `engine="view-transition"` il difetto tornerebbe: lì si usa `replayOnHover`.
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
   * Perché serve marcare la tela prima di animare.
   *
   * `startViewTransition` fotografa l'INTERO documento, e ogni `Animated` della
   * pagina tiene il proprio `view-transition-name` sempre acceso (`.vt` in
   * transitions.css). Senza precauzioni, il replay di una cella animava anche
   * tutti gli altri `Animated` in pagina — il `<Preview>` in cima si rigiocava
   * a ogni ciclo della griglia sotto.
   *
   * Peggiorato dal batching di `animate()`: gli aggiornamenti che cadono nello
   * stesso microtask si fondono in una transizione sola, quindi più celle in
   * loop finivano per animarsi insieme.
   *
   * Il rimedio è quello che il design system usa già per `carousel`: un
   * attributo sul <html> per la durata della transizione, e una regola CSS che
   * spegne i nomi di tutto ciò che non sta dentro la tela marcata. Si spegne
   * per esclusione (`:not()`) invece di accendere per inclusione, perché i nomi
   * sono accesi di default e vanno tolti a chi non partecipa.
   */
  const replay = React.useCallback(() => {
    // Un replay già in corso non si interrompe: riaprirne uno lo farebbe
    // saltare a metà movimento (è la stessa ragione della guardia `running`
    // dentro animate()). Rientrare con l'hover mentre l'animazione gira è
    // normale, e va semplicemente ignorato.
    if (busy.current) return
    busy.current = true

    /**
     * @review
     * Il motore lo si legge dal DOM PRIMA di smontare, perché dopo non c'è più
     * niente da leggere. `engine="css"` mette `.vt-css` sull'elemento e NON gli
     * dà un `view-transition-name`; `engine="view-transition"` mette `.vt`.
     *
     * Serve saperlo perché i due motori si rianimano in modi diversi, e
     * confonderli è il bug per cui questa distinzione esiste: una tela `css` in
     * `autoReplay` chiamava `animate()` — cioè apriva una view transition di
     * DOCUMENTO — pur non avendone alcun bisogno, e quella transizione
     * fotografava anche le altre anteprime della pagina. Una `<Preview>` con il
     * tasto replay, ferma in cima, si rigiocava da sola a ogni giro della
     * griglia sotto, e a volte tronca a metà perché la transizione seguente
     * saltava quella in corso.
     *
     * Il marcatore `data-replaying` non poteva bastare: spegne i nomi degli
     * ALTRI, ma la transizione veniva comunque aperta, e mentre `busy` è alzato
     * su una tela le altre restano libere di aprirne di proprie, sovrapposte.
     * La cura è non aprirla affatto quando non serve.
     */
    const usesViewTransition = !!stage.current?.querySelector(".vt")

    setMounted(false)

    requestAnimationFrame(() => {
      /**
       * Con il motore CSS il replay è il semplice rimontaggio: `.vt-css` anima
       * al mount, ogni elemento per conto proprio. Niente `animate()`, niente
       * marcatore — non c'è nessuna transizione condivisa da cui isolarsi, e
       * più tele in loop convivono senza toccarsi.
       */
      if (!usesViewTransition) {
        setRun((previous) => previous + 1)
        setMounted(true)

        window.setTimeout(() => {
          busy.current = false
        }, REPLAY_PERIOD_MS)
        return
      }

      // Solo la tela: i nomi dentro un'anteprima sono spenti di default, e
      // questo marcatore è ciò che riaccende i PROPRI per la durata del giro.
      // Niente marcatore su <html> — non c'è più niente da spegnere per
      // esclusione, ci pensa il default.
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
   * corto dei 600ms di `--vt-duration` — `autoReplay={200}` — ritenterebbe il
   * replay mentre l'animazione è ancora in corso, la guardia `busy` lo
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
