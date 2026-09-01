import * as Icons from "@virgositesdev/icons/icon"

import { type IconCategory } from "@virgositesdev/icons/catalog"

import { Variant, Variants } from "@/components/docs/preview"
import { getRegistry } from "@/lib/registry"

type IconComponent = React.ComponentType<{
  size?: number
  className?: string
  color?: string
}>

/**
 * Tutte le icone di un gruppo, in una griglia sola.
 *
 * Prima ogni icona aveva la propria pagina, generata dal registry: erano
 * decine di pagine identiche tranne il nome, e ognuna ripeteva la stessa
 * spiegazione su misure e colore. Chi cerca un'icona però non sa ancora come
 * si chiama — la cerca guardandola — quindi la forma utile è il contrario:
 * un catalogo per gruppo, dove si scorre con gli occhi e si legge il nome
 * sotto quella giusta. La documentazione (dimensione, colore, import) sta
 * scritta una volta in cima alla pagina, non ripetuta per icona.
 *
 * L'etichetta di ogni cella è il nome del componente, cioè esattamente ciò che
 * si scrive nell'import: è l'unica cosa che serve portarsi via dalla pagina.
 */
export async function IconGrid({ category }: { category: IconCategory }) {
  const { icons } = await getRegistry()
  const entries = icons.filter((icon) => icon.category === category)

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        Nessuna icona in questo gruppo.
      </div>
    )
  }

  return (
    <Variants columns={4}>
      {entries.map((entry) => {
        const Icon = (Icons as Record<string, unknown>)[entry.name] as
          | IconComponent
          | undefined

        return (
          <Variant key={entry.name} label={entry.name}>
            {typeof Icon === "function" ? (
              <Icon size={24} />
            ) : (
              // L'icona è nel registry (il sorgente la esporta) ma non arriva
              // dal modulo `icon`: si dice qui invece di rompere la pagina.
              <span className="text-[11px] text-muted-foreground">
                non esportata
              </span>
            )}
          </Variant>
        )
      })}
    </Variants>
  )
}
