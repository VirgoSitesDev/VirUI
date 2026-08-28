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
    variant?: "primary" | "secondary" | "destructive" | "generic" | "generic-black" | "icon" | "icon-square" | "ghost";
    className?: string;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    description?: string;
    children: React.ReactNode;
    textSide?: "left" | "right" | "center"
    requireConfirmation?: boolean
    confirmationText?: string
}

/**
 * Una classe per ogni variante. Usato con `satisfies` da tutte le tabelle di
 * stile: aggiungere una variante all'union le rende incomplete in
 * compilazione, così nessuno stato resta scoperto per dimenticanza.
 */
type VariantTable = Record<NonNullable<ButtonProps["variant"]>, string>;

const base = "relative flex flex-row items-center transition-colors duration-200 cursor-pointer focus-visible:outline-3 focus-visible:outline-virgo/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none select-none truncate";

/**
 * @review - 2026-08-28
 * Le sei tabelle qui sotto sono a STRATI, non alternative: `variants` è la base
 * e tutte le altre si sovrappongono a essa con `cl` (twMerge), che a parità di
 * proprietà fa vincere l'ultima classe. Due conseguenze pratiche:
 *
 * - in ogni tabella diversa da `variants` si elencano SOLO le classi che
 *   cambiano. Una cella vuota non è un buco: significa "come la variante
 *   normale", che è il fallback giusto per ogni combinazione non ancora
 *   disegnata (geometria, font e padding arrivano comunque da `variants`);
 * - il prefisso `hover:` / `active:` va scritto LETTERALMENTE qui dentro, mai
 *   costruito a runtime (`"hover:" + cls`): Tailwind genera il CSS scansionando
 *   i sorgenti alla ricerca di stringhe di classe complete, quindi un prefisso
 *   concatenato in JS non produrrebbe alcuna regola. Scritto per esteso invece
 *   funziona ed è anche più preciso di uno stile "a stato": twMerge sa che
 *   `hover:bg-a` è in conflitto con `hover:bg-b` ma NON con `bg-c`, quindi un
 *   override di hover non tocca il colore a riposo.
 */

// Varianti normali. Gli stati interattivi stanno nelle tabelle dedicate.
const variants = {
    primary:              "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo text-virgo-gray-100 inset-ring-1 inset-ring-virgo-580",
    secondary:            "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-20 pt-[4px] pb-[6px] gap-[10px] bg-virgo/[6%] text-virgo",
    destructive:          "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-destructive-500 text-virgo-gray-100 inset-ring-1 inset-ring-destructive-520",
    generic:              "font-ibm-plex-sans font-semibold justify-start rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-white text-virgo-gray",
    "generic-black":      "font-ibm-plex-sans font-semibold justify-start rounded-[12px] px-[20px] py-[12px] gap-[8px] bg-virgo-gray text-virgo-gray-100 inset-ring-1 inset-ring-virgo-gray-720",
    icon:                 "font-ibm-plex-sans font-semibold justify-center px-[12px] py-[12px] gap-[8px] rounded-full p-[12px] w-fit h-fit aspect-square bg-virgo text-virgo-gray-100",
    "icon-square":        "font-ibm-plex-sans font-semibold justify-center rounded-[12px] px-[10px] py-[12px] gap-[8px] w-fit h-fit aspect-square bg-virgo-gray text-virgo-gray-100 inset-ring-1 inset-ring-virgo-gray",
    ghost:                "font-ibm-plex-sans font-semibold justify-center bg-transparent text-virgo-gray border-none",
} satisfies VariantTable;

