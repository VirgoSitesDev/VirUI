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

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";

/**
 * @review - 2026-08-04
 * Testo che si modifica cliccandoci sopra. Era una funzione locale di
 * /work/details/page.tsx: promosso a componente di packages/ui perché il
 * comportamento (clic → campo, Esc → annulla, blur → conferma) non ha nulla di
 * specifico del lavoro, e la pagina dettaglio non è il solo posto in cui un
 * titolo si modifica in loco.
 *
 * ── Il vincolo che tiene insieme tutto ────────────────────────────────────
 * Cliccando, lo stile del testo NON deve cambiare: stessa famiglia, stesso
 * corpo, stessa posizione al pixel. Per questo `className` è una prop sola,
 * applicata a ENTRAMBE le rese (testo statico e campo) — se fossero due prop
 * la prossima modifica a una farebbe divergere l'altra senza che nulla lo
 * segnali, e il testo "salterebbe" al click.
 */
const EDIT_RESET = "w-full bg-transparent border-none outline-none focus:outline-none p-0 m-0";

/**
 * Come si comporta il testo quando non ci sta in larghezza.
 * - `ellipsis`: una riga sola, troncata con i puntini (titoli in colonne strette);
 * - `wrap`: va a capo e cresce in altezza (descrizioni).
 */
export type EditableTextOverflow = "ellipsis" | "wrap";

export interface EditableTextProps {
    /** Testo corrente. Mai null: un campo controllato non può diventare non controllato a metà vita. */
    value: string;
    onChange: (value: string) => void;
    /**
     * @review - 2026-08-10
     * Fine della modifica: blur, oppure Invio nel campo a riga singola. NON
     * viene chiamata su Esc, che è l'annullamento (lì `onChange` ha appena
     * rimesso il valore di partenza, e persisterlo sarebbe una scrittura che
     * l'utente ha esplicitamente rifiutato).
     *
     * Serve a chi salva ALLA FINE dell'edit invece che a ogni battitura: la
     * scheda di un lavoro ha un bottone "Conferma modifiche" che fa da confine,
     * la preview di una task no — lì il confine è questo. Senza, l'unico segnale
     * disponibile sarebbe `onChange`, cioè una richiesta per tasto premuto.
     */
    onCommit?: (value: string) => void;
    /** Tag del testo statico: decide la semantica, non l'aspetto (quello è `className`). */
    as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
    /** Classi tipografiche, applicate identiche al testo statico e al campo. */
    className?: string;
    /** Testo mostrato quando `value` è vuoto, sia da fermo che nel campo. */
    placeholder?: string;
    /**
     * Classi aggiunte SOLO quando è in vista il placeholder (es. "opacity-60").
     * Valgono anche sul campo: quando il valore è vuoto l'elemento contiene
     * esattamente il placeholder, quindi applicarle a tutto il campo equivale
     * ad applicarle al solo testo segnaposto — e non richiede al chiamante di
     * scrivere due volte le stesse classi con e senza la variante `placeholder:`.
     */
    placeholderClassName?: string;
    /** Troncamento o a capo. Vale sia da fermo che in modifica. */
    overflow?: EditableTextOverflow;
    /** true → textarea (Invio va a capo); false → input (Invio conferma). */
    multiline?: boolean;
    /** false rende il testo di sola lettura: nessun cursore, nessun click. */
    editable?: boolean;
    /** Etichetta accessibile del campo: da fermo il testo parla da sé, in modifica no. */
    ariaLabel?: string;
    /** Suggerimento al passaggio del mouse; il default spiega che si può cliccare. */
    title?: string;
}

/**
 * Testo che diventa un campo modificabile al click; vedi `EditableTextProps` sopra per ogni prop.
 * @param ...props `EditableTextProps` (`value`, `onChange`, `onCommit`, `as`, `className`, `placeholder`, `placeholderClassName`, `overflow`, `multiline`, `editable`, `ariaLabel`, `title`)
 * @returns `React.ReactNode`
 *
 * @example
 *  <EditableText value={title} onChange={setTitle} onCommit={saveTitle} as="h2" />
 */
