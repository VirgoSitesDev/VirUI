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

import { useAnimatedState, useTransitionName } from "../lib/transition";
import { Animated } from "./animated";
import { ChevronRight } from "../../../icons/src/icon";

export interface AccordionProps {
    name: string
    children: React.ReactNode
    className?: string
    /**
     * @review - 2026-08-04
     * Apertura IMPOSTA dall'esterno, che si somma a quella locale invece di
     * sostituirla: serve alla sezione dei riferimenti permanenti, che è un
     * bersaglio di drop. Da chiusa il bersaglio è la sola riga del titolo —
     * una trentina di pixel — e rilasciarci sopra un file è quasi impossibile,
     * tanto più che durante il trascinamento la sidebar mostra anche il
     * riquadro del cestino subito sotto. Con `forceOpen` la sezione si apre
     * mentre un drag è in corso e torna al suo stato appena finisce, senza che
     * il click dell'utente venga dimenticato.
     */
    forceOpen?: boolean
    /**
     * @review - 2026-08-04
     * Modalità CONTROLLATA, opzionale: passando `open` insieme a
     * `onOpenChange` lo stato vive nel chiamante e non qui.
     *
     * Serve perché `forceOpen` da solo non basta al drop: la sezione si apre
     * durante il trascinamento e si RICHIUDE appena finisce, cioè nell'istante
     * in cui l'utente ci ha appena messo dentro un file e vuole vederlo. Con
     * lo stato fuori, chi gestisce il rilascio può lasciarla aperta.
     *
     * Omettendo `open` il componente resta non controllato come prima: gli
     * altri usi (cronologia conversazioni) non cambiano.
     */
    open?: boolean
    onOpenChange?: (open: boolean) => void
}
/**
 * @review - 2026-08-07
 * Apertura e chiusura passano dalla View Transition API.
 *
 * Il nome sta sul CONTENITORE, non sul contenuto: è il contenitore a cambiare
 * altezza (è la sua foto "chiuso" che va interpolata in quella "aperto"),
 * mentre il contenuto da chiuso non esiste e non ha nulla da confrontare.
 * Serve un nome per ISTANZA perché la sidebar monta più sezioni insieme e due
 * nomi uguali farebbero abortire l'intera transizione (vedi
 * `useTransitionName` in lib/transition.ts).
 *
 * Sparisce con l'animazione anche il vecchio stato `animating`: serviva a
 * tenere `overflow: hidden` durante l'animazione di altezza di Framer e a
 * rimetterlo a `visible` alla fine, perché altrimenti il ritaglio mangiava gli
 * eventi puntatore e il PointerSensor di @dnd-kit raggiungeva un solo
 * draggable. Qui il DOM non viene mai ritagliato: durante il movimento
 * l'utente guarda una foto, e il contenuto vero è già al suo posto.
 */
export function Accordion({name, children, className, forceOpen = false, open: openProp, onOpenChange}: AccordionProps) {
    const [openState, setOpen] = useAnimatedState(false)
    const transitionName = useTransitionName("accordion")

    /** Controllato se arriva `open` dall'esterno, altrimenti stato interno. */
    const controlled = openProp !== undefined
    const open = controlled ? openProp : openState
    const toggle = () => (controlled ? onOpenChange?.(!open) : setOpen(!open))

    /** L'apertura imposta si SOMMA a quella scelta: finita, si torna a quella. */
    const isOpen = open || forceOpen

    return(
        <Animated name={transitionName} className={`flex flex-col w-full h-fit items-start justify-start gap-[12px] pl-[6px] pr-[12px] py-[6px] ${className}`}>
            <div onClick={toggle} className="cursor-pointer flex flex-row w-full h-fit items-center justify-between py-[7px] pl-[4px] pr-0">
                <p className="text-nowrap w-full h-fit font-ibm-plex-sans font-semibold text-[15px]/[15px] overflow-hidden text-ellipsis">{name}</p>
                <ChevronRight size={11} className={isOpen ? "rotate-90" : ""} />
            </div>
            {isOpen && (
                <div className="flex flex-col w-full items-start justify-start gap-[8px] p-0">
                    {children}
                </div>
            )}
        </Animated>
    )
}
