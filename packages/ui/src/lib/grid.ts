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

/**
 * Griglia "virtuale" usata in tutta l'app (header, sidebar, ...): i layout
 * sono flex, ma le larghezze replicano una grid con gap di 20px, così
 * elementi in contenitori diversi restano allineati in colonna.
 *
 * File riscritto per manutenibilità: le mappe di classi letterali
 * (COL_SPAN, FRACTION_SPAN, COL_START - una riga hardcodata per ogni
 * variante) sono state sostituite da due utility funzionali Tailwind
 * definite in stylesheets/global.css:
 *
 * - `w-cols-s/t`  -> larghezza di s colonne su t
 * - `ml-cols-s/t` -> offset sinistro di s colonne su t (per colStart)
 *
 * La formula vive SOLO lì; qui resta la logica che traduce l'argomento nel
 * nome di classe. Siccome i nomi sono costruiti a runtime (template
 * string), Tailwind non li troverebbe mai scansionando i sorgenti: in
 * global.css una `@source inline(...)` con brace expansion li safelist-a
 * tutti fino a MAX_DENOMINATOR. Le classi statiche restanti in questo file
 * ("w-full shrink-0", "ml-0") sono compilate grazie a `@source "../lib"`.
 *
 * Il fatto matematico che rende possibile tutto: con gap fisso di 20px la
 * larghezza di s colonne su t vale (100% - (t-1)*20px)/t*s + (s-1)*20px,
 * che semplificata è (100%+20px)*s/t - 20px. Dipende SOLO dal rapporto
 * s/t (2/4 = 1/2), e la griglia storica a 5 colonne è solo il caso t=5.
 */

import type { CSSProperties } from "react"

/**
 * @review - 2026-07-30
 * `GridCol` è nel file unico dei tipi (lib/types.ts).
 */

/** Denominatore massimo coperto dalla safelist in global.css. */
const MAX_DENOMINATOR = 12

/**
 * JS valuta l'espressione `2/4` PRIMA della chiamata, quindi qui arriva
 * solo il rapporto (0.5): si ricostruisce la frazione provando i
 * denominatori in ordine crescente - il primo che combacia è per forza la
 * forma ridotta, quindi 2/4 e 1/2 producono la stessa classe.
 */
function toFraction(n: number): { s: number; t: number } | null {
  for (let t = 2; t <= MAX_DENOMINATOR; t++) {
    const s = Math.round(n * t)
    if (s < 1 || s >= t) continue
    if (Math.abs(s / t - n) < 1e-9) return { s, t }
  }
  return null
}

/**
 * Equivalente di `col-span-n` per i layout flex della griglia virtuale.
 * Due sintassi:
 *
 * - `colSpanNum(3, 5)`   -> intero 1..5: n colonne della griglia a 5 (la griglia
 *   a 5 resta il default quando non si precisa il totale).
 * - `colSpan(2/4)` -> frazione: 2 colonne su un totale di 4, per
 *   contenitori annidati con un numero di colonne diverso da 5.
 *
 * ATTENZIONE: le frazioni intere (`4/4`, `2/2`, ...) arrivano come 1, quindi
 * `1` significa "tutta la larghezza" (w-full) e NON "1 colonna su 5", che
 * si scrive esplicitamente `colSpanNum(1, 5)`.
 *
 * @deprecated use `colSpan()`
 */
export function colSpanNum(n: number): string {
  // Frazione intera (4/4, 2/2, ...), 1 esplicito o riga piena: w-full.
  if (n === 1 || n === 5) {
    return "w-full shrink-0"
  }
  if (Number.isInteger(n) && n >= 2 && n <= 4) {
    return `w-cols-${n}/5`
  }
  if (n > 0 && n < 1) {
    const f = toFraction(n)
    if (f) return `w-cols-${f.s}/${f.t}`
  }
  throw new Error(
    `colSpan(${n}): valore non valido. Usa un intero 1..5 (1 = riga intera) oppure una frazione s/t con 0 < s <= t <= ${MAX_DENOMINATOR}.`,
  )
}

/**
 * @review - 2026-08-06
 * Forma (n, tot): larghezza di n colonne su tot, in dvw invece che in % del
 * padre. Ritorna uno STILE INLINE, non una classe - va passato a `style`, mai
 * interpolato in className: `${colSpan(1, 5)}` produce la classe letterale
 * "[object Object]" e l'elemento resta senza larghezza (era il bug del box
 * profilo nell'header, e con lui di mezza app dopo la rinomina in colSpanNum).
 *
 * Matematica: la griglia è il viewport meno 20px di padding per lato
 * (root-shell.tsx: px-[20px] sull'header, p-[20px] sullo slot) con gap di
 * 20px. Con W = 100dvw - 40px la colonna vale (W - 20(tot-1))/tot, quindi
 *
 *   span(n)  = n*colonna + 20(n-1) = (100n/tot)dvw - (20n/tot + 20)px
 *   start(n) = n*colonna + 20n     = (100n/tot)dvw - (20n/tot)px
 *
 * cioè start(n) - span(n) = 20px, il gap finale. La sottrazione DIPENDE da n:
 * la prima stesura usava una costante (24px per n=1, 28px altrimenti), esatta
 * solo fino a n=2 - a 3 colonne su 5 la larghezza era 4px in eccesso, e
 * l'errore cresceva di 4px per colonna.
 *
 * In dvw e non in % del padre perché la griglia è UNA per tutta la finestra:
 * un contenitore annidato chiede "1 colonna" senza sapere quante ne occupa il
 * padre. Prima funzionava solo per la self-similarità delle frazioni (1/3 di
 * 3 colonne = 1/5 di 5) e obbligava a ricalcolare il totale a ogni annidamento.
 *
 * flexShrink: 0 replica il `flex-shrink: 0` che l'utility w-cols-* portava con
 * sé: dentro una riga flex una larghezza dichiarata non deve essere compressa
 * dai fratelli, altrimenti la colonna non è più una colonna.
 */
