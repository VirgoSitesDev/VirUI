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

import { cl } from "../lib/utils";

/**
 * @review - 2026-08-06
 * Scritta "in lavorazione": testo attraversato da una banda di luce più i tre
 * puntini di sospensione che si accendono a onda. È l'unica forma con cui l'app
 * dice "sto ancora lavorando" — sotto l'ultimo messaggio in chat e nella card
 * delle domande mentre l'agente formula la successiva — quindi vive in un
 * componente solo: due copie sarebbero andate fuori sincrono al primo ritocco.
 *
 * Perché i puntini NON stanno dentro l'elemento che shimmera: il testo dello
 * shimmer è dipinto dal `background` del suo elemento, ritagliato sui glifi
 * (`background-clip: text` + `color: transparent`). Un figlio con `opacity`
 * animata non ne verrebbe toccato — l'opacità agisce sul rendering del figlio,
 * che di suo non dipinge nulla, mentre lo sfondo lo dipinge il genitore. I
 * puntini hanno quindi un colore proprio, pari alla base del gradiente.
 */
export interface ShimmerTextProps {
    /** Il testo. L'eventuale ellissi finale viene rimossa: la mettono i puntini animati. */
    children: string
    /** false per il testo senza puntini (es. uno stato terminale). Default true. */
    dots?: boolean
    className?: string
}

/** Ellissi finale in tutte le forme in cui la scrivono le etichette: "…", "...". */
const TRAILING_ELLIPSIS = /[.…\s]+$/;

/**
 * @param children string - testo, vedi `ShimmerTextProps.children` sopra
 * @param dots boolean? - puntini animati a onda, default `true`
 * @param className string?
 * @returns `React.ReactNode`
 */
export function ShimmerText({ children, dots = true, className }: ShimmerTextProps) {
    const label = children.replace(TRAILING_ELLIPSIS, "");
    return (
        /**
         * `aria-live="polite"`: è l'unico punto in cui uno screen reader può
         * sapere che qualcosa sta succedendo, e l'annuncio non interrompe la
         * lettura in corso. I puntini sono decorativi e restano fuori
         * dall'annuncio.
         */
        <span className={cl("inline-flex flex-row items-center font-ibm-plex-sans font-semibold", className)} aria-live="polite">
            <span className="text-shimmer">{label}</span>
            {dots && (
                <span aria-hidden className="text-virgo-gray-700" >
                    {[0, 1, 2].map((i) => (
                        // Lo sfasamento fa "correre" l'onda da sinistra a destra,
                        // nello stesso verso della banda di luce sul testo.
                        <span key={i} className="ellipsis-dot" style={{ animationDelay: `${i * 160}ms` }}>.</span>
                    ))}
                </span>
            )}
        </span>
    );
}
