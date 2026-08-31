/**
 * @copyright © 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

"use client";

import { Notification } from "./notification";
import { dismiss, useNotifications } from "../lib/notifications";
import { cl } from "../lib/utils";

/**
 * @review - 2026-08-31
 * Il posto in cui vivono TUTTE le notifiche dell'app: si monta una volta sola
 * nel guscio, e da lì in poi mostrarne una è `notify()` (lib/notifications.ts)
 * da qualunque punto del codice.
 *
 * Esiste per le due cose che la singola notifica non può sapere: chi ha sopra
 * e sotto, e la live region.
 *
 * ── Perché la live region sta QUI e non sulla notifica ──────────────────────
 * Perché deve essere già nel DOM, e vuota, PRIMA che arrivi il testo. Una
 * region inserita con il contenuto già dentro viene annunciata in modo
 * inaffidabile: gli screen reader leggono le MUTAZIONI di una region che
 * stavano osservando, e una region appena nata non era osservata da nessuno.
 * Montata una volta sola nel guscio, questa è sempre lì: quando `notify()`
 * aggiunge un elemento, per la tecnologia assistiva è un cambiamento dentro
 * una region viva, che è il caso che funziona. Di conseguenza `role="status"`
 * è sparito dalla singola Notification: lasciarcelo darebbe live region
 * annidate, e l'annuncio doppio o perso.
 *
 * È anche il motivo per cui questo componente va montato in una parte del
 * guscio che SOPRAVVIVE alla navigazione. Dentro una pagina la region si
 * smonterebbe e rimonterebbe a ogni cambio di rotta, cioè non sarebbe
 * persistente, cioè saremmo di nuovo al caso che non funziona.
 *
 * `polite` e non `assertive` perché una notifica non interrompe: aspetta che
 * chi legge abbia finito la frase in corso.
 *
 * ── Dove compaiono le notifiche lo decide chi monta ─────────────────────────
 * Qui dentro non c'è nessun `fixed`, e non è una dimenticanza. Le notifiche
 * stanno nel FLUSSO: sono un elemento come gli altri dentro il contenitore in
 * cui lo metti, e quando ne entra una i fratelli si spostano per farle posto.
 * Posizione e larghezza arrivano da `className`, come per la singola
 * Notification, che è un box `w-full` che non sa dove si trova. Sfilarle dal
 * flusso qui vorrebbe dire deciderlo per tutta l'app, e nell'app non stanno al
 * centro dello schermo ma in uno slot preciso, in riga con altri componenti.
 *
 * Perché i fratelli SCIVOLINO invece di dissolvere devono essere `<Animated>`:
 * il riassestamento avviene dentro `animate()`, ma la View Transition API muove
 * con continuità solo ciò che ha un `view-transition-name` — tutto il resto
 * finisce nella foto della radice.
 *
 * ── `empty:absolute`, cioè il gap del genitore ──────────────────────────────
 * Questo nodo c'è sempre, anche senza notifiche, perché la live region deve
 * essere persistente. Ma un figlio vuoto resta comunque un flex item, e in un
 * genitore con `gap` la sua sola presenza raddoppia lo spazio fra i vicini:
 * due gap invece di uno, con il layout che si allarga senza motivo.
 *
 * Da vuoto lo sfiliamo quindi dal flusso, e un elemento assolutamente
 * posizionato non è un flex item — la spec lo esclude dal flex layout, quindi
 * il genitore torna a vedere due figli adiacenti e un gap solo. `absolute` e
 * non `display: none` perché il nodo deve restare RENDERIZZATO: nascosto
 * sparirebbe dall'albero di accessibilità, la region smetterebbe di essere
 * osservata e torneremmo agli annunci inaffidabili. Senza offset resta al suo
 * posto statico, e comunque non dipinge niente perché è vuoto.
 *
 * `:empty` combacia con quello che fa React qui: con la lista vuota
 * `items.map()` non produce nodi, e JSX non lascia nodi di testo attorno.
 *
 * ── Perché `onEnd` e non l'auto-smontaggio ──────────────────────────────────
 * Quando la barra arriva in fondo la notifica lo DICE invece di sparire da
 * sola, e a toglierla dalla lista è `dismiss`. Così l'uscita animata e la
 * rimozione dallo stato sono un gesto solo — se la notifica si smontasse per
 * conto proprio, il suo elemento resterebbe nella lista per sempre e il
 * contenitore accumulerebbe nodi che non disegnano niente.
 *
 * `key={item.id}` è il pezzo che rende ogni notifica un'istanza NUOVA:
 * l'entrata è un effect che gira una volta, quindi due notifiche di seguito
 * devono essere due montaggi diversi. Con l'id dello store viene gratis, e
 * sparisce il contratto implicito "ricordati di passare un key diverso" che
 * prima era a carico di chi usava il componente.
 *
 * ── Perché "Provider" senza un Context ──────────────────────────────────────
 * Il nome dice il RUOLO, che è quello di un provider: si monta una volta in
 * cima all'app ed è ciò che rende disponibile la funzionalità a tutto il
 * resto. Che sotto non ci sia un `createContext` ma uno store a modulo è un
 * dettaglio di implementazione, ed è anzi un vantaggio (vedi
 * lib/notifications.ts): `notify()` funziona anche dove un Context non si
 * potrebbe leggere. Per la stessa ragione non prende `children`: non avvolge
 * niente, sta nello slot in cui vuoi le notifiche, non attorno all'albero.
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
 * `client component` Mounts and owns every notification of the app, see the
 * note above. Mount it ONCE, in the app shell, exactly where notifications
 * should appear: it sits in the normal flow and pushes its siblings. Then show
 * a notification with `notify()` (lib/notifications.ts), from anywhere.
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
        <div
            role="status"
            aria-live="polite"
            className={cl("flex flex-col gap-[8px] empty:absolute", className)}
        >
            {items.map((item) => (
                <Notification key={item.id} {...item} onEnd={() => dismiss(item.id)} />
            ))}
        </div>
    );
}
