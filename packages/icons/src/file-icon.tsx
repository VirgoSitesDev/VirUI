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
 * @review - 2026-08-10
 * Scelta dell'ICONA di un file, estratta da components/sidebarItem.tsx perché i
 * chiamanti non sono più solo le righe di elenco: anche l'intestazione della
 * preview (blocks/preview.tsx) mostrava un'icona, e quella era hardcodata a
 * OneDrive per QUALSIASI file - un PDF del bucket compreso.
 *
 * La regola (già usata in sidebar, qui solo spostata) è: vince il TIPO, il
 * provider è il fallback. Un'icona di brand risponde a "dove sta il file", che
 * è l'informazione meno utile quando il file lo stai già guardando; quella di
 * tipo risponde a "che cosa è". Il provider resta l'unica risposta possibile
 * per i formati nativi Google, che un tipo locale non ce l'hanno.
 */

import { fileKindOf } from "../../ui/src/lib/file-kind"
import { FileProviderEnum, type FileKind } from "../../ui/src/lib/types"
import {
  Dropbox,
  Excel,
  GoogleDocs,
  GoogleDrive,
  GoogleForms,
  GoogleSheets,
  GoogleSlides,
  Onedrive,
  Pdf,
  Word,
} from "./icon"

/** Firma comune di tutte le icone di icon.tsx usate qui. */
export type FileIconComponent = React.ComponentType<{ size?: number }>

/**
 * @review - 2026-08-04
 * Traduce il provider come arriva dal server - una STRINGA, il valore dell'enum
 * Prisma FileProvider (la UI non importa il client Prisma) - nell'enum locale
 * che sceglie l'icona. Sta qui, accanto allo switch enum -> componente, perché
 * i due casi vanno tenuti allineati.
 *
 * Il default è `pdf` (icona documento): ci ricadono i file generati da Wezy,
 * che un provider esterno non ce l'hanno, e gli allegati delle mail.
 *
 * @param provider `string | undefined | null` - valore stringa del provider come arriva dal server
 * @returns `FileProviderEnum`
 */
export function providerIcon(provider: string | undefined | null): FileProviderEnum {
  switch (provider) {
    case "googleDrive":
      return FileProviderEnum.googleDrive
    case "googleDocs":
      return FileProviderEnum.googleDocs
    case "googleSheets":
      return FileProviderEnum.googleSheets
    case "googleSlides":
      return FileProviderEnum.googleSlides
    case "googleForms":
      return FileProviderEnum.googleForms
    case "onedrive":
      return FileProviderEnum.oneDrive
    case "dropbox":
      return FileProviderEnum.dropbox
    default:
      return FileProviderEnum.pdf
  }
}

/**
 * Icona del SERVIZIO su cui vive il file.
 *
 * @review - 2026-07-09
 * @todo icona PDF dedicata: non esiste ancora in icon.tsx, quindi come
 * placeholder si usa quella di Word (la più simile a un documento). Quando
 * l'icona PDF sarà pronta basta sostituirla nel ramo `pdf`.
 */
function iconForProvider(provider: FileProviderEnum | undefined): FileIconComponent {
  switch (provider) {
    case FileProviderEnum.googleDrive:
      return GoogleDrive
    case FileProviderEnum.googleDocs:
      return GoogleDocs
    case FileProviderEnum.googleSheets:
      return GoogleSheets
    case FileProviderEnum.googleSlides:
      return GoogleSlides
    case FileProviderEnum.googleForms:
      return GoogleForms
    case FileProviderEnum.dropbox:
      return Dropbox
    case FileProviderEnum.oneDrive:
      return Onedrive
    /**
     * @review - 2026-08-04
     * Il ramo `pdf` non è più solo "il PDF di un preventivo": è quello di
     * OGNI file senza provider esterno, cioè tutto il bucket `wezy`.
     */
    case FileProviderEnum.pdf:
      return Pdf
    default:
      return Onedrive
  }
}

/**
 * @review - 2026-08-04
 * Icona scelta dal TIPO del file, per i file che un provider esterno non ce
 * l'hanno - cioè tutto quello che vive nel bucket `wezy`.
 *
 * Il set di icone però copre solo due tipi: Word ed Excel. Per pdf, immagini,
 * testo, markdown e slide NON esiste un'icona, e mettere quella di Google
 * Slides su un .pptx locale sarebbe sbagliato quanto disegnare Word su un
 * .xlsx: quelle brand indicano DOVE sta il file, non che cosa è. Finché non
 * vengono disegnate, quei tipi restano sul segnaposto del provider.
 *
 * @todo icone mancanti in icon.tsx: PDF, immagine, testo/markdown, slide,
 * più una generica "file" per il ramo sconosciuto.
 */
function iconForKind(kind: FileKind | undefined): FileIconComponent | undefined {
  switch (kind) {
    case "docx":
      return Word
    case "sheet":
      return Excel
    default:
      return undefined
  }
}

/**
 * @review - 2026-08-10
 * Punto unico da cui si ricava l'icona di un file: tipo (mimeType dichiarato,
 * poi estensione del titolo) con il provider come fallback. `provider` arriva
 * come stringa del wire, esattamente com'è su `PreviewFile`.
 *
 * @param file `{ provider?: string | null; title?: string; mimeType?: string | null }`
 * @returns `FileIconComponent`
 */
export function fileIcon(file: {
  provider?: string | null
  title?: string
  mimeType?: string | null
}): FileIconComponent {
  return iconForKind(fileKindOf(file)) ?? iconForProvider(providerIcon(file.provider))
}

/**
 * Variante per i chiamanti che hanno già l'enum in mano (le righe di elenco,
 * dove il provider è una prop tipizzata e non la stringa del server).
 *
 * @param provider `FileProviderEnum`
 * @param meta `{ title?: string; mimeType?: string | null }`
 * @returns `FileIconComponent`
 */
export function fileIconByProvider(
  provider: FileProviderEnum,
  meta: { title?: string; mimeType?: string | null },
): FileIconComponent {
  return iconForKind(fileKindOf(meta)) ?? iconForProvider(provider)
}
