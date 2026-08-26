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

import { useCallback, useId, useState, type Dispatch, type SetStateAction } from "react";
import { flushSync } from "react-dom";

/**
 * @review - 2026-08-07
 * Motore UNICO delle animazioni dell'app: la View Transition API del browser.
 * Sostituisce framer-motion e i quattro componenti Move/Resize/Fade/Shift del
 * vecchio `apps/wezy/app/(app)/shell/animation.tsx`.
 *
 * Il meccanismo in tre righe:
 *
 * 1. `animate()` fa fotografare al browser il DOM com'è, applica il cambio di
 *    stato, gli fa scattare la seconda foto e interpola le due. Non c'è nulla
 *    da misurare a mano e non serve tenere in vita l'elemento che sparisce:
 *    montaggio, smontaggio, spostamento e ridimensionamento sono LO STESSO
 *    meccanismo, non quattro componenti diversi.
 * 2. `<Animated name>` (components/animated.tsx) dice al browser quali
 *    elementi delle due foto sono "lo stesso elemento".
 * 3. `stylesheets/transitions.css` dice COME si anima ogni categoria. Durata
 *    ed easing vivono lì, e solo lì.
 *
 * La regola pratica, l'unica da ricordare: se un cambiamento di stato deve
 * animarsi, il suo setter passa da qui (`useAnimatedState` per uno stato
 * nuovo, `useAnimatedSetter` per uno che esiste già in un Context). Tutto il
 * resto — direzioni, durate, dissolvenze — è CSS.
 *
 * Perché i setter e non i componenti: la View Transition API va aperta PRIMA
 * che il DOM cambi, quindi l'unico punto in cui si può agganciare è chi
 * scrive lo stato. Concentrandola lì, le pagine tornano JSX normale.
 *
 * Perché l'API del browser e non il `<ViewTransition>` di React: quel
 * componente NON esiste in React stabile (verificato su react 19.2.4 e sulla
 * copia vendorizzata in next 16.2.7 — c'è solo nel canale sperimentale, che
 * Next abilita con `experimental.viewTransition`). Adottarlo vorrebbe dire
 * legare l'intera applicazione a un React sperimentale per un'animazione.
 * Da riconsiderare quando sarà stabile: l'API del browser resterebbe sotto,
 * e cambierebbe solo questo file.
 */

/**
 * Categorie di animazione. Il valore finisce in `view-transition-class`
 * sull'elemento, e transitions.css ha una regola per ognuna: aggiungere una
 * categoria vuol dire aggiungere un valore qui e un blocco lì, niente altro.
 *
 * - `morph`  → l'elemento resta in scena e cambia posizione/dimensione. Il
 *   riquadro si muove, il contenuto NON viene stirato (vedi transitions.css).
 * - `fade`   → compare/scompare in dissolvenza, senza spostarsi.
 * - `slide-*`→ compare/scompare scorrendo dal lato indicato.
 * - `page`   → il foglio di pagina intero, che scorre in avanti o indietro
 *   secondo l'ordine spaziale del registro (shell/navigation.ts).
 * - `carousel` → contenuto che viene SOSTITUITO da un altro scorrendo di lato,
 *   come le frecce ‹ › della preview: il vecchio esce da una parte e il nuovo
 *   entra dall'altra. Diverso da `slide-*`, dove le due foto vanno dallo stesso
 *   lato perché sono un elemento che entra o esce di scena, non due contenuti
 *   che si danno il cambio. Si anima solo dentro lo scope `carousel` (vedi
 *   transitions.css) e la direzione la decide lo scope `carousel-back`.
 */
export type TransitionKind =
    | "morph"
    | "fade"
    | "slide-left"
    | "slide-right"
    | "slide-up"
    | "slide-down"
    | "carousel"
    | "page";

/**
 * Attributo scritto su <html> per la sola durata della transizione: è il modo
 * in cui il CSS sa CHE COSA sta succedendo (`data-transition~="page"`,
 * `~="back"`, …). Si usa un attributo e non i "transition types" nativi
 * perché l'attributo è già impostato quando il browser scatta la PRIMA foto,
 * e transitions.css lo sfrutta per spegnere i nomi dei singoli elementi
 * durante lo scorrimento pagina.
 */
const SCOPE_ATTRIBUTE = "data-transition";

/** Transizione già in volo: dura dall'apertura alla fine delle animazioni. */
let running = false;

