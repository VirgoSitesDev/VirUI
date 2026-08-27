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

import { cn } from "../lib/utils";

/**
 * @review - 2026-08-04
 * Segnaposto di caricamento: un blocco della forma e della dimensione del
 * contenuto che sta per arrivare.
 *
 * Sostituisce le scritte "Caricamento…" che occupavano l'intera pagina o un
 * riquadro: quelle spostano il layout due volte (dentro all'arrivo dei dati,
 * fuori appena cambia l'altezza) e non dicono nulla su cosa stia arrivando.
 * Un segnaposto della stessa geometria del risultato lascia invece la pagina
 * ferma — è il motivo per cui ogni chiamante passa dimensioni esplicite invece
 * di lasciar decidere al componente.
 *
 * `aria-hidden` e `select-none`: è decorazione pura, non deve finire nella
 * lettura di uno screen reader né nella selezione del testo. Chi lo usa
 * dichiara lo stato di caricamento sul CONTENITORE (aria-busy), che è il posto
 * dove ha senso annunciarlo una volta sola invece che una per blocco.
 */
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Classi di dimensione/forma: è il chiamante a conoscere l'ingombro finale. */
    className?: string;
}

/**
 * @param className string? - classi di dimensione/forma, vedi `SkeletonProps.className` sopra
 * @param ...other resto di `React.HTMLAttributes<HTMLDivElement>`, inoltrato al div
 * @returns `React.ReactNode`
 */
export function Skeleton({ className, ...other }: SkeletonProps) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                "animate-pulse select-none rounded-[10px] bg-virgo-gray/[10%]",
                className,
            )}
            {...other}
        />
    );
}