// Varianti normali in hover
const hoverClasses = {
    primary:                "hover:bg-virgo-580 hover:inset-ring-virgo-660",
    secondary:              "hover:bg-virgo/[12%]",
    destructive:            "hover:bg-destructive-520 hover:inset-ring-destructive-540 hover:text-virgo-gray-100",
    generic:                "hover:bg-virgo-gray-280",
    "generic-black":        "hover:bg-virgo-gray-720 hover:inset-ring-2 hover:inset-ring-virgo-gray-740",
    icon:                   "hover:bg-virgo-560",
    "icon-square":          "hover:bg-virgo-gray-720 hover:inset-ring-2 hover:inset-ring-virgo-gray-740",
    ghost:                  "",
} satisfies VariantTable;

// Varianti normali in stato active
const activeClasses = {
    primary:                "active:bg-virgo-660 active:inset-ring-2 active:inset-ring-virgo-740",
    secondary:              "active:inset-ring-4 active:inset-ring-virgo",
    destructive:            "active:bg-virgo-540 active:inset-ring-2 active:inset-ring-virgo-560",
    generic:                "active:inset-ring-4 active:inset-ring-virgo-gray-740",
    "generic-black":        "active:bg-virgo-gray-740 active:inset-ring-760 active:inset-ring-4",
    icon:                   "",
    "icon-square":          "active:bg-virgo-gray-740 active:inset-ring-760 active:inset-ring-4",
    ghost:                  "",
} satisfies VariantTable;

// Varianti quando `requireConfirmation = true`, prima del primo click
const confirmationVariants = {
    primary:                "bg-transparent text-virgo",
    secondary:              "",
    destructive:            "bg-transparent text-destructive-500",
    generic:                "",
    "generic-black":        "bg-transparent text-virgo-gray inset-ring-virgo-gray",
    icon:                   "",
    "icon-square":          "bg-transparent inset-ring-virgo-gray",
    ghost:                  "",
} satisfies VariantTable;

// Varianti quando `requireConfirmation = true` e c'è un hover
const confirmationHoverClasses = {
    primary:                "hover:bg-transparent hover:inset-ring-2 hover:inset-ring-virgo-580 hover:text-virgo-580",
    secondary:              "",
    destructive:            "hover:bg-transparent hover:inset-ring-2 hover:inset-ring-destructive-520 hover:text-destructive-520",
    generic:                "",
    "generic-black":        "hover:bg-transparent hover:text-virgo-gray-100 hover:text-virgo-gray-720 hover:inset-ring-virgo-gray-720",
    icon:                   "",
    "icon-square":          "hover:bg-transparent hover:text-virgo-gray-100 hover:inset-ring-virgo-gray-720",
    ghost:                  "",
} satisfies VariantTable;

const confirmationActiveClasses = {
    primary:                "active:bg-transparent active:inset-ring-4 active:inset-ring-virgo-660 active:text-virgo-660",
    secondary:              "",
    destructive:            "active:bg-transparent active:inset-ring-4 active:inset-ring-destructive-540 active:text-destructive-540",
    generic:                "",
    "generic-black":        "active:bg-transparent active:inset-ring-virgo-gray-740 active:text-virgo-gray-740",
    icon:                   "",
    "icon-square":          "active:bg-transparent active:inset-ring-virgo-gray-740",
    ghost:                  "",
} satisfies VariantTable;

// Varianti quando `requireConfirmation = true` e c'è già stato il primo click
const confirmationStates = {
    primary:                "",
    secondary:              "",
    destructive:            "",
    generic:                "",
    "generic-black":        "",
    icon:                   "",
    "icon-square":          "",
    ghost:                  "",
} satisfies VariantTable;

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
const childText = "text-[15px] text-left text-inherit font-semibold";
const descText  = "text-[13.65px] text-left text-inherit font-normal";

