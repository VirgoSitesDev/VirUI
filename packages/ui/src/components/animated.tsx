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
}

/**
 * @param name string - unique View Transition identity, see `AnimatedProps.name` above
 * @param kind `TransitionKind`? - how it animates, default `"morph"`
 * @param as `"div" | "button"`? - rendered tag, default `"div"`
 * @param ...rest the rest of `AnimatedProps` (`className`, `style`, and any other `<div>`/`<button>` prop) is forwarded to the rendered element
 * @returns `React.ReactNode`
 */
export function Animated({ name, kind = "morph", as = "div", className, style, ...rest }: AnimatedProps) {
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
    return (
        <Tag
            {...rest}
            className={cl("vt", `vt-${kind}`, className)}
            style={{ ...style, "--vt-name": name, "--vt-kind": kind } as CSSProperties}
        />
    );
}
