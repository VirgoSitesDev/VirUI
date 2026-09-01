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

import type { ComponentProps, CSSProperties } from "react";
import type { TransitionKind } from "../lib/transition";
import { cl } from "../lib/utils";

/**
 * @review - 2026-08-07
 * L'UNICO componente di animazione dell'app: dichiara che questo elemento è
 * "lo stesso elemento" prima e dopo il cambio di stato, così il browser lo
 * anima da solo (vedi lib/transition.ts per il meccanismo completo).
 *
 * Sostituisce Move, Resize, Fade e Shift del vecchio shell/animation.tsx. Le
 * loro differenze non esistono più:
 * - non c'è più una prop `show`: si monta e si smonta con un normale
 *   `{condizione && <Animated …>}`, l'uscita la anima il browser sulla foto
 *   dello stato precedente (era il compito di AnimatePresence);
 * - non c'è più `contentClassName`: non serve un figlio che contro-scali,
 *   perché il contenuto non viene mai stirato (vedi `.morph` in
 *   transitions.css);
 * - non c'è più il bivio `fluid`: posizione e dimensione sono la stessa
 *   animazione, e il compromesso "bordi fermi o contenuto nitido" sparisce
 *   insieme alla scala di framer.
 *
 * Resta un <div> normale: `className`, `style`, `onClick` e qualunque altra
 * prop passano dritte all'elemento. Il posizionamento sulla griglia continua
 * a viaggiare in `style` (colSpan/colStart ritornano CSSProperties, vedi
 * lib/grid.ts).
 *
 * @review
 * Due motori, scelti con `engine` (vedi AnimatedProps).
 *
 * La View Transition API — il motore storico, ancora il default — è una
 * risorsa GLOBALE: una sola transizione per documento, che fotografa l'intera
 * pagina e coinvolge ogni elemento con un `view-transition-name`. Finché in
 * un dato momento si anima una cosa sola è perfetta, e in più anima l'uscita
 * e il morphing fra due posizioni, che il CSS non può fare.
 *
 * Ma quando due `<Animated>` indipendenti si muovono insieme — due notifiche,
 * una griglia di esempi, un accordion aperto mentre arriva un avviso — entrano
 * nella stessa transizione: la guardia `running` di lib/transition.ts fa sì
 * che la seconda applichi il cambiamento SENZA animarlo, e il batching fonde
 * quelle vicine in un'unica transizione che le tronca. Da fuori sono "glitch":
 * animazioni che ogni tanto non partono o durano meno del previsto.
 *
 * Da qui `engine="css"`, che anima l'elemento per conto proprio e non ha
 * nessuna risorsa condivisa. È il default verso cui si sta migrando.
 *
 * Nome e categoria NON sono scritti direttamente in `view-transition-name`:
 * viaggiano in due variabili CSS lette dalla classe `.vt` in
 * transitions.css. Così il foglio di stile può SPEGNERE i nomi quando serve
 * — durante lo scorrimento pagina l'unico elemento animato dev'essere il
 * foglio — cosa impossibile contro uno stile inline.
 */
export interface AnimatedProps extends ComponentProps<"div"> {
    /**
     * Identità dell'elemento attraverso il cambio di stato. Deve essere unico
     * nella pagina: se lo stesso componente è montato più volte, generarlo con
     * `useTransitionName` (lib/transition.ts).
     */
    name: string;
    /** Come si anima. Vedi `TransitionKind` in lib/transition.ts. */
    kind?: TransitionKind;
    /**
     * Elemento renderizzato. Serve solo dove il ruolo semantico non è un
     * contenitore — il tasto Menu dell'Header è un <button> e deve restare
     * tale (focus da tastiera, ruolo per gli screen reader).
     */
    as?: "div" | "button";
    /**
     * Quale motore anima l'elemento.
     *
     * - `"view-transition"` (default ATTUALE) — View Transition API. Anima
     *   anche l'uscita e il morphing fra due posizioni, ma è una risorsa
     *   GLOBALE: ne esiste una sola per documento, fotografa l'intera pagina e
     *   coinvolge ogni elemento che abbia un `view-transition-name`. Due
     *   `<Animated>` che si muovono insieme in punti diversi dell'app finiscono
     *   nella stessa transizione, e una delle due viene troncata o saltata.
     * - `"css"` — animazione CSS locale all'elemento (`translate`/`opacity`,
     *   entrambe sul compositore). Ogni elemento è indipendente: nessun limite
     *   a quante ne girino insieme, nessuna interferenza. Non anima l'uscita,
     *   perché su un elemento smontato non resta niente da animare.
     *
     * @deprecated Il default cambierà a `"css"` in una versione futura, perché
     * `"view-transition"` fa interferire fra loro animazioni indipendenti.
     * Passa il valore in modo esplicito: `engine="view-transition"` per tenere
     * il comportamento attuale, `engine="css"` per quello nuovo.
     */
    engine?: AnimationEngine;
}

