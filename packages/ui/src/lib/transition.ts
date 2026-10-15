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

import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

/**
 * MOTORE UNICO delle animazioni dell'app, riscritto: si anima il DOM VIVO.
 *
 * Cosa c'era prima e perché è stato buttato: la View Transition API. E'
 * document-level - per tutta la durata sostituisce la pagina viva con delle
 * fotografie, e mentre aspetta (la callback che attendeva la pagina nuova, fino
 * a un secondo) SOSPENDE il rendering. Va benissimo quando una schermata
 * sostituisce l'altra e nient'altro si muove; ma il paradigma di quest'app è
 * "gli elementi comuni si muovono, le pagine scorrono", quindi Header, sidebar,
 * pannelli e preview vogliono animarsi da VIVI proprio mentre la pagina scorre.
 * I due modelli non si sincronizzano: le transizioni CSS partivano e si
 * consumavano a schermo fermo, e si vedeva solo lo scatto finale.
 *
 * Come si anima adesso, in ordine di preferenza:
 *
 * 1. **Chi resta montato** (Header, pannello del menu, colonne che cambiano
 *    larghezza): transizioni CSS normali. Costano zero e non hanno bisogno di
 *    nessun coordinamento - vedi `Slot` e `SLIDE` in components/motion.tsx.
 * 2. **Chi viene SOSTITUITO** (il foglio di pagina, il file in preview): non
 *    c'è niente su cui il CSS possa interpolare, perché l'uscente viene
 *    smontato. Serve tenerne una copia: `Swap` (components/motion.tsx) clona
 *    l'uscente PRIMA che sparisca e lo fa scorrere via mentre il nuovo entra.
 *
 * Non c'è un terzo caso, e non c'è più nessuna "apertura di transizione": un
 * setState è un setState. Chi si anima lo dichiara dove vive, in CSS.
 */

/** Verso dello scorrimento, nell'ordine spaziale del registro delle pagine. */
export type SlideDirection = "forward" | "back"

/**
 * Durata ed easing UNICI dell'app, letti dalle variabili di
 * stylesheets/transitions.css invece di essere ricopiati: le animazioni in JS
 * (gli scorrimenti di `Swap`) e quelle in CSS (tutto il resto) restano
 * coordinate perché leggono lo stesso numero.
 */
export function motionTiming(): { duration: number; easing: string } {
  if (typeof document === "undefined") return { duration: 600, easing: "ease" }
  const style = getComputedStyle(document.documentElement)
  const raw = style.getPropertyValue("--motion-duration").trim()
  const duration = raw.endsWith("ms")
    ? parseFloat(raw)
    : raw.endsWith("s")
      ? parseFloat(raw) * 1000
      : NaN
  return {
    duration: Number.isFinite(duration) ? duration : 600,
    easing: style.getPropertyValue("--motion-ease").trim() || "ease",
  }
}

/* ========================================================================
   NAVIGAZIONE IN VOLO
   ======================================================================== */

/**
 * @review - 2026-09-03
 * Una navigazione è stata chiesta ma la pagina nuova non è ancora arrivata.
 *
 * Serve a una cosa sola, ed è la sincronia: un click di sezione nell'Header
 * cambia SUBITO uno stato locale, ma la pagina arriva dal server più tardi. Se
 * l'Header si muovesse subito, i suoi box scorrerebbero da soli e la pagina
 * scorrerebbe dopo - due movimenti separati per un gesto solo. Trattenendo il
 * valore fino all'arrivo (`useSettled`), partono nello stesso fotogramma.
 */
let navigating = false
const arrivalWaiters = new Set<() => void>()
let giveUp: ReturnType<typeof setTimeout> | null = null

/**
 * Rete di sicurezza: se la pagina non arriva mai (errore di rete, route
 * inesistente, una `push` che il router scarta) chi aspetta resterebbe fermo
 * per sempre - cioè l'Header non si aggiornerebbe più. Passato questo tempo si
 * procede senza scorrimento, che è l'unica cosa che si perde.
 */
const ARRIVAL_TIMEOUT = 1000

