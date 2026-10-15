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

"use client";

import { Motion } from "./motion";
import { Notification } from "./notification";
import { dismiss, useNotifications } from "../lib/notifications";

/**
 * @review - 2026-09-03
 * Il POSTO delle notifiche nella riga dell'Header, e la messa in fila dei due
 * movimenti che lo riguardano.
 *
 * La sequenza chiesta, e il motivo per cui è una sequenza e non un movimento
 * solo: la notifica non ha spazio dove entrare finché il box alla sua sinistra
 * non gliel'ha lasciato. Quindi
 *
 *   entrata:  il posto si allarga -> poi la notifica scende dall'alto
 *   uscita:   la notifica risale -> poi il posto si richiude
 *
 * Le due fasi non si sovrappongono mai, e ognuna dura una `--motion-duration`.
 *
 * Come sono messe in fila, che è la parte da non rifare a mano ogni volta:
 *
 * - in ENTRATA non c'è niente da dichiarare: la notifica sta DENTRO questo
 *   posto, e `Motion` fa aspettare da sé chi si trova dentro uno spazio che si
 *   sta ancora aprendo. Ed è una `animation` con fill `both`, quindi durante
 *   l'attesa sta già sopra il bordo invece di stare ferma al suo posto in
 *   bella vista;
 * - in USCITA, di nuovo niente: la notifica
 *   resta nella lista fino a uscita FINITA (si toglie da sola in `onRest`,
 *   vedi notification.tsx), quindi `items.length` diventa zero - e il posto
 *   comincia a chiudersi - esattamente quando lei ha finito di andarsene.
 *
 * Il box alla sinistra non deve fare niente: si stringe perché è lui a
 * prendersi lo spazio libero della riga (`grow`), e il flusso flex lo aggiorna
 * a ogni fotogramma mentre questa larghezza cresce.
 *
 * `span={2}` non è una scelta estetica ma il motivo per cui quel box si
 * muove BENE. Uno spazio senza larghezza dichiarata si apre sulla misura
 * naturale del contenuto, e lì la traccia `0fr -> 1fr` non dà ai vicini una
 * progressione lineare: il grid container è dimensionato sul contenuto, quindi
 * la traccia prende quasi subito tutta la sua misura e i vicini SCATTANO fino
 * a un passo dalla fine, per poi finire in scioltezza. Con una larghezza
 * dichiarata si interpolano due lunghezze - zero e due colonne - e il
 * movimento è lineare per tutti.
 *
 * Il contenitore è la LIVE REGION degli annunci: `role="status"` +
 * `aria-live="polite"` su un nodo che esiste sempre, anche vuoto. Una region
 * che nasce col testo già dentro non viene osservata da nessuno nel momento in
 * cui il testo compare, quindi non verrebbe annunciata.
 *
 * @review - 2026-09-22
 * Portata da Wezy: lo slot passa dal `div` + `empty:absolute` al `Motion` con
 * `open={items.length > 0}`, che apre e chiude la traccia della griglia con la
 * stessa animazione del resto (motore CSS-only, vedi lib/transition.ts). La
 * live region resta sul nodo interno, montato sempre.
 */
export interface NotificationProviderProps {
    /**
     * Posizione e larghezza dello slot, dentro il contenitore in cui lo monti.
     * Le notifiche sono `w-full`, quindi è qui che si decide quanto sono
     * larghe: senza, lo slot si dimensiona sul contenuto e cambia larghezza da
     * una notifica all'altra (il titolo è `text-nowrap`).
     */
    className?: string
}

/**
 * Mounts and owns every notification of the app, see the note above. Mount it
 * ONCE, in the app shell, exactly where notifications should appear: it sits in
 * the normal flow and pushes its siblings. Then show a notification with
 * `notify()` (lib/notifications.ts), from anywhere.
 * @param className string? - position and width of the slot, see `NotificationProviderProps.className` above
 * @example
 *  // in the app shell, once, in the slot where they belong
 *  <header className="flex flex-row items-center gap-[16px]">
 *      <Logo />
 *      <NotificationProvider className="ml-auto w-[380px]" />
 *      <UserMenu />
 *  </header>
 *
 *  // anywhere, even outside React
 *  notify({ title: "Saved" });
 * @returns `React.ReactNode`
 */
export function NotificationProvider({ className }: NotificationProviderProps) {
    const items = useNotifications();

    return (
        <Motion grow space="x" open={items.length > 0} span={2} height="100%" className={className}>
            <div role="status" aria-live="polite" className="flex flex-col w-full h-full gap-[8px]">
                {items.map((item) => (
                    <Notification key={item.id} {...item} onEnd={() => dismiss(item.id)} />
                ))}
            </div>
        </Motion>
    );
}