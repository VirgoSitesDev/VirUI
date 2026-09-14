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
 * La scelta dell'icona (provider → enum, enum → componente, tipo → componente)
 * è passata in components/file-icon.tsx: la stessa logica serve ora anche
 * all'intestazione della preview, che l'icona la aveva hardcodata. Qui resta la
 * sola riga di elenco. `providerIcon` continua a essere importato da questo
 * modulo dai chiamanti storici tramite il re-export qui sotto.
 */

import { fileIconByProvider, providerIcon } from "@virgositesdev/icons/file-icon";
import type { FileProviderEnum } from "../lib/types";

export { providerIcon } from "./file-icon";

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
     * importato restava indistinguibile da un .docx importato. È il motivo per
     * cui in sidebar erano tutte icone di Google Drive.
     */
    const Icon = fileIconByProvider(provider, { title, mimeType });

    return(
        <div className={`cursor-grab flex flex-row w-full h-fit items-center justify-start gap-[8px] pl-[12px] pr-[16px] py-[10px] rounded-[12px] bg-virgo-gray-140 inset-ring-1 inset-ring-virgo-gray/[8%]`}>
          <span className="shrink-0"><Icon /></span>
          <div className="flex flex-row flex-1 h-fit items-center justify-start gap-[3px] p-0 overflow-hidden">
            <p className="text-nowrap h-fit font-ibm-plex-sans font-regular text-[16px]/[16px] text-ellipsis overflow-hidden">{title}</p>
          </div>
        </div>
    )
}
