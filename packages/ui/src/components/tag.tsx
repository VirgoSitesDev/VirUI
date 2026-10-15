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
 * @review - 2026-09-22
 * Portata da Wezy (allineamento Figma): etichetta in linea, per estensioni di
 * file e stati. Entra come figlia diretta di una riga: `!h-full` la stira sulla
 * misura del contenitore e `w-fit` la chiude sul contenuto, così è l'elemento
 * più basso della riga a determinare l'altezza comune.
 */
type TagVariant = "generic" | "destructive"

export interface TagProps {
  type?: TagVariant
  children: React.ReactNode
  contentClassName?: string
}

/**
 * Small inline label for file extensions and states
 * @param type `"generic" | "destructive"`? - background pairing, default `"generic"`
 * @param children React.ReactNode
 * @param contentClassName string? - extra classes for the inner span
 * @returns `React.ReactNode`
 */
export function Tag({ type = "generic", children, contentClassName = "" }: TagProps) {
  const variant = {
    generic: { bg: "bg-virgo-gray-200", txt: "text-virgo-gray" },
    destructive: { bg: "bg-destructive", txt: "text-virgo-gray" },
  }

  let chosenVariant
  switch (type) {
    case "destructive":
      chosenVariant = variant.destructive
      break
    default:
      chosenVariant = variant.generic
      break
  }

  return (
    <div
      className={`flex flex-col w-fit !h-full items-center justify-center gap-[8px] px-[8px] rounded-[6px] inset-ring-1 inset-ring-virgo-gray/[10%] ${chosenVariant.bg}`}
    >
      <span
        className={`font-ibm-plex-sans font-medium text-[12px] ${chosenVariant.txt} ${contentClassName}`}
      >
        {children}
      </span>
    </div>
  )
}