export function EditableText({
    value,
    onChange,
    onCommit,
    as = "p",
    className,
    placeholder = "",
    placeholderClassName = "opacity-60",
    overflow = "wrap",
    multiline = false,
    editable = true,
    ariaLabel,
    title,
}: EditableTextProps) {
    const [editing, setEditing] = useState(false);
    /** Valore all'ingresso in modifica, per ripristinarlo con Esc. */
    const [snapshot, setSnapshot] = useState("");
    const inputRef = useRef<HTMLInputElement | null>(null);
    const areaRef = useRef<HTMLTextAreaElement | null>(null);

    const empty = value.trim().length === 0;
    const clip = overflow === "ellipsis";

    /**
     * Il campo nasce già a fuoco e con il cursore in fondo. `autoFocus` da solo
     * lascerebbe il testo interamente selezionato in alcuni browser: il primo
     * tasto lo cancellerebbe, che è l'opposto di "modificare".
     */
    useEffect(() => {
        if (!editing) return;
        const node = multiline ? areaRef.current : inputRef.current;
        if (!node) return;
        node.focus();
        node.setSelectionRange(node.value.length, node.value.length);
    }, [editing, multiline]);

    /**
     * Altezza della textarea pari al contenuto. Serve perché il testo statico
     * che sostituisce cresce liberamente: con l'altezza fissa di default il
     * riquadro cambierebbe dimensione al click e il resto della colonna si
     * riassesterebbe. `useLayoutEffect` e non `useEffect` per farlo prima che
     * il browser dipinga, altrimenti si vedrebbe lo scatto. L'azzeramento
     * preventivo è necessario: `scrollHeight` non diminuisce mai sotto
     * l'altezza già impostata, quindi cancellando righe la textarea resterebbe
     * alta.
     */
    useLayoutEffect(() => {
        const node = areaRef.current;
        if (!(editing && multiline && node)) return;
        node.style.height = "auto";
        node.style.height = `${node.scrollHeight}px`;
    }, [editing, multiline, value]);

    if (!editing) {
        const Tag = as;
        return (
            <Tag
                onClick={() => {
                    if (!editable) return;
                    setSnapshot(value);
                    setEditing(true);
                }}
                title={title ?? (editable ? "Clicca per modificare" : undefined)}
                className={cn(
                    className,
                    /**
                     * `whitespace-pre-wrap`: il testo può contenere a capo, e
                     * senza questa regola quelli statici collasserebbero in
                     * spazi — il paragrafo si "riscriverebbe" uscendo dalla
                     * modifica. `truncate` fa l'opposto per il caso ellipsis:
                     * una riga sola, il resto ai puntini.
                     */
                    clip ? "truncate" : "whitespace-pre-wrap break-words",
                    editable && "cursor-text",
                    empty && placeholderClassName,
                )}
            >
                {empty ? placeholder : value}
            </Tag>
        );
    }

    /**
     * @review - 2026-08-10
     * `onCommit` riceve il valore per argomento e non lo va a leggere da sé:
     * chi salva lo fa spesso da una callback memoizzata, e il `value` catturato
     * lì dentro può essere quello di un render precedente.
     */
    const commit = () => {
        setEditing(false);
        onCommit?.(value);
    };
    const cancel = () => {
        onChange(snapshot);
        setEditing(false);
    };

    /** Classi comuni ai due campi: tipografia, azzeramento del cromo nativo, troncamento. */
    const fieldClass = cn(
        className,
        EDIT_RESET,
        clip && "text-ellipsis",
        empty && placeholderClassName,
    );

    if (multiline) {
        return (
            <textarea
                ref={areaRef}
                aria-label={ariaLabel}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                onBlur={commit}
                /**
                 * Invio va a capo (il testo è su più righe), quindi solo Esc
                 * chiude. La conferma è il blur.
                 */
                onKeyDown={(event) => {
                    if (event.key === "Escape") cancel();
                }}
                rows={1}
                /**
                 * `overflow-hidden` con `wrap`: l'altezza la impone già
                 * l'effect qui sopra, una barra di scorrimento comparirebbe
                 * solo per un pixel di arrotondamento. Con `ellipsis` invece
                 * la textarea resta su una riga e scorre in orizzontale con il
                 * cursore, che è l'unico modo di scrivere in un campo troncato.
                 */
                className={cn(fieldClass, "resize-none", clip ? "overflow-x-auto whitespace-nowrap" : "overflow-hidden")}
            />
        );
    }

    return (
        <input
            ref={inputRef}
            type="text"
            aria-label={ariaLabel}
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === "Enter") commit();
                if (event.key === "Escape") cancel();
            }}
            className={fieldClass}
        />
    );
}