/**
 * @review - 2026-09-07
 * La LUNGHEZZA di n colonne su tot, da sola. E' la formula qui sopra e vive
 * solo qui: colSpan/minColSpan/maxColSpan sono tre confezioni della stessa
 * misura, prima ricopiata tre volte a mano.
 *
 * Esiste come export perché `colSpan(...)` è un CSSProperties intero e non si
 * può infilare dove ci vuole una lunghezza: chi deve comporre la misura in un
 * altro punto (un `max-width` accanto a un `colStart`, una `transform`, una
 * variabile CSS) chiede `colWidth` invece di frugare dentro l'oggetto con
 * `colSpan(1, 5).width as string` - che era il modo in cui la cosa andava
 * storta, perché `{maxWidth: colSpan(1, 5)}` typecheckava (CSSProperties
 * accetta object su alcune proprietà) e React scartava il valore in silenzio,
 * lasciando l'elemento senza tetto di larghezza.
 */
export function colWidth(n: number, tot: number = 5): string {
  return `calc(${(100 * n) / tot}dvw - ${(20 * n) / tot + 20}px)`
}

export function colSpan(n: number, tot: number = 5): CSSProperties {
  return { width: colWidth(n, tot), flexShrink: 0 }
}

export function minColSpan(n: number, tot: number = 5): CSSProperties {
  return { minWidth: colWidth(n, tot), flexShrink: 0 }
}

/**
 * @review - 2026-09-07
 * Il tetto: l'elemento cresce come vuole ma non supera n colonne. Terzo
 * membro della famiglia, aggiunto perché il caso "colonne come max-width" era
 * frequente e senza una funzione sua veniva scritto a mano sbagliato.
 *
 * NON porta `flexShrink: 0`, al contrario di colSpan e minColSpan: lì la
 * misura è la larghezza voluta e comprimerla la falsa, qui è solo un limite
 * superiore e chi lo usa vuole per definizione essere elastico sotto al tetto.
 */
export function maxColSpan(n: number, tot: number = 5): CSSProperties {
  return { maxWidth: colWidth(n, tot) }
}

/**
 * Offset sinistro sulla griglia virtuale, SIMMETRICO a colSpan: se colSpan è
 * "quanta griglia OCCUPA l'elemento", colStart è "quanta griglia SALTA a
 * sinistra". Stessa sintassi frazionaria di colSpan (colStart(2/4), come
 * colSpan(2/4)); insieme piastrellano: colStart(2/4)+colSpan(2/4) salta metà
 * e occupa l'altra metà -> tocca il bordo destro. Un intero 1..5 è la scorciatoia
 * "colonna n della griglia a 5" (offset di n-1 colonne+gap, quindi colStart(1)
 * = nessun offset). Qualunque altro valore è il rapporto di offset DIRETTO:
 * l'offset vale (100%+20px)*ratio (la larghezza di s colonne su t è
 * (100%+20px)*s/t - 20px, l'offset per saltarle è la stessa quota senza il
 * -20px del gap finale).
 *
 * PERCHE' ritorna uno stile inline e non una classe come colSpan: qui serve
 * accettare QUALSIASI frazione (es. colStart(1.2/5) = 0.24, colStart(1.3)),
 * e un valore arbitrario non è esprimibile con `ml-cols-s/t` - quella utility
 * cerca la classe in una safelist ENUMERATA (denominatori fino a 12), e
 * 1.2/5 = 6/25 o 1.3/5 = 13/50 non ci starebbero mai senza gonfiare la lista
 * all'infinito (il "tutto hardcoded" da eliminare). Calcolando il `calc()`
 * esatto e passandolo inline non c'è nessun limite né safelist. colSpan resta
 * a classi: usa frazioni pulite ed è cablato in molti className condizionali.
 *
 * @deprecated use `colStart()`
 */
export function colStartNum(n: number): CSSProperties {
  const ratio = Number.isInteger(n) && n >= 1 && n <= 5 ? (n - 1) / 5 : n
  return ratio === 0 ? {} : { marginLeft: `calc((100% + 20px) * ${ratio})` }
}

/**
 * @review - 2026-08-06
 * Simmetrico a colSpan: quante colonne SALTA l'elemento a sinistra (vedi lì
 * per la formula e per il motivo del dvw). n = 0 -> nessun margine, così un
 * ramo "parte dal bordo" si scrive colStart(0) senza casi speciali nel
 * chiamante. n frazionario è ammesso (mezza colonna: colStart(0.5)).
 *
 * La versione precedente sottraeva 4px per colonna, esatto solo per tot = 5:
 * la quota di gap da recuperare è 20/tot per colonna, non una costante.
 */
export function colStart(n: number, tot: number = 5): CSSProperties {
  if (n === 0) return {}
  return { marginLeft: `calc(${(100 * n) / tot}dvw - ${(20 * n) / tot}px)` }
}
