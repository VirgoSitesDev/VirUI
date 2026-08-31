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

import { useSyncExternalStore } from "react";
import { animate } from "./transition";
import type { NotificationProps } from "../components/notification";

/*
 * Chi possiede la vita di una notifica.
 *
 * Prima era la notifica stessa: allo scadere della barra tornava `null` e
 * moriva dentro di sé, restando però montata nell'albero di chi l'aveva
 * scritta. Da lì i due difetti che questo file esiste per togliere — l'istanza
 * era monouso (`{errore && <Notification …/>}` mostrava la prima notifica e
 * poi mai più, perché `errore` restava valorizzato e l'effect di entrata era
 * già girato) e nessuno poteva sapere che se n'era andata, quindi i nodi che
 * rendevano `null` si accumulavano.
 *
 * ── Perché uno store a modulo e non un Context ──────────────────────────────
 * Perché `notify()` deve poter essere chiamata da POSTI CHE NON SONO
 * COMPONENTI: il wrapper attorno a un fetch, il `catch` di una server action,
 * un handler registrato all'avvio. Un Context si legge solo dentro un albero
 * React e sotto il suo provider; una variabile di modulo no. È la stessa
 * scelta già fatta per `animate()` in transition.ts, che per lo stesso motivo
 * è un globale di modulo e non un hook: chi scrive lo stato non è sempre un
 * componente, e non deve diventarlo per forza.
 *
 * Il ponte verso React è `useSyncExternalStore`, che è esattamente l'API
 * pensata per questo: sottoscrizione + fotografia dello stato, senza uno stato
 * React duplicato da tenere allineato a mano.
 *
 * ── Perché ogni scrittura passa da `animate()` ──────────────────────────────
 * Non è una rifinitura: è il motivo per cui l'insieme delle notifiche si
 * muove come una cosa sola. Togliendo un elemento dalla lista cambiano TRE
 * cose insieme — quella che esce, quelle rimaste sotto che risalgono, il
 * contenitore che si accorcia — e la View Transition API le anima tutte
 * perché sono lo stesso cambio di DOM fra due fotografie. Con un `setState`
 * nudo l'ultima sparirebbe di scatto e le altre salterebbero su.
 */

export interface NotificationItem extends NotificationProps {
    id: string
}

/**
 * Lista corrente. Si RIASSEGNA a ogni scrittura invece di essere mutata:
 * `useSyncExternalStore` decide se ridisegnare confrontando la fotografia
 * vecchia con la nuova per identità, quindi mutare l'array in posto non
 * verrebbe visto come un cambiamento.
 */
let items: NotificationItem[] = [];

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/**
 * Fotografia lato server, sempre la STESSA. Restituire un `[]` nuovo a ogni
 * chiamata manderebbe React in loop: ogni confronto direbbe "è cambiato".
 */
const EMPTY: NotificationItem[] = [];

let counter = 0;

/**
 * Mostra una notifica. Chiamabile da ovunque, anche fuori da React.
 *
 * Allo scadere di `duration` se ne va da sola e si toglie dalla lista: nel
 * caso normale l'id restituito si può ignorare. Serve per chiuderla prima, e
 * serve per forza con `duration: 0`, che è la notifica permanente.
 * @param item `NotificationProps` - la notifica da mostrare, come la si scriverebbe in JSX
 * @returns string - l'id da passare a `dismiss`
 * @example
 *  // se ne va da sé dopo 3s
 *  notify({ title: "Salvato" });
 *
 *  // resta finché non risponde qualcuno
 *  const id = notify({
 *      title: "Connessione persa",
 *      duration: 0,
 *      action: (dismiss) => <Button variant="secondary" onClick={dismiss}>Ok</Button>,
 *  });
 *
 *  // ...o finché non è l'app a decidere che non serve più
 *  socket.on("open", () => dismiss(id));
 */
export function notify(item: NotificationProps): string {
    const id = `notification-${++counter}`;
    animate(() => {
        items = [...items, { ...item, id }];
        emit();
    });
    return id;
}

/**
 * Toglie una notifica dalla lista, animando l'uscita.
 *
 * È l'UNICA porta d'uscita, non una alternativa allo scadere del tempo: anche
 * quando la barra arriva in fondo si finisce qui, perché è il provider a
 * chiamarla nell'`onEnd` della notifica. Chiamarla a mano vuol dire solo
 * arrivarci prima — un bottone "Ok", o l'app che si accorge che la notifica
 * non ha più senso (la connessione è tornata, il lavoro è finito). Per una
 * notifica con `duration: 0` è l'unico modo di chiuderla.
 * @param id string - l'id restituito da `notify`
 */
export function dismiss(id: string): void {
    animate(() => {
        items = items.filter((i) => i.id !== id);
        emit();
    });
}

/**
 * Le notifiche attualmente in scena. La usa `<NotificationProvider />`; nel resto
 * dell'app non serve, perché per mostrarne una basta `notify()`.
 * @returns `NotificationItem[]`
 */
export function useNotifications(): NotificationItem[] {
    return useSyncExternalStore(
        (l) => {
            listeners.add(l);
            return () => {
                listeners.delete(l);
            };
        },
        () => items,
        () => EMPTY,
    );
}