/** Chiamata da chi naviga, PRIMA di far partire la navigazione. */
export function beginNavigation(): void {
  navigating = true
  if (giveUp) clearTimeout(giveUp)
  giveUp = setTimeout(endNavigation, ARRIVAL_TIMEOUT)
}

/**
 * Chiamata dal foglio di pagina quando la pagina nuova è montata. Da qui in poi
 * tutto ciò che era in attesa si muove, insieme allo scorrimento.
 */
export function endNavigation(): void {
  navigating = false
  if (giveUp) clearTimeout(giveUp)
  giveUp = null
  const waiters = [...arrivalWaiters]
  arrivalWaiters.clear()
  for (const waiter of waiters) waiter()
}

/**
 * Lo stesso valore, ma trattenuto finché una navigazione è in volo: quando la
 * pagina nuova arriva, il valore passa e la transizione CSS di chi lo usa parte
 * insieme allo scorrimento del foglio.
 *
 * Senza navigazioni in volo non trattiene niente.
 */
export function useSettled<T>(value: T): T {
  const [settled, setSettled] = useState(value)
  /** Fra l'attesa e l'arrivo possono arrivarne altri: vale l'ultimo. */
  const latest = useRef(value)
  latest.current = value

  useEffect(() => {
    if (!navigating) {
      setSettled(value)
      return
    }
    const apply = () => setSettled(latest.current)
    arrivalWaiters.add(apply)
    return () => {
      arrivalWaiters.delete(apply)
    }
  }, [value])

  return settled
}

/* ========================================================================
   SOSTITUZIONE DI CONTENUTO
   ========================================================================

   Sta in components/motion.tsx (`Swap`), perché è un componente: due contenuti
   che si danno il cambio scorrendo - il foglio di pagina alla navigazione, il
   file nella preview alle frecce. E' l'unico caso che ha bisogno di codice, e il
   motivo è che l'uscente viene SMONTATO: non c'è niente su cui il CSS possa
   interpolare, quindi va tenuta una copia. */

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Transizione già in volo: dura dall'apertura alla fine delle animazioni. */
let running = false

/**
 * Aggiornamenti raccolti nel giro corrente, in attesa di partire INSIEME.
 * Una navigazione è stata chiesta ma la pagina nuova non è ancora arrivata.
 *
 * Serve perché un solo gesto scrive quasi sempre più stati: un click di sezione
 * nell'Header ne scrive quattro di fila (sezione selezionata, dettagli chiusi,
 * menu chiuso, navigazione). Senza raccoglierli, il primo apriva la transizione
 * e gli altri la trovavano occupata: la navigazione - che è l'ultima della fila
 * - finiva applicata SENZA animazione, e il foglio di pagina scattava da una
 * parte all'altra qualunque durata si scrivesse in transitions.css.
 *
 * La raccolta si chiude in un microtask, cioè appena il gestore dell'evento ha
 * finito. E' sicuro perché nessuno degli aggiornamenti è ancora stato applicato:
 * sono tutti funzioni in attesa, e vengono eseguite dentro la callback della
 * transizione, dopo che il browser ha scattato la prima foto. Se invece li si
 * applicasse subito, React potrebbe commitare prima dello scatto e la foto
 * "vecchia" sarebbe già quella nuova.
 * Serve a una cosa sola, ed è la sincronia: un click di sezione nell'Header
 * cambia SUBITO uno stato locale, ma la pagina arriva dal server più tardi. Se
 * l'Header si muovesse subito, i suoi box scorrerebbero da soli e la pagina
 * scorrerebbe dopo - due movimenti separati per un gesto solo. Trattenendo il
 * valore fino all'arrivo (`useSettled`), partono nello stesso fotogramma.
 */
let batched: { updates: Array<() => void | Promise<void>>; scopes: Set<string> } | null = null

