/**
 * @copyright © 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 */

/**
 * @review - 2026-07-22
 * Download dei byte da dare in pasto ai viewer (docx, fogli di calcolo, pptx,
 * testo). Unico punto in cui la preview fa rete: le regole stanno qui invece
 * che ripetute in ogni viewer.
 *
 * Sicurezza:
 * - SOLO same-origin. Un file esterno (Drive, OneDrive, Dropbox) non si scarica
 *   dal browser — CORS lo bloccherebbe comunque — e soprattutto NON introduciamo
 *   una route proxy che scarica un URL arbitrario per conto dell'utente: sarebbe
 *   una SSRF verso la rete interna. I file esterni si aprono col provider
 *   (embed Google) o col link diretto.
 * - `redirect: "error"`: un redirect verso un altro host aggirerebbe il
 *   controllo di origine fatto prima della richiesta.
 * - Tetto sui byte, controllato sia sul Content-Length dichiarato sia sul
 *   corpo effettivamente ricevuto: un file enorme (o un Content-Length
 *   mentitore) farebbe esplodere la memoria della tab mentre il parser lavora.
 */

/** Tetto per i formati binari (docx/xlsx/pptx): oltre, il parser client-side non è più sensato. */
export const MAX_PREVIEW_BYTES = 25 * 1024 * 1024;

/** Tetto per i file di testo: il rendering è una <pre>, non serve di più. */
export const MAX_TEXT_BYTES = 2 * 1024 * 1024;

/** Il file non è servito dalla nostra origine: la preview locale non è possibile. */
export class CrossOriginPreviewError extends Error {
    constructor() {
        super("Il file è ospitato su un servizio esterno e non può essere aperto qui.");
        this.name = "CrossOriginPreviewError";
    }
}

/** Il file supera il tetto di dimensione per l'anteprima. */
export class PreviewTooLargeError extends Error {
    constructor(maxBytes: number) {
        super(`Il file supera i ${Math.round(maxBytes / (1024 * 1024))} MB previsti per l'anteprima.`);
        this.name = "PreviewTooLargeError";
    }
}

export function isSameOrigin(url: string): boolean {
    if (typeof window === "undefined") return false;
    try {
        return new URL(url, window.location.href).origin === window.location.origin;
    } catch {
        return false;
    }
}

async function requestFile(url: string, signal: AbortSignal, maxBytes: number): Promise<ArrayBuffer> {
    if (!isSameOrigin(url)) throw new CrossOriginPreviewError();

    const response = await fetch(url, { signal, credentials: "same-origin", redirect: "error" });
    if (!response.ok) throw new Error(`Il file non è raggiungibile (HTTP ${response.status}).`);

    const declared = Number(response.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxBytes) throw new PreviewTooLargeError(maxBytes);

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > maxBytes) throw new PreviewTooLargeError(maxBytes);

    return buffer;
}

export function fetchPreviewBytes(url: string, signal: AbortSignal, maxBytes = MAX_PREVIEW_BYTES): Promise<ArrayBuffer> {
    return requestFile(url, signal, maxBytes);
}

export async function fetchPreviewText(url: string, signal: AbortSignal, maxBytes = MAX_TEXT_BYTES): Promise<string> {
    const buffer = await requestFile(url, signal, maxBytes);
    // fatal:false → un file non-UTF8 diventa leggibile con caratteri di
    // sostituzione invece di far fallire tutta l'anteprima.
    return new TextDecoder("utf-8", { fatal: false }).decode(buffer);
}
