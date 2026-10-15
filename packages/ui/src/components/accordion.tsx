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

import { useState } from "react";
import { cl } from "../lib/utils";
import { Motion } from "./motion";

export interface AccordionProps {
    name: string
    children: React.ReactNode
    Icon: React.ComponentType<{ size?: number; className?: string }>
    className?: string
    /**
     * @review - 2026-08-04
     * Apertura IMPOSTA dall'esterno, che si somma a quella locale invece di
     * sostituirla: serve alla sezione dei riferimenti permanenti, che è un
     * bersaglio di drop. Da chiusa il bersaglio è la sola riga del titolo -
     * una trentina di pixel - e rilasciarci sopra un file è quasi impossibile,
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
 * @review - 2026-09-03
 * Ad aprirsi è il CONTENUTO, che scorre fuori dal suo bordo basso:
 * `<Motion space="y">` (components/motion.tsx). Non servono più né un nome di
 * transizione per istanza né lo stato `animating` della versione framer -
 * quello teneva `overflow: hidden` durante il movimento e lo rimetteva a
 * `visible` alla fine, perché il ritaglio mangiava gli eventi puntatore e il
 * PointerSensor di @dnd-kit raggiungeva un solo draggable. Qui il ritaglio è
 * di `Motion`, che è un altro elemento: i figli restano cliccabili e
 * trascinabili per tutto il movimento.
 *
 * @review - 2026-09-22
 * Allineato al merge portato in cui: anche qui il contenuto resta MONTATO
 * anche da chiuso (`space="y"` lo apre e lo richiude scorrendo, e da chiuso
 * riassorbe il `gap` della colonna con `gap={12}`), così l'uscita si anima
 * davvero. L'apertura che anima è `isOpen` - cioè anche `forceOpen` e il
 * valore controllato - e non il solo stato interno.
 */

/**
 * 
 * @param name string - Name visible on the accordion
 * @param children React.ReactNode - The children inside the accordion
 * @param Icon React.ComponentType<{ size?: number; className?: string }> - The icon indicating if the accordion is open
 * @param className string? - classNames for the external div
 * @param forceOpen boolean? - if `true` forces the accordion to be always open
 * @param open boolean? - controls the accordion from the outside; when passed, the accordion becomes fully controlled and always reflects this value instead of its internal state
 * @param onOpenChange `(open: boolean) => void`? - called on toggle when controlled, so the caller can update the `open` value it's passing in
 * @returns `React.ReactNode`
 * 
 * @example
 *  // Uncontrolled: the accordion keeps its own open/closed state
 *  <Accordion
 *      name="click me"
 *      Icon={ChevronRight}
 *      className=""
 *  >
 *      <p>I'm the first element</p>
 *      <p>I can also be a react component, watch</p>
 *      <Button>CLick me</Button>
 *  </Accordion>
 *
 * @example
 *  // Controlled: the caller owns the open/closed state
 *  const [open, setOpen] = useState(false)
 *
 *  <Accordion
 *      name="click me"
 *      Icon={ChevronRight}
 *      open={open}
 *      onOpenChange={setOpen}
 *  >
 *      <p>I'm the first element</p>
 *  </Accordion>
 */
export function Accordion({name, children, Icon, className, forceOpen = false, open: openProp, onOpenChange}: AccordionProps) {
    const [openState, setOpen] = useState(false)

    /** Controllato se arriva `open` dall'esterno, altrimenti stato interno. */
    const controlled = openProp !== undefined
    const open = controlled ? openProp : openState
    const toggle = () => (controlled ? onOpenChange?.(!open) : setOpen(!open))

    /** L'apertura imposta si SOMMA a quella scelta: finita, si torna a quella. */
    const isOpen = open || forceOpen

    return(
        <div className={cl(`flex flex-col w-full h-fit items-start justify-start gap-[12px] pl-[6px] pr-[12px] py-[6px]`, className)}>
            <div onClick={toggle} className="cursor-pointer flex flex-row w-full h-fit items-center justify-between py-[7px] pl-[4px] pr-0">
                <p className="text-nowrap w-full h-fit font-ibm-plex-sans font-semibold text-[15px]/[15px] overflow-hidden text-ellipsis">{name}</p>
                <Icon size={11} className={isOpen ? "rotate-90" : ""} />
            </div>
            <Motion open={isOpen} space="y" gap={12} className="w-full">
                <div className="flex flex-col w-full items-start justify-start gap-[8px] p-0">
                    {children}
                </div>
            </Motion>
        </div>
    )
}