/**
 * @review - 2026-07-30 (aggiornata il 2026-08-28)
 * Doppio click di conferma, così un'azione irreversibile non parte mai al
 * primo click:
 *
 * 1. a riposo si disegna con `confirmationVariants` +
 *    `confirmationHoverClasses` sovrapposte alla variante normale (per
 *    `destructive`: contorno rosso su sfondo tenue);
 * 2. il primo click NON chiama l'onClick del chiamante: arma il bottone, che
 *    passa a `confirmationStates` e all'etichetta "Conferma";
 * 3. il secondo click disarma ed esegue l'onClick.
 *
 * @review - 2026-08-28
 * La conferma è passata da essere legata alla variante a essere il parametro
 * `requireConfirmation`, perché le due cose erano sovrapposte per comodità ma
 * non coincidono: esistono azioni irreversibili che non si disegnano di rosso
 * (un "Pubblica", un "Revoca accesso" in `generic`) e destructive che sono già
 * dentro una modale di conferma, dove il doppio click è solo un click in più.
 *
 * Il default resta però `variant === "destructive"` e non `false`: la conferma
 * è una protezione, e un default che la toglie sarebbe un downgrade di
 * sicurezza silenzioso su ogni `destructive` già scritto — nessun errore di
 * compilazione, solo bottoni che da un giorno all'altro cancellano al primo
 * click. Chi non la vuole ora lo dice con `requireConfirmation={false}`.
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
 * @param variant `"primary" | "secondary" | "destructive" | "generic" | "generic-black" | "icon" | "icon-square" | "ghost"`? - visual style, default `primary`
 * @param requireConfirmation boolean? - ask for a confirm click before `onClick` fires. Defaults to `true` for `destructive` and `false` for every other variant; pass it explicitly to opt in or out
 * @param className string? - classNames for the `<button>`
 * @param children React.ReactNode - button label (also the first-state label when confirmation is on)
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
    // Il default legge `variant`, destrutturata sopra: in un pattern di
    // destructuring i default possono riferirsi ai binding già introdotti.
    requireConfirmation = variant === "destructive",
    confirmationText = "Conferma",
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


    /**
     * @review - 2026-08-28
     * Ordine degli strati = ordine di precedenza: `cl` passa da twMerge, che a
     * parità di proprietà fa vincere l'ultima classe.
     *
     * `hoverClasses` e `activeClasses` restano SEMPRE in gioco, anche in
     * conferma: sono lo stato interattivo di base, e le tabelle di conferma vi
     * si sovrappongono solo dove hanno qualcosa da dire. È questo a rendere
     * corretto lo stato armato, che si disegna come la variante normale e
     * deve quindi conservarne anche l'hover.
     */
    const variantClass = cl(
        variants[variant],
        hoverClasses[variant],
        activeClasses[variant],
        requireConfirmation && !armed && [confirmationVariants[variant], confirmationHoverClasses[variant], confirmationActiveClasses[variant],],
        requireConfirmation && armed && confirmationStates[variant],
    );
    const label = requireConfirmation && armed ? confirmationText : children;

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
        if (requireConfirmation && !armed) {
            event.preventDefault();
            event.currentTarget.focus();
            setArmed(true);
            return;
        }
        setArmed(false);
        if (requireConfirmation && event.detail > 0) event.currentTarget.blur();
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
        onBlur: requireConfirmation ? handleBlur : onBlur,
        onKeyDown: requireConfirmation ? handleKeyDown : onKeyDown,
    };

    if (!startIcon && !endIcon && !description) {
        return (
            <button ref={buttonRef} className={cl(base, variantClass, side.justify, side.text, className)} {...handlers} {...rest}>
                <span className={cl("relative z-10", side.text)}>{label}</span>
            </button>
        );
    }

    return (
        <button ref={buttonRef} className={cl(base, variantClass, "justify-between px-[14px]", className)} {...handlers} {...rest}>
            {startIcon && <span className="relative z-10 flex flex-row h-full w-fit items-center">{startIcon}</span>}
            <span className={cl("relative z-10 flex flex-col w-full", side.items)}> // * questo? py-[7px] ps-[4px] pe-0
                <span className={cl(childText, side.text)}>{label}</span>
                {description && <span className={cl(descText, side.text)}>{description}</span>}
            </span>
            {endIcon && <span className="relative z-10">{endIcon}</span>}
        </button>
    );
}
