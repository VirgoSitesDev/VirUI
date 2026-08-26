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
 * Ritaglio quadrato centrato per le immagini di profilo, lato client.
 *
 * Non c'è (ancora) un'interfaccia di crop: l'utente sceglie un file e basta,
 * quindi il quadrato lo si ricava dal centro dell'immagine — il lato è il
 * minore fra larghezza e altezza, gli avanzi si buttano simmetricamente.
 *
 * Perché nel browser e non nell'endpoint: il server dovrebbe decodificare
 * l'immagine per ritagliarla (una dipendenza tipo sharp e una superficie di
 * decodifica in più su byte non fidati), mentre qui il canvas c'è già. Il
 * ritaglio è comunque solo cosmetico: il controllo che conta — tipo, peso,
 * permessi — resta sull'endpoint, che accetta qualsiasi immagine valida
 * anche se non quadrata.
 */

/** Tipi che canvas.toBlob sa produrre ovunque. Fuori da qui si ricade su PNG. */
const ENCODABLE = new Set(["image/jpeg", "image/png", "image/webp"])

/**
 * @review - 2026-08-10
 * Lato massimo del risultato: 200px. Una propic non viene mai mostrata sopra i
 * 108px (l'header espanso), quindi bastano per il doppio della densità di
 * pixel, e un ritratto da telefono passa da qualche MB a qualche decina di KB
 * — che è il punto: lo storage non deve riempirsi di immagini grandi 5 volte
 * più di come vengono mostrate. Le immagini già più piccole non vengono
 * ingrandite: `target` è il minore fra lato e tetto.
 */
const MAX_SIDE = 200

const extensionFor = (mimeType: string) => ({
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}[mimeType] ?? "png")

/**
 * Ricava dal file scelto un quadrato centrato, riscalato a `maxSide`.
 *
 * Se qualcosa non va (formato che il browser non sa decodificare, canvas non
 * disponibile) restituisce il file originale: meglio caricare un'immagine non
 * quadrata che perdere quello che l'utente ha appena scelto — l'Avatar la
 * ritaglia comunque a cerchio con object-cover.
 */
export async function cropToSquare(file: File, maxSide: number = MAX_SIDE): Promise<File> {
    /**
     * `imageOrientation: "from-image"` applica l'EXIF: senza, le foto scattate
     * col telefono in verticale arrivano ruotate di 90°, perché l'orientamento
     * è un tag dei metadati e il canvas disegna i pixel così come sono.
     */
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null)
    if (!bitmap) return file

    try {
        const side = Math.min(bitmap.width, bitmap.height)
        if (side === 0) return file

        const target = Math.min(side, maxSide)

        const canvas = document.createElement("canvas")
        canvas.width = target
        canvas.height = target

        const context = canvas.getContext("2d")
        if (!context) return file

        context.drawImage(
            bitmap,
            (bitmap.width - side) / 2,
            (bitmap.height - side) / 2,
            side,
            side,
            0,
            0,
            target,
            target,
        )

        const mimeType = ENCODABLE.has(file.type) ? file.type : "image/png"
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, 0.92))
        if (!blob) return file

        const base = file.name.replace(/\.[^.]+$/, "") || "propic"
        return new File([blob], `${base}.${extensionFor(mimeType)}`, { type: mimeType })
    } finally {
        bitmap.close()
    }
}
