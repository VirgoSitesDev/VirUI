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

import { useAnimatedState, useTransitionName } from "../lib/transition";
import { cl } from "../lib/utils";
import { Animated } from "./animated";

export interface AccordionProps {
    name: string
    children: React.ReactNode
    Icon: React.ComponentType<{ size?: number; className?: string }>
    className?: string
    forceOpen?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
}
/**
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
    const [openState, setOpen] = useAnimatedState(false)
    const transitionName = useTransitionName("accordion")

    /** Controllato se arriva `open` dall'esterno, altrimenti stato interno. */
    const controlled = openProp !== undefined
    const open = controlled ? openProp : openState
    const toggle = () => (controlled ? onOpenChange?.(!open) : setOpen(!open))

    /** L'apertura imposta si SOMMA a quella scelta: finita, si torna a quella. */
    const isOpen = open || forceOpen

    /**
     * `engine` esplicito: il default di <Animated> sta migrando a "css", ma qui
     * serve il morphing dell'altezza fra aperto e chiuso, che solo la view
     * transition sa fare.
     */
    return(
        <Animated name={transitionName} engine="view-transition" className={cl(`flex flex-col w-full h-fit items-start justify-start gap-[12px] pl-[6px] pr-[12px] py-[6px]`, className)}>
            <div onClick={toggle} className="cursor-pointer flex flex-row w-full h-fit items-center justify-between py-[7px] pl-[4px] pr-0">
                <p className="text-nowrap w-full h-fit font-ibm-plex-sans font-semibold text-[15px]/[15px] overflow-hidden text-ellipsis">{name}</p>
                <Icon size={11} className={isOpen ? "rotate-90" : ""} />
            </div>
            {isOpen && (
                <div className="flex flex-col w-full items-start justify-start gap-[8px] p-0">
                    {children}
                </div>
            )}
        </Animated>
    )
}