/**
 * Attributo scritto su <html> per la sola durata della transizione: è il modo
 * in cui il CSS sa CHE COSA sta succedendo (`data-transition~="page"`,
 * `~="back"`, ...). Si usa un attributo e non i "transition types" nativi
 * perché l'attributo è già impostato quando il browser scatta la PRIMA foto,
 * e transitions.css lo sfrutta per spegnere i nomi dei singoli elementi
 * durante lo scorrimento pagina.
 * Durata ed easing UNICI dell'app, letti dalle variabili di
 * stylesheets/transitions.css invece di essere ricopiati: le animazioni in JS
 * (gli scorrimenti di `Swap`) e quelle in CSS (tutto il resto) restano
 * coordinate perché leggono lo stesso numero.
 */
const SCOPE_ATTRIBUTE = "data-transition"

/**
 * Applica `update` dentro una transizione animata.
 *
 * `update` può restituire una Promise: la transizione resta in attesa e
 * scatta la seconda foto solo quando si risolve. Serve alle navigazioni, dove
 * la pagina nuova arriva dal server e non è pronta al ritorno della funzione
 * (vedi shell/page-transition.ts).
 *
 * `scopes` sono le etichette esposte al CSS via SCOPE_ATTRIBUTE. Fondendosi più
 * aggiornamenti in una transizione sola, valgono tutte insieme: il click che
 * chiude il menu e naviga porta con sé lo scope `page`, quindi vince la regola
 * dello scorrimento di pagina e il menu si chiude insieme al foglio invece di
 * animarsi per conto proprio.
 *
 * Se il browser non ha la View Transition API l'aggiornamento viene applicato
 * e basta: l'app funziona identica, senza animazione.
 * Rete di sicurezza: se la pagina non arriva mai (errore di rete, route
 * inesistente, una `push` che il router scarta) chi aspetta resterebbe fermo
 * per sempre - cioè l'Header non si aggiornerebbe più. Passato questo tempo si
 * procede senza scorrimento, che è l'unica cosa che si perde.
 */
export function animate(update: () => void | Promise<void>, ...scopes: string[]): void {
  const root = typeof document === "undefined" ? null : document.documentElement

  /**
   * Con una transizione già in volo l'aggiornamento viene applicato e basta.
   * Aprirne una seconda farebbe SALTARE la prima, cioè uno scatto a metà
   * movimento, e succederebbe di continuo: una pagina che si monta esegue i
   * propri effect (la lista lavori azzera il lavoro selezionato, l'header
   * chiude il menu) proprio mentre lo scorrimento che l'ha portata in scena
   * sta ancora animando. Quelli sono aggiornamenti di un ALTRO giro, non del
   * gesto corrente, quindi non hanno nulla da fondere.
   */
  if (!root || typeof document.startViewTransition !== "function" || running) {
    void update()
    return
  }

  if (batched) {
    batched.updates.push(update)
    for (const scope of scopes) batched.scopes.add(scope)
    return
  }

  batched = { updates: [update], scopes: new Set(scopes) }
  queueMicrotask(() => start(root))
}

function start(root: HTMLElement) {
  if (!batched) return
  const { updates, scopes } = batched
  batched = null

  running = true
  if (scopes.size > 0) root.setAttribute(SCOPE_ATTRIBUTE, [...scopes].join(" "))
  const clear = () => {
    running = false
    root.removeAttribute(SCOPE_ATTRIBUTE)
  }

  const transition = document.startViewTransition(async () => {
    /**
     * flushSync è obbligatorio, non un'ottimizzazione: React di suo
     * commiterebbe gli aggiornamenti DOPO il ritorno di questa callback, e
     * il browser fotograferebbe due volte lo stesso DOM - transizione
     * vuota. Uno solo per tutti: sono scritture indipendenti dello stesso
     * gesto, e vanno viste dal browser come un unico cambiamento.
     */
    const pending = flushSync(() => updates.map((update) => update()))
    await Promise.all(pending)
  })

  /**
   * `finished` viene RIGETTATA quando la transizione viene saltata (scheda
   * portata in secondo piano, un `update` che solleva un errore): due handler
   * invece di `.finally()`, che propagherebbe il rigetto e lo lascerebbe non
   * gestito in console. Sbagliare qui non costa un avviso e basta - è `clear`
   * a rimettere `running` a false, quindi da lì in poi non si animerebbe più
   * niente.
   */
  transition.finished.then(clear, clear)
}
