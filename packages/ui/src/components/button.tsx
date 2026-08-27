/**
 * @copyright © 2026 VIRGO Srl. All rights reserved. 
 * 
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 * 
 * @author @Riky04-theSwagOne
 * @author @Giorgy-dev
 */

/*
* NOTE INTERNE
* RYK MA DO STA IL FIX testo figmatico, ALLA 195?
* è da togliere
*/

"use client";

import { useEffect, useRef, useState } from "react";
import { cl } from "../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "primary-left" | "secondary" | "destructive" | "outline-destructive" | "generic" | "generic-black" | "icon" | "icon-square" | "ghost";
    className?: string;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    description?: string;
    children: React.ReactNode;
    textSide?: "left" | "right" | "center"
}

const base =
    "relative flex flex-row items-center transition-colors duration-200 cursor-pointer focus-visible:outline-3 focus-visible:outline-virgo/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none select-none truncate";

const variants = {
    primary:              "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo text-virgo-gray-100 hover:bg-virgo-580",
    "primary-left":       "font-ibm-plex-sans font-semibold justify-start rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo text-virgo-gray-100 hover:bg-virgo-580",
    secondary:            "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-20 pt-[4px] pb-[6px] gap-[10px] bg-virgo/[6%] text-virgo hover:bg-virgo/[12%]",
    destructive:          "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-destructive-500 text-virgo-gray-100 hover:bg-destructive-600",
    "outline-destructive":"font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo-gray-140/10 text-destructive-500 hover:bg-destructive/12",
    generic:              "font-ibm-plex-sans font-semibold justify-start rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-white text-virgo-gray hover:bg-virgo-gray-280",
    "generic-black":      "font-ibm-plex-sans font-semibold justify-start rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo-gray text-virgo-gray-100 hover:bg-virgo-gray-680",
    icon:                 "font-ibm-plex-sans font-semibold justify-center px-[12px] py-[12px] gap-[8px] rounded-full p-[12px] w-fit h-fit bg-virgo text-virgo-gray-100 hover:bg-virgo-560",
    "icon-square":        "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[10px] py-[12px] gap-[8px] w-fit h-fit bg-virgo-gray text-virgo-gray-100 hover:bg-virgo-gray-680",
    ghost:                "font-ibm-plex-sans font-semibold justify-center bg-transparent text-virgo-gray border-none",
} satisfies Record<NonNullable<ButtonProps["variant"]>, string>;

const overlays = {
    primary:              "rounded-[12px] border border-virgo-gray/10",
    "primary-left":      "rounded-[12px] border border-virgo-gray/10",
    secondary:            "",
    destructive:          "rounded-[12px] border border-virgo-gray/10",
    "outline-destructive":"rounded-[12px] border border-destructive-500",
    generic:              "rounded-[12px] border border-virgo-gray/10",
    "generic-black":      "rounded-[12px] border border-virgo-gray/10",
    icon:                 "rounded-full border border-virgo-gray/10",
    "icon-square":        "rounded-[12px] border border-virgo-gray/10",
    ghost:                 "",
} satisfies Record<NonNullable<ButtonProps["variant"]>, string>;

const overlayBase = "pointer-events-none absolute inset-0 z-0 mix-blend-multiply";

/**
 * @review - 2026-08-03
 * Lato del testo (`textSide`, default `center`). Tre classi per valore perché
 * i due rami di render allineano in modi diversi:
 *
 * - `justify` serve al ramo senza icone, dove l'etichetta è l'unico figlio del
 *   flex: lì è la giustificazione, non `text-align`, a spostarla davvero;
 * - `items` + `text` servono al ramo con icone/descrizione, dove il testo sta
 *   in una colonna e la giustificazione esterna resta `justify-between` per
 *   tenere le icone appese ai bordi. `text` da solo non basterebbe: gli span
 *   della colonna sono larghi quanto il contenuto, quindi senza `items` non
 *   avrebbero spazio in cui allinearsi.
 *
 * Attenzione: `center` non è un valore neutro. Le varianti `generic`,
 * `generic-black` e `primary-left` nascono `justify-start`, quindi un bottone
 * di quelle varianti che vuole restare a sinistra ora deve dirlo con
 * `textSide="left"` (i punti d'uso esistenti sono già stati aggiornati).
 */
const textSides = {
    left:   { justify: "justify-start",  items: "items-start",  text: "text-left" },
    center: { justify: "justify-center", items: "items-center", text: "text-center" },
    right:  { justify: "justify-end",    items: "items-end",    text: "text-right" },
} satisfies Record<NonNullable<ButtonProps["textSide"]>, { justify: string; items: string; text: string }>;

/**
 * @review - 2026-07-08
 * Ensure the label text inherits the button variant color instead of forcing a dark text color.
 */
const childText = "text-[15px]/[16.65px] text-left text-inherit font-semibold";
const descText  = "text-[13.65px] text-left text-inherit font-normal";

/** Etichetta del secondo stato di un `destructive`: il click che esegue davvero. */
const CONFIRM_LABEL = "Conferma";

