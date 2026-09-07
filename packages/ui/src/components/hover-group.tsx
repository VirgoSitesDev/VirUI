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

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { cl } from "../lib/utils";

/**
 * Lo stato del gruppo passa da un context e NON da `group-hover` di Tailwind:
 * la classe CSS funziona solo verso il basso (contenuto figlio del trigger),
 * mentre qui il contenuto può stare ovunque nel sottoalbero — fratello, figlio
 * o GENITORE del trigger. Con il context la posizione nel DOM non conta: chi
 * scatena e chi reagisce si parlano attraverso l'albero React.
 */
interface HoverGroupContextValue {
    /** Id del gruppo, riportato sui `data-hover-group` di trigger e contenuti. */
    id: string
    /** `true` mentre almeno un trigger del gruppo è sotto il puntatore o ha il focus. */
    active: boolean
    /** Chiamata da un trigger che si accende: i trigger attivi si contano, non si sovrascrivono. */
    open: () => void
    /** Chiamata dallo stesso trigger quando si spegne (o quando si smonta mentre è acceso). */
    close: () => void
}

const HoverGroupContext = createContext<HoverGroupContextValue | null>(null);

/**
 * Un `HoverContent` che si ritrova un trigger DENTRO non può spegnere i
 * puntatori quando è nascosto: si porterebbe via il trigger che lo fa
 * riapparire, e il contenuto non tornerebbe più visibile. Ogni trigger si
 * annuncia quindi al contenuto che lo contiene (e quel contenuto lo rigira al
 * proprio genitore, così il conteggio è giusto anche a più livelli di nidificazione).
 */
const HoverContentContext = createContext<((delta: number) => void) | null>(null);

export interface HoverGroupProps extends Omit<React.ComponentProps<"div">, "children"> {
    children: React.ReactNode
    /** Stato del gruppo tenuto da fuori: se presente comanda lui, l'hover interno smette di decidere. */
    active?: boolean
    /** Setter di quello stato: riceve le accensioni e gli spegnimenti dell'hover interno. */
    setActive?: (active: boolean) => void
}

/**
 * @param children React.ReactNode - `HoverTrigger` e `HoverContent` del gruppo, in qualsiasi ordine e a qualsiasi profondità
 * @param id string? - identificativo del gruppo, finisce sul `id` del div e sui `data-hover-group`; se omesso ne viene generato uno stabile
 * @param className string? - classNames for the external div, default `relative w-fit h-fit`
 * @param props - il resto delle prop di un `div` (`style`, `onClick`, `aria-*`, ...) finisce sul div esterno
 * @param active boolean? - stato controllato dall'esterno; se omesso il gruppo usa il proprio stato interno
 * @param setActive `(active: boolean) => void`? - setter dello stato esterno, chiamato quando l'hover interno si accende o si spegne
 * @returns `React.ReactNode`
 *
 * @example
 *  <HoverGroup id="hoverGroupId">
 *
 *      <HoverContent action="make-visible">
 *          <div><p>Contenuto visibile in hover sul tasto</p></div>
 *      </HoverContent>
 *
 *      <HoverTrigger>
 *          <button>Hover qui per mostrare l&apos;elemento</button>
 *      </HoverTrigger>
 *
 *  </HoverGroup>
 *
 * @example
 *  // Stato tenuto fuori: si legge (e si forza) il gruppo da qualsiasi altro punto della pagina.
 *  const [open, setOpen] = useState(false)
 *
 *  <HoverGroup active={open} setActive={setOpen}>...</HoverGroup>
 */
