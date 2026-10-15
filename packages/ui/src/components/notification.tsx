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

import { useState, type CSSProperties, type ReactNode } from "react"
import { Motion } from "./motion"
import { cl } from "../lib/utils"

/**
 * @review - 2026-09-03
 * La notifica è RISCRITTA QUI e non più presa da `@virgositesdev/ui`.
 *
 * Non è una scelta di stile: quella del pacchetto si anima con `<Animated
 * engine="view-transition">` e con le keyframe `vt-enter-up`/`vt-exit-up`, cioè
 * con il motore che questa app ha abbandonato (vedi lib/transition.ts). Da qui
 * discendevano due guasti veri, non estetici: ogni `notify()` apriva una View
 * Transition - schermo congelato per tutta la durata, quindi l'Header e la
 * pagina che stavano scorrendo si fermavano - e le keyframe che quel
 * componente cerca non esistono più in transitions.css, quindi l'entrata non
 * c'era comunque.
 *
 * Lo STORE resta quello del pacchetto (`notify`, `dismiss`, `useNotifications`
 * in lib/notifications.ts): è stato condiviso, non ha animazioni dentro, e
 * duplicarlo vorrebbe dire due liste separate e un `notify()` che scrive in
 * quella che nessuno guarda.
 *
 * Il ciclo di vita, in tre atti:
 *
 * 1. entra dall'alto, DOPO che lo spazio si è fatto: non c'è nessun ritardo da
 *    passare, `Motion` fa aspettare chi sta dentro uno spazio che si sta
 *    ancora aprendo - e il posto è il `Motion` del provider;
 * 2. la barra si riempie per tutta la sua vita e, arrivata in fondo, ordina
 *    l'uscita: `animationend`, non un `setTimeout` che le corre accanto;
 *    in hover e in focus la barra si ferma, e con lei il conto alla rovescia;
 * 3. esce dall'alto e SOLO ALLA FINE si smonta - `onEnd` (cioè `dismiss`)
 *    parte dal `onRest` dell'uscita. Togliersi dalla lista prima vorrebbe dire
 *    sparire di colpo: React smonterebbe il nodo e non ci sarebbe più niente
 *    da animare.
 */

/** Durata predefinita, in ms: quanto vive una notifica se non si dice altro. */
const DEFAULT_DURATION = 3000

export interface NotificationProps {
  title: string
  icon?: ReactNode
  /** Vita completa in ms, entrata e uscita comprese. `0` = permanente. */
  duration?: number
  /** Riceve `dismiss` quando è una funzione: è l'unico modo per un "Ok". */
  action?: ReactNode | ((dismiss: () => void) => ReactNode)
  /** Chiamata a uscita FINITA: è qui che il chiamante la toglie dalla lista. */
  onEnd?: () => void
}

export function Notification({
  title,
  icon,
  duration = DEFAULT_DURATION,
  action,
  onEnd,
}: NotificationProps) {
  /** Permanente: niente barra, niente conto alla rovescia, esce solo su richiesta. */
  const permanent = duration <= 0
  const [leaving, setLeaving] = useState(false)

  return (
    <Motion
      open={!leaving}
      space="none"
      entry="slide-down"
      exit="slide-up"
      onRest={leaving ? onEnd : undefined}
      className="group relative overflow-hidden flex flex-row w-full h-full items-center p-[4px] bg-virgo-gray-100 rounded-[20px]"
    >
      {/**
       * BARRA DI AVANZAMENTO. `absolute inset-0`: sta SOTTO il contenuto e
       * non è un flex item, quindi mentre avanza non sposta di un pixel il
       * titolo. Il ritaglio del riquadro le dà i bordi tondi senza
       * ridichiararli.
       *
       * `key` sulla durata: cambiando la prop il nodo si rimonta e
       * l'animazione riparte col tempo nuovo invece di proseguire col
       * vecchio. La pausa in hover e focus è CSS puro - `focus-within`
       * perché i bottoni di `action` si raggiungono in Tab, e chi ci
       * arriva da tastiera sta leggendo la notifica come chi la sorvola.
       */}
      <div
        key={duration}
        aria-hidden="true"
        onAnimationEnd={permanent ? undefined : () => setLeaving(true)}
        className={cl(
          `absolute inset-0 ${permanent ? "bg-virgo-gray-100" : "bg-virgo"}`,
          !permanent &&
            "notification-progress group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]",
        )}
        style={
          permanent ? undefined : ({ "--notification-duration": `${duration}ms` } as CSSProperties)
        }
      />
      <div className="relative flex flex-row w-full h-full gap-[14px] items-center pl-[16px] pr-[8px] py-[8px] rounded-[16px] bg-virgo-gray-100">
        {icon}
        <span className="text-nowrap font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray">
          {title}
        </span>
        {action && (
          <div className="flex flex-row items-center gap-[14px] pl-[20px] ml-auto">
            {typeof action === "function" ? action(() => setLeaving(true)) : action}
          </div>
        )}
      </div>
    </Motion>
  )
}