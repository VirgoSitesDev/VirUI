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
 * @review - 2026-08-10
 * Le classi tipografiche di TITOLO e DESCRIZIONE della scheda di un lavoro,
 * salite qui da apps/wezy/app/(app)/work/details/utils.ts (che ora le
 * ri-esporta, così i suoi import non cambiano).
 *
 * Il motivo è la preview di una task (blocks/task-preview.tsx): la richiesta è
 * che usi "lo stesso stile della preview del lavoro", e lo stesso stile scritto
 * due volte ai due lati del confine app/package è esattamente il modo in cui i
 * due si mettono a divergere — con la particolarità che qui nessuno se ne
 * accorgerebbe, perché le due schede non si vedono mai nella stessa pagina.
 *
 * Il file è un `.ts` senza JSX e senza "use client", come il modulo da cui
 * arrivano: restano importabili anche da un componente server o da una route.
 *
 * Ognuna delle due è usata almeno DUE volte per scheda — sul testo statico e
 * sul campo che lo sostituisce in modifica (vedi EditableText) — ed è il vincolo
 * che le ha fatte nascere costanti: cliccando, lo stile non deve cambiare.
 */
export const TITLE_CLASS = "font-ibm-plex-sans font-semibold text-[24px]/[24px] text-virgo-gray";
export const DESCRIPTION_CLASS = "font-ibm-plex-sans font-regular text-[14px]/[20px] text-virgo-gray/[60%]";