export function HoverGroup({ children, id, className, active, setActive, ...props }: HoverGroupProps) {
    const generatedId = useId();
    const groupId = id ?? generatedId;

    /**
     * Un contatore e non un booleano: con più trigger nello stesso gruppo,
     * passare da uno all'altro fa arrivare l'`enter` del secondo prima del
     * `leave` del primo, e un booleano si spegnerebbe a contenuto ancora sotto
     * il puntatore. Anche mouse e focus sullo stesso trigger si sommano qui.
     */
    const [activeCount, setActiveCount] = useState(0);

    const open = useCallback(() => setActiveCount((count) => count + 1), []);
    const close = useCallback(() => setActiveCount((count) => Math.max(0, count - 1)), []);

    /** L'hover interno continua a contare anche da controllati: è lui a muovere il setter esterno. */
    const hoverActive = activeCount > 0;
    const isActive = active ?? hoverActive;

    /**
     * Il setter esterno va chiamato solo quando l'hover CAMBIA davvero: al primo
     * render sarebbe uno spegnimento gratuito, che riporterebbe a `false` uno
     * stato che il genitore aveva magari già acceso di suo.
     */
    const lastNotified = useRef(hoverActive);
    useEffect(() => {
        if (!setActive || lastNotified.current === hoverActive) return;
        lastNotified.current = hoverActive;
        setActive(hoverActive);
    }, [hoverActive, setActive]);

    const value = useMemo<HoverGroupContextValue>(
        () => ({ id: groupId, active: isActive, open, close }),
        [groupId, isActive, open, close]
    );

    return (
        <HoverGroupContext.Provider value={value}>
            <div
                {...props}
                id={groupId}
                data-hover-group={groupId}
                data-hover-active={isActive ? "true" : "false"}
                className={cl("relative w-fit h-fit", className)}
            >
                {children}
            </div>
        </HoverGroupContext.Provider>
    );
}

export interface HoverTriggerProps extends Omit<React.ComponentProps<"div">, "children"> {
    children: React.ReactNode
    className?: string
    disabled?: boolean
}

/**
 * @param children React.ReactNode - the element to hover
 * @param className string? - classNames for the wrapper div, default `w-fit h-fit`
 * @param disabled boolean? - when `true` the trigger stops reacting (and releases the group if it was holding it)
 * @param props other props compatible with any generic <div>
 * @returns `React.ReactNode`
 *
 * @example
 *  <HoverTrigger>
 *      <button>Hover qui per mostrare l&apos;elemento</button>
 *  </HoverTrigger>
 */
export function HoverTrigger({ children, className, disabled = false, ...props }: HoverTriggerProps) {
    const group = useContext(HoverGroupContext);
    if (!group) throw new Error("<HoverTrigger> has to be inside an <HoverGroup>");

    const registerInContent = useContext(HoverContentContext);

    /**
     * Il gruppo conta le accensioni, quindi ogni trigger deve spegnersi
     * esattamente una volta: questo ref ricorda se il conteggio è già stato
     * incrementato da QUESTO trigger, così un secondo `enter` senza `leave`
     * (o un `leave` senza `enter`) non sbilancia il contatore e lo smontaggio
     * a puntatore sopra — il caso tipico: il trigger vive in un contenuto che
     * l'hover stesso rimuove — non lascia il gruppo acceso per sempre.
     */
    const holding = useRef(false);

    const { open, close } = group;

    const activate = useCallback(() => {
        if (disabled || holding.current) return;
        holding.current = true;
        open();
    }, [disabled, open]);

    const deactivate = useCallback(() => {
        if (!holding.current) return;
        holding.current = false;
        close();
    }, [close]);

    /** Trigger disattivato o smontato mentre teneva acceso il gruppo: si rilascia. */
    useEffect(() => {
        if (disabled) deactivate();
    }, [disabled, deactivate]);
    useEffect(() => deactivate, [deactivate]);

    /** Il contenuto che contiene questo trigger deve saperlo: vedi `HoverContentContext`. */
    useEffect(() => {
        if (!registerInContent) return;
        registerInContent(1);
        return () => registerInContent(-1);
    }, [registerInContent]);

    return (
        <div
            data-hover-group={group.id}
            data-hover-trigger=""
            onMouseEnter={activate}
            onMouseLeave={deactivate}
            /** Tastiera: il focus dentro al trigger vale come hover (`focus`/`blur` in React risalgono). */
            onFocus={activate}
            onBlur={deactivate}
            className={cl("w-fit h-fit", className)}
            {...props}
        >
            {children}
        </div>
    );
}