export type AnimationEngine = "view-transition" | "css";

/**
 * @review
 * L'avviso di deprecazione del default, emesso UNA volta per processo e solo
 * in sviluppo.
 *
 * Non per punto d'uso: `Animated` si monta di continuo (ogni notifica, ogni
 * accordion), e un avviso per istanza renderebbe la console illeggibile —
 * quindi verrebbe silenziato, che è il contrario dello scopo. Non in
 * produzione: chi legge quella console non è chi può cambiare il codice.
 */
let engineWarned = false;

function warnDefaultEngine() {
    if (engineWarned || process.env.NODE_ENV === "production") return;
    engineWarned = true;

    console.warn(
        "[@virgositesdev/ui] <Animated> senza `engine`: il default è oggi " +
        '"view-transition" ma cambierà a "css" in una versione futura.\n' +
        "Motivo: di view transition ne esiste UNA per documento, quindi due " +
        "<Animated> che si animano insieme si troncano a vicenda.\n" +
        'Indica il motore esplicitamente: engine="view-transition" per tenere ' +
        'il comportamento attuale, engine="css" per quello nuovo.'
    );
}

/**
 * @param name string - unique View Transition identity, see `AnimatedProps.name` above
 * @param kind `TransitionKind`? - how it animates, default `"morph"`
 * @param as `"div" | "button"`? - rendered tag, default `"div"`
 * @param engine `"view-transition" | "css"`? - animation engine, default `"view-transition"` (will become `"css"`, pass it explicitly)
 * @param ...rest the rest of `AnimatedProps` (`className`, `style`, and any other `<div>`/`<button>` prop) is forwarded to the rendered element
 * @returns `React.ReactNode`
 */
export function Animated({ name, kind = "morph", as = "div", engine, className, style, ...rest }: AnimatedProps) {
    if (engine === undefined) warnDefaultEngine();
    const resolvedEngine = engine ?? "view-transition";
    /**
     * JSX con un tag di tipo unione non tipizza: le prop di <div> e <button>
     * verrebbero intersecate invece che unite. Le due varianti accettano
     * comunque le stesse prop che passiamo (className, style, onClick, data-*),
     * quindi si restringe il tipo qui e si tiene l'unione nella prop pubblica.
     */
    const Tag = as as "div";
    /**
     * La categoria finisce ANCHE in una classe (`vt-morph`, `vt-page`, …):
     * `view-transition-class` seleziona i pseudo-elementi dell'animazione, ma
     * non è raggiungibile da un selettore sull'albero del documento — e
     * transitions.css ha bisogno proprio di quello per spegnere i nomi di
     * tutti tranne il foglio durante lo scorrimento pagina.
     */
    /**
     * Col motore CSS il `view-transition-name` NON va messo: basterebbe la sua
     * presenza per far entrare l'elemento in qualunque view transition aperta
     * altrove nella pagina — cioè esattamente l'interferenza da cui questo
     * motore esiste per scappare. Restano le classi, che qui pilotano
     * l'animazione locale (`.vt-css` in transitions.css).
     *
     * L'animazione parte al mount dell'elemento: è il montaggio a farla
     * scattare, esattamente come `{condizione && <Animated …>}` è già il modo
     * in cui si usa il componente. Un elemento che resta montato e cambia solo
     * contenuto non si rianima — se serve, si smonta con una `key` diversa dal
     * chiamante, che è il gesto normale in React.
     */
    if (resolvedEngine === "css") {
        return (
            <Tag
                {...rest}
                className={cl("vt-css", `vt-${kind}`, className)}
                style={style}
            />
        );
    }

    return (
        <Tag
            {...rest}
            className={cl("vt", `vt-${kind}`, className)}
            style={{ ...style, "--vt-name": name, "--vt-kind": kind } as CSSProperties}
        />
    );
}