/**
 * @review - 2026-07-30
 * Doppio click di conferma per la variante `destructive`, così un'azione
 * irreversibile non parte mai al primo click:
 *
 * 1. a riposo si disegna con lo stile `outline-destructive` (contorno rosso,
 *    sfondo trasparente) — è già una variante esistente, non se ne aggiunge
 *    una nuova solo per questo;
 * 2. il primo click NON chiama l'onClick del chiamante: arma il bottone, che
 *    passa allo stile `destructive` pieno e all'etichetta "Conferma";
 * 3. il secondo click disarma ed esegue l'onClick.
 *
 * Dettagli:
 * - `preventDefault` sul click di armamento: dentro un <form> un bottone è
 *   `type="submit"` per default e il primo click invierebbe il form;
 * - uscire col puntatore NON disarma: il bottone resta "Conferma" finché non
 *   si clicca fuori. Il reset è quindi un pointerdown fuori dal bottone
 *   (listener sul document, montato solo quando è armato) e non un `blur`:
 *   il blur da solo non basta perché su Safari/macOS un <button> non prende
 *   il focus al click, quindi non lo perderebbe mai. `blur` resta comunque
 *   agganciato per chi naviga da tastiera e va via col tab;
 * - Escape disarma: è l'annullamento atteso quando il focus è sul bottone;
 * - `focus()` esplicito sul click di armamento: colma la stessa lacuna di
 *   Safari, e serve a chi (come la riga WeDo della sidebar) tiene visibile il
 *   bottone con `group-focus-within` — senza focus la riga si richiuderebbe
 *   sopra un bottone armato appena il mouse esce;
 * - `blur()` sul click di conferma, che è l'esatto contrario: finita
 *   l'interazione il bottone non deve più trattenere la riga aperta, che
 *   torna a dipendere dal solo hover. Solo per i click col puntatore
 *   (`event.detail > 0`; da tastiera Enter/Spazio danno 0), altrimenti a chi
 *   naviga col tab si butterebbe via la posizione del focus;
 * - lo stato vive nel Button e non nel chiamante: ogni `destructive` dell'app
 *   eredita la conferma senza modifiche ai punti d'uso. `children` resta il
 *   testo del PRIMO stato (es. "Elimina");
 * - `description`, se presente, non viene toccata: cambia solo l'etichetta.
 */

/**
 * @param variant `"primary" | "primary-left" | "secondary" | "destructive" | "outline-destructive" | "generic" | "generic-black" | "icon" | "icon-square" | "ghost"`? - visual style, default `primary`. `destructive` requires a confirm click before `onClick` fires
 * @param className string? - classNames for the `<button>`
 * @param children React.ReactNode - button label (also the first-state label for `destructive`)
 * @param startIcon React.ReactNode? - icon rendered before the label
 * @param endIcon React.ReactNode? - icon rendered after the label
 * @param description string? - secondary line rendered under the label
 * @param textSide `"left" | "right" | "center"`? - label alignment, default `center`
 * @returns `React.ReactNode`
 *
 * @example
 *  <Button variant="destructive" onClick={handleDelete}>
 *      Elimina
 *  </Button>
 */
export function Button({
    variant = "primary",
    className,
    children,
    startIcon,
    endIcon,
    description,
    textSide = "center",
    onClick,
    onBlur,
    onKeyDown,
    ...rest
}: ButtonProps) {
    const [armed, setArmed] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);

    /**
     * @review - 2026-08-03
     * Destrutturata e non lasciata in `...rest`: finirebbe come attributo
     * sconosciuto sul <button> del DOM, con tanto di warning di React.
     */
    const side = textSides[textSide];

    const needsConfirm = variant === "destructive";
    const shownVariant = needsConfirm && !armed ? "outline-destructive" : variant;
    const label = needsConfirm && armed ? CONFIRM_LABEL : children;

    useEffect(() => {
        if (!armed) return;
        const disarmIfOutside = (event: PointerEvent) => {
            if (buttonRef.current?.contains(event.target as Node)) return;
            setArmed(false);
        };
        document.addEventListener("pointerdown", disarmIfOutside);
        return () => document.removeEventListener("pointerdown", disarmIfOutside);
    }, [armed]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (needsConfirm && !armed) {
            event.preventDefault();
            event.currentTarget.focus();
            setArmed(true);
            return;
        }
        setArmed(false);
        if (needsConfirm && event.detail > 0) event.currentTarget.blur();
        onClick?.(event);
    };

    const handleBlur = (event: React.FocusEvent<HTMLButtonElement>) => {
        setArmed(false);
        onBlur?.(event);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Escape") setArmed(false);
        onKeyDown?.(event);
    };

    const handlers = {
        onClick: handleClick,
        onBlur: needsConfirm ? handleBlur : onBlur,
        onKeyDown: needsConfirm ? handleKeyDown : onKeyDown,
    };

    if (!startIcon && !endIcon && !description) {
        return (
            <button ref={buttonRef} className={cl(base, variants[shownVariant], side.justify, side.text, className)} {...handlers} {...rest}>
                <span className={cl("relative z-10", side.text)}>{label}</span>
                <span aria-hidden="true" className={cl(overlayBase, overlays[shownVariant])} />
            </button>
        );
    }

    return (
        <button ref={buttonRef} className={cl(base, variants[shownVariant], "justify-between px-[14px]", className)} {...handlers} {...rest}>
            {startIcon && <span className="relative z-10 flex flex-row h-full w-fit items-center">{startIcon}</span>}
            <span className={cl("relative z-10 flex flex-col w-full", side.items)}> // * questo? py-[7px] ps-[4px] pe-0
                <span className={cl(childText, side.text)}>{label}</span>
                {description && <span className={cl(descText, side.text)}>{description}</span>}
            </span>
            {endIcon && <span className="relative z-10">{endIcon}</span>}
            <span aria-hidden="true" className={cl(overlayBase, overlays[shownVariant])} />
        </button>
    );
}
