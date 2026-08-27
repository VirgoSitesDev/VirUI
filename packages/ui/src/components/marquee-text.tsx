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

import { useEffect, useRef, useState } from "react";
import { cl } from "../lib/utils";

/**
 * @review - 2026-08-07
 * Testo su una riga sola che SCORRE avanti e indietro quando non ci sta nello
 * spazio che ha. Nato per le voci WeDo della sidebar: da quando le scrive
 * WeDoPlanner i titoli sono frasi vere ("Raccogliere la documentazione
 * catastale dal cliente"), non più etichette corte, e la colonna della sidebar
 * è larga una griglia — il troncamento con i puntini lasciava illeggibile
 * proprio la parte che distingue una task dall'altra.
 *
 * ── Perché serve misurare, e non si può fare in solo CSS ─────────────────
 * L'animazione deve scorrere ESATTAMENTE di quanto il testo sporge: di meno e
 * la coda resta nascosta, di più e il testo esce dalla parte opposta lasciando
 * la riga vuota. Quel numero è `scrollWidth - clientWidth`, che esiste solo a
 * layout fatto. Da qui la misura in effect e le due custom property passate
 * inline all'animazione.
 *
 * Per la stessa ragione la durata è proporzionale alla distanza invece che
 * fissa: a durata costante un'etichetta appena più lunga del contenitore
 * striscerebbe lentissima e una molto più lunga sfreccerebbe.
 *
 * ── Perché le trasformazioni non falsano la misura ───────────────────────
 * `translateX` non tocca il layout, quindi `scrollWidth` resta quello del testo
 * fermo anche mentre scorre: la misura non si insegue da sola e il
 * ResizeObserver non entra in un ciclo.
 *
 * ── Il testo che non ci sta MAI ──────────────────────────────────────────
 * Se il testo entra tutto, `overflow` è 0, la classe non viene applicata e non
 * c'è nessuna animazione in pagina: il costo lo pagano solo le etichette che
 * lo richiedono davvero.
 */
export interface MarqueeTextProps {
    /**
     * Il testo. Stringa e non ReactNode di proposito: finisce anche nel
     * `title` del contenitore, e da un nodo React non si ricava un testo da
     * mettere in un attributo.
     */
    children: string
    className?: string
}

/**
 * Velocità di scorrimento in pixel al secondo, e limiti della durata.
 *
 * `TRAVEL_SHARE` è la frazione di ciclo in cui il testo si muove davvero: il
 * resto sono le due soste ai capi, che stanno nei keyframe (vedi
 * `marquee-scroll` in global.css). Serve qui perché la durata da impostare è
 * quella dell'INTERO ciclo, soste comprese, mentre la velocità si ragiona sul
 * solo tratto in movimento.
 */
const SPEED = 40;
const TRAVEL_SHARE = 0.6;
const MIN_DURATION = 4;
const MAX_DURATION = 24;

/**
 * @param children string - label text, see `MarqueeTextProps.children` above
 * @param className string? - classNames for the outer viewport span
 * @returns `React.ReactNode`
 */
export function MarqueeText({ children, className }: MarqueeTextProps) {
    const viewport = useRef<HTMLSpanElement>(null);
    const [overflow, setOverflow] = useState(0);

    useEffect(() => {
        const element = viewport.current;
        if (!element) return;

        /**
         * `Math.ceil`: gli arrotondamenti sub-pixel di scrollWidth/clientWidth
         * possono lasciare mezzo pixel di testo fuori, che a fine corsa si vede
         * come una lettera tagliata.
         */
        const measure = () => setOverflow(Math.max(0, Math.ceil(element.scrollWidth - element.clientWidth)));

        measure();

        /**
         * Il contenitore cambia larghezza sotto i piedi: nella riga WeDo il
         * bottone "Elimina" entra in hover e si prende una fetta di spazio
         * (vedi ToDo in blocks/sidebar). Senza osservarlo, la distanza
         * resterebbe quella misurata da riga larga e in hover il testo si
         * fermerebbe prima della fine.
         */
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [children]);

    const duration = overflow > 0
        ? Math.min(MAX_DURATION, Math.max(MIN_DURATION, overflow / (SPEED * TRAVEL_SHARE)))
        : 0;

    return (
        /**
         * `title` sempre presente, anche quando il testo ci sta: è la via di
         * riserva per chi ha le animazioni ridotte dal sistema (l'animazione
         * viene spenta e il testo resta tagliato) e per chi non ha voglia di
         * aspettare il giro dello scorrimento.
         */
        <span
            ref={viewport}
            title={children}
            className={cl("block w-full min-w-0 overflow-hidden whitespace-nowrap", className)}
        >
            <span
                className={cl("inline-block whitespace-nowrap", overflow > 0 && "marquee-scroll")}
                style={overflow > 0
                    ? ({
                        "--marquee-shift": `-${overflow}px`,
                        "--marquee-duration": `${duration}s`,
                    } as React.CSSProperties)
                    : undefined}
            >
                {children}
            </span>
        </span>
    );
}