/**
 * - `make-visible`: invisibile di suo, visibile in hover (il default);
 * - `make-invisible`: il contrario, sparisce in hover;
 * - `mount`: non esiste proprio finché il gruppo non si accende;
 * - `unmount`: esiste finché il gruppo non si accende, poi viene rimosso.
 *
 * `make-*` lavora sull'opacità e non su `display`/`hidden`: l'elemento resta
 * nel flusso, il layout non salta all'accensione e — cosa che serve quando il
 * contenuto è il GENITORE del trigger — il trigger nascosto dentro di lui resta
 * comunque sotto il puntatore. `mount`/`unmount` sono l'opzione per quando il
 * contenuto è pesante o non deve stare nel DOM da spento; lì un trigger dentro
 * al contenuto sparirebbe con lui, quindi il trigger va tenuto fuori.
 */
export type HoverAction = "make-visible" | "make-invisible" | "mount" | "unmount";

export interface HoverContentProps extends Omit<React.ComponentProps<"div">, "children"> {
    children: React.ReactNode
    action?: HoverAction
    className?: string
    activeClassName?: string
}

/**
 * @param children React.ReactNode - the content that reacts to the hover
 * @param action `"make-visible" | "make-invisible" | "mount" | "unmount"`? - how the content reacts, default `"make-visible"`
 * @param className string? - classNames for the content div, default `w-fit h-fit transition-opacity duration-150`
 * @param activeClassName string? - classNames applied only while the group is active, on top of `className`
 * @param props any other props compatible with any generic <div>
 * @returns `React.ReactNode`
 *
 * @example
 *  <HoverContent action="make-visible">
 *      <div><p>Contenuto visibile in hover sul tasto</p></div>
 *  </HoverContent>
 *
 * @example
 *  // Menu che resta aperto mentre ci si passa sopra: basta che il contenuto
 *  // sia anche un trigger, così il puntatore può viaggiare dal bottone al menu.
 *  <HoverTrigger className="absolute top-full left-0">
 *      <HoverContent action="mount">
 *          <Menu />
 *      </HoverContent>
 *  </HoverTrigger>
 */
export function HoverContent({ children, action = "make-visible", className, activeClassName, ...props }: HoverContentProps) {
    const group = useContext(HoverGroupContext);
    if (!group) throw new Error("<HoverContent> has to be used within an <HoverGroup>");

    const parentRegister = useContext(HoverContentContext);
    const [triggersInside, setTriggersInside] = useState(0);

    /** Registrazione di un trigger interno, girata anche al contenuto genitore. */
    const register = useCallback((delta: number) => {
        setTriggersInside((count) => Math.max(0, count + delta));
        parentRegister?.(delta);
    }, [parentRegister]);

    const { active, id } = group;

    if (action === "mount" && !active) return null;
    if (action === "unmount" && active) return null;

    /** Solo le due azioni `make-*` hanno uno stato "c'è ma non si vede". */
    const hidden = (action === "make-visible" && !active) || (action === "make-invisible" && active);

    /**
     * Da nascosto niente click e niente focus, altrimenti la tastiera finisce
     * su roba che nessuno vede — a meno che il contenuto non custodisca un
     * trigger, che deve restare raggiungibile per riaccendere il gruppo.
     */
    const inertWhileHidden = hidden && triggersInside === 0;

    return (
        <HoverContentContext.Provider value={register}>
            <div
                data-hover-group={id}
                data-hover-content={action}
                data-hover-active={active ? "true" : "false"}
                aria-hidden={inertWhileHidden || undefined}
                inert={inertWhileHidden || undefined}
                className={cl(
                    "w-fit h-fit transition-opacity duration-150",
                    hidden ? "opacity-0" : "opacity-100",
                    inertWhileHidden && "pointer-events-none",
                    className,
                    active && activeClassName
                )}
                {...props}
            >
                {children}
            </div>
        </HoverContentContext.Provider>
    );
}

/**
 * Stato del gruppo per chi vuole reagire a modo suo (una classe, un'icona che
 * cambia, un'animazione) senza passare da `HoverContent`.
 *
 * @returns `{ id: string, active: boolean }` - id del gruppo e `true` mentre un trigger è acceso
 *
 * @example
 *  function Caret() {
 *      const { active } = useHoverGroup()
 *      return <ChevronRight className={active ? "rotate-90" : ""} />
 *  }
 */
export function useHoverGroup() {
    const group = useContext(HoverGroupContext);
    if (!group) throw new Error("useHoverGroup() has to be used within an <HoverGroup>");
    return { id: group.id, active: group.active };
}
