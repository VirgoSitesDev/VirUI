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

import { cloneElement, isValidElement, useRef } from "react"

import { cropToSquare } from "../lib/image"
import { ModifyPic } from "@virgositesdev/icons/icon"

export interface AvatarProps {
    imageUrl?: string
    name: string
    size?: number
    className?: string
    canEdit?: boolean
    fallBack?: React.ReactElement
    notRounded?: boolean
    /**
     * @review - 2026-08-10
     * Riceve l'immagine scelta dall'utente, GIA' ritagliata a quadrato centrato.
     * L'Avatar apre il selettore di file e prepara il file; caricarlo è del
     * consumer, che sa a quale entità appartiene la foto (utente, impiegato,
     * azienda) e ha il client per l'upload - qui non si fa rete.
     */
    onPicChange?: (file: File) => void
}

/**
 * @review - 2026-08-10
 * Avatar è ora l'unico punto di ingresso: i consumer non alternano più fra
 * <Avatar> e l'icona di ripiego, ma passano quell'icona nello slot `fallBack`.
 * Ordine di risoluzione: immagine -> `fallBack` -> iniziale del nome.
 * Il `fallBack` viene clonato per ereditare `size` dell'Avatar quando il
 * chiamante non lo specifica: così l'icona riempie il cerchio a ogni misura
 * (40 compatto / 108 espanso) senza doverla tenere in sync a mano.
 * Le icone di ripiego (Profile, Company, Work) disegnano già il proprio
 * cerchio grigio, quindi lo slot NON aggiunge sfondo: quello resta solo sul
 * ramo iniziale, dove serve.
 *
 * @param imageUrl string? - immagine dell'avatar; se assente si scende a `fallBack` poi all'iniziale del nome
 * @param name string - usato per l'iniziale di ripiego e per l'accessibilità
 * @param size number? - diametro in px, default `60`
 * @param className string?
 * @param canEdit boolean? - mostra il controllo per cambiare foto, default `false`
 * @param fallBack React.ReactElement? - icona clonata con `size` quando `imageUrl` è assente
 * @param notRounded boolean? - disabilita `rounded-full` sul cerchio, default `false`
 * @param onPicChange `(file: File) => void`? - chiamata con l'immagine già ritagliata scelta dall'utente, vedi `AvatarProps.onPicChange` sopra
 * @returns `React.ReactNode`
 */
export function Avatar({imageUrl, name, size = 60, className, canEdit = false, fallBack, notRounded = false, onPicChange, ...other}: AvatarProps & React.HTMLAttributes<HTMLDivElement>) {
    const sizedFallBack = isValidElement<{ size?: number }>(fallBack)
        ? cloneElement(fallBack, { size: fallBack.props.size ?? size })
        : fallBack

    const initial = name.trim().charAt(0).toUpperCase()

    /**
     * @review - 2026-08-10
     * L'unico modo di aprire l'esplora risorse è il click su un <input
     * type="file">: non esiste un'API per farlo da codice. L'input resta
     * quindi nel markup, nascosto, e il badge gli inoltra il click.
     */
    const pickerRef = useRef<HTMLInputElement>(null)

    const handlePicked = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const picked = event.target.files?.[0]
        /**
         * Azzerare il value PRIMA di uscire: senza, riscegliere lo stesso file
         * subito dopo (tipico se il primo upload fallisce) non emette nessun
         * change - il valore dell'input non è cambiato.
         */
        event.target.value = ""
        if (!picked) return
        onPicChange?.(await cropToSquare(picked))
    }

    /**
     * @review - 2026-08-10
     * `shrink-0` sul wrapper e non solo sul cerchio: da quando il badge ha
     * imposto un wrapper `relative`, è LUI il flex item nelle righe
     * dell'header. Senza, il wrapper si comprime mentre il cerchio tiene la
     * sua `minWidth` e sborda - e la riga del profilo, che ha
     * `overflow-hidden`, taglia l'avatar quando lo spazio è poco.
     */
    return(
        <div className="relative shrink-0">
            <div style={{width: size, height: size, minWidth: size}} className={`${notRounded ? "" : "rounded-full"} overflow-hidden ${className ?? ""}`} {...other}>
                {imageUrl ?
                    <img className="w-full h-full object-cover" src={imageUrl} />
                : sizedFallBack ?
                    <div style={{width: size, height: size}} className="flex items-center justify-center">
                        {sizedFallBack}
                    </div>
                :
                    <div style={{width: size, height: size, fontSize: size * 1/2, lineHeight: `${size * 1/2}px`}} className="pb-[0.12em] pl-[0.05em] flex items-center justify-center bg-virgo-gray/[60%] font-ibm-plex-sans font-semibold text-virgo-gray-100 select-none">
                        {initial}
                    </div>
                }
            </div>
            {/**
              * @review - 2026-08-10
              * L'input sta FUORI dal ramo `canEdit` - basta `onPicChange` - e il
              * suo onClick ferma la risalita. Sono due lati dello stesso bug:
              *
              * `pickerRef.current.click()` non è un "click finto", è un evento
              * click vero dispatchato sull'input, e quindi BOLLA. Nell'header
              * risaliva fino al box <Animated onClick={handleToggleDetails}> e
              * lo richiudeva: `canEdit` (= box espanso) tornava false e l'input
              * si smontava MENTRE l'esplora risorse era ancora aperta. Il
              * change scattava poi su un nodo staccato dall'albero, che React
              * non ascolta più: nessun errore, nessuna richiesta, niente.
              * Lo stopPropagation del bottone non c'entrava - fermava il click
              * DEL BOTTONE, non quello generato dopo.
              *
              * Tenerlo montato indipendentemente da `canEdit` è la seconda
              * rete: qualunque altra cosa richiuda il box (un refetch della
              * sessione, un cambio di sezione) mentre la finestra è aperta
              * farebbe sparire di nuovo la scelta dell'utente.
              */}
            {onPicChange &&
                <input
                    ref={pickerRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onClick={(e) => e.stopPropagation()}
                    onChange={handlePicked}
                />
            }
            {canEdit && onPicChange &&
                <button
                    type="button"
                    aria-label="Cambia immagine"
                    onClick={(e) => { e.stopPropagation(); pickerRef.current?.click() }}
                    className="absolute z-200 right-0 bottom-0 flex bg-virgo-gray-125 rounded-full p-[2px] cursor-pointer"
                >
                    <ModifyPic />
                </button>
            }
        </div>
    )
}