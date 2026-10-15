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
 * La scelta dell'icona (provider -> enum, enum -> componente, tipo -> componente)
 * è passata in components/file-icon.tsx: la stessa logica serve ora anche
 * all'intestazione della preview, che l'icona la aveva hardcodata. Qui resta la
 * sola riga di elenco. `providerIcon` continua a essere importato da questo
 * modulo dai chiamanti storici tramite il re-export qui sotto.
 */

import { fileIconByProvider } from "@virgositesdev/icons/file-icon"
import type { FileProviderEnum } from "../lib/types"
import { Tag } from "./tag"

export { providerIcon } from "./file-icon"

export interface SidebarItemProps {
  provider: FileProviderEnum
  title: string
  /** Content-Type registrato a DB: con il titolo determina l'icona dei file locali. */
  mimeType?: string
}
export function SidebarItem({ provider, title, mimeType }: SidebarItemProps) {
  /**
   * @review - 2026-08-04
   * Il TIPO ha la precedenza sul provider, non il contrario.
   *
   * Prima il tipo si guardava solo nel ramo `pdf`, cioè per i file senza
   * provider: ma un file importato da Drive nel bucket CONSERVA
   * `provider: googleDrive` (è la sua origine, e serve a sapere da dove
   * ricaricarlo), quindi vinceva sempre l'icona di Drive e un .xlsx
   * importato restava indistinguibile da un .docx importato. E' il motivo per
   * cui in sidebar erano tutte icone di Google Drive.
   */
  const Icon = fileIconByProvider(provider, { title, mimeType })

  /**
   * @review - 2026-09-21
   * Il titolo in riga diventa nome + estensione: l'estensione finisce nel Tag
   * che la mostra in maiuscolo, e il nome occupa tutto lo spazio rimasto.
   *
   * `split(".")`: il punto divide il nome dall'estensione a ogni occorrenza
   * ("archivio.2024.plan" -> ["archivio", "2024", "plan"]), poi `pop()`
   * rimuove l'ultimo elemento e lo ritorna - è l'estensione - e il resto
   * ("archivio.2024") si riunisce con `join(".")`.
   *
   * Niente `h-full` sul contenuto: `align-self: stretch` agisce SOLO se la
   * dimensione trasversa dell'item è `auto`, e con `h-full` (una percentuale
   * contro il genitore `h-fit`) risolvono a `auto` -> 18px, e l'item non si
   * allunga mai alla riga di 24. Resta quindi il solo `self-stretch`, che
   * distende la riga sulla misura del più alto tra nome e tag.
   */
  const hasDot = title.includes(".")
  const allSplit: string[] = title.split(".")
  const extension = hasDot ? allSplit.pop() : undefined
  const name = extension === undefined ? title : allSplit.join(".")

  return (
    <div
      className={`cursor-grab flex flex-row w-full h-fit items-center justify-start gap-[8px] pl-[12px] pr-[16px] py-[10px] rounded-[12px] bg-virgo-gray-140 inset-ring-1 inset-ring-virgo-gray/[8%] self-stretch`}
    >
      <span className="shrink-0">
        <Icon />
      </span>
      <div className="flex flex-row flex-1 items-center justify-between gap-[3px] p-0 overflow-hidden self-stretch">
        <p className="text-nowrap h-fit font-ibm-plex-sans font-regular text-[16px]/[16px] text-ellipsis overflow-hidden">
          {name}
        </p>
        {extension !== undefined && (
          <Tag type="generic" contentClassName="uppercase">
            {extension}
          </Tag>
        )}
      </div>
    </div>
  )
}