/**
 * Aggiornamenti raccolti nel giro corrente, in attesa di partire INSIEME.
 *
 * Serve perché un solo gesto scrive quasi sempre più stati: un click di sezione
 * nell'Header ne scrive quattro di fila (sezione selezionata, dettagli chiusi,
 * menu chiuso, navigazione). Senza raccoglierli, il primo apriva la transizione
 * e gli altri la trovavano occupata: la navigazione — che è l'ultima della fila
 * — finiva applicata SENZA animazione, e il foglio di pagina scattava da una
 * parte all'altra qualunque durata si scrivesse in transitions.css.
 *
 * La raccolta si chiude in un microtask, cioè appena il gestore dell'evento ha
 * finito. È sicuro perché nessuno degli aggiornamenti è ancora stato applicato:
 * sono tutti funzioni in attesa, e vengono eseguite dentro la callback della
 * transizione, dopo che il browser ha scattato la prima foto. Se invece li si
 * applicasse subito, React potrebbe commitare prima dello scatto e la foto
 * "vecchia" sarebbe già quella nuova.
 */
let batched: { updates: Array<() => void | Promise<void>>; scopes: Set<string> } | null = null;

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
 */
export function animate(update: () => void | Promise<void>, ...scopes: string[]): void {
    const root = typeof document === "undefined" ? null : document.documentElement;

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
        void update();
        return;
    }

    if (batched) {
        batched.updates.push(update);
        for (const scope of scopes) batched.scopes.add(scope);
        return;
    }

    batched = { updates: [update], scopes: new Set(scopes) };
    queueMicrotask(() => start(root));
}

function start(root: HTMLElement) {
    if (!batched) return;
    const { updates, scopes } = batched;
    batched = null;

    running = true;
    if (scopes.size > 0) root.setAttribute(SCOPE_ATTRIBUTE, [...scopes].join(" "));
    const clear = () => {
        running = false;
        root.removeAttribute(SCOPE_ATTRIBUTE);
    };

    const transition = document.startViewTransition(async () => {
        /**
         * flushSync è obbligatorio, non un'ottimizzazione: React di suo
         * commiterebbe gli aggiornamenti DOPO il ritorno di questa callback, e
         * il browser fotograferebbe due volte lo stesso DOM — transizione
         * vuota. Uno solo per tutti: sono scritture indipendenti dello stesso
         * gesto, e vanno viste dal browser come un unico cambiamento.
         */
        const pending = flushSync(() => updates.map((update) => update()));
        await Promise.all(pending);
    });

    /**
     * `finished` viene RIGETTATA quando la transizione viene saltata (scheda
     * portata in secondo piano, un `update` che solleva un errore): due handler
     * invece di `.finally()`, che propagherebbe il rigetto e lo lascerebbe non
     * gestito in console. Sbagliare qui non costa un avviso e basta — è `clear`
     * a rimettere `running` a false, quindi da lì in poi non si animerebbe più
     * niente.
     */
    transition.finished.then(clear, clear);
}

/**
 * Drop-in di `useState` che anima ogni aggiornamento. Da usare per gli stati
 * che cambiano il layout; per quelli che non si vedono (testo, flag interni)
 * resta `useState`, così l'animazione non parte per niente.
 */
export function useAnimatedState<T>(initialValue: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
    const [value, setValue] = useState(initialValue);
    return [value, useAnimatedSetter(setValue)];
}

/**
 * Rende animato un setter che esiste già. È la porta d'ingresso per i Context
 * del guscio (menu, lavoro selezionato, preview): avvolgendo il setter NEL
 * PROVIDER, tutti i consumatori diventano animati senza toccarne una riga, e
 * non c'è modo di dimenticarsene in un punto solo dell'app.
 */
export function useAnimatedSetter<T>(setter: Dispatch<SetStateAction<T>>): Dispatch<SetStateAction<T>> {
    return useCallback((next: SetStateAction<T>) => animate(() => setter(next)), [setter]);
}

/**
 * Nome di transizione unico per istanza di componente, per i componenti
 * montati più volte nella stessa pagina (le sezioni della sidebar). Non è un
 * dettaglio estetico: due elementi con lo stesso `view-transition-name` fanno
 * ABORTIRE l'intera transizione, quindi smetterebbe di animarsi tutto, non
 * solo il duplicato.
 *
 * `useId` produce identificatori con caratteri (« : _) non ammessi in un
 * <custom-ident> CSS: qui vengono tolti.
 */
export function useTransitionName(prefix: string): string {
    return `${prefix}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}
