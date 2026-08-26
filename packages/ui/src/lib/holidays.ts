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

/**
 * @review - 2026-08-03
 * Festività nazionali italiane. Servono al grafo attività, che colora di grigio
 * i giorni in cui non ci si aspetta lavoro (festivi e domeniche) per non farli
 * leggere come giornate lavorative vuote.
 *
 * Solo le festività NAZIONALI: il santo patrono è comunale (il 7 dicembre a
 * Milano, il 24 giugno a Firenze…) e dipenderebbe dalla sede dell'azienda, che
 * qui non è nota. Meglio un giorno festivo mostrato come feriale che un giorno
 * feriale spento per tutti.
 *
 * Tutte le date sono costruite e confrontate nel fuso LOCALE, come la griglia
 * del grafo: un confronto in UTC sposterebbe ogni festività di un giorno per
 * chiunque stia a est di Greenwich — cioè per l'Italia.
 */

/**
 * Domenica di Pasqua nel calendario gregoriano (algoritmo di
 * Meeus/Jones/Butcher). Serve perché il lunedì dell'Angelo è l'unica festività
 * italiana MOBILE: senza il calcolo bisognerebbe mantenere a mano una tabella
 * anno per anno, che è esattamente il tipo di dato che si dimentica di
 * aggiornare e che sbaglia in silenzio.
 *
 * I nomi delle variabili sono quelli dell'algoritmo: sono privi di significato
 * preso uno per uno (sono resti di divisioni successive) e rinominarli in
 * qualcosa di "leggibile" renderebbe solo più difficile ricontrollarlo contro la
 * formula pubblicata.
 */
export function easterSunday(year: number): Date {
    const a = year % 19
    const b = Math.floor(year / 100)
    const c = year % 100
    const d = Math.floor(b / 4)
    const e = b % 4
    const f = Math.floor((b + 8) / 25)
    const g = Math.floor((b - f + 1) / 3)
    const h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4)
    const k = c % 4
    const l = (32 + 2 * e + 2 * i - h - k) % 7
    const m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31)
    const day = ((h + l - 7 * m + 114) % 31) + 1

    /** `month` esce 3 (marzo) o 4 (aprile); il costruttore vuole 0-based. */
    return new Date(year, month - 1, day)
}

/** Festività a data fissa, come coppie [mese 0-based, giorno]. */
const FIXED_HOLIDAYS: ReadonlyArray<readonly [number, number]> = [
    [0, 1], // Capodanno
    [0, 6], // Epifania
    [3, 25], // Festa della Liberazione
    [4, 1], // Festa del Lavoro
    [5, 2], // Festa della Repubblica
    [7, 15], // Ferragosto
    [10, 1], // Ognissanti
    [11, 8], // Immacolata Concezione
    [11, 25], // Natale
    [11, 26], // Santo Stefano
]

/**
 * true se la data è una festività nazionale italiana.
 *
 * La domenica di Pasqua non compare fra i casi: è una domenica, e chi consuma
 * questa funzione tratta già le domeniche come non lavorative. Aggiungerla
 * sarebbe una condizione che non può mai cambiare l'esito.
 */
export function isItalianHoliday(date: Date): boolean {
    const month = date.getMonth()
    const day = date.getDate()

    if (FIXED_HOLIDAYS.some(([m, d]) => m === month && d === day)) return true

    /** Lunedì dell'Angelo: il giorno dopo la Pasqua dello STESSO anno. */
    const easterMonday = easterSunday(date.getFullYear())
    easterMonday.setDate(easterMonday.getDate() + 1)

    return easterMonday.getMonth() === month && easterMonday.getDate() === day
}
