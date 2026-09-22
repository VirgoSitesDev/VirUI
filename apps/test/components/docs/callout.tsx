import * as React from "react"

import { PreviewBoundary } from "@/components/docs/prose"
import { cn } from "@/lib/utils"
import {
  InfoIcon,
  LightbulbIcon,
  TriangleAlertIcon,
  OctagonAlertIcon,
} from "lucide-react"

/**
 * I riquadri di richiamo della documentazione: una riga di testo che merita di
 * staccarsi dalla prosa. Sono registrati in `mdx-components.tsx`, quindi
 * nell'.mdx si scrivono senza importarli:
 *
 * ```mdx
 * <Warning>La API cambia nella prossima minor.</Warning>
 * ```
 *
 * Sono Server Component: nessuno dei quattro spedisce JS al browser.
 */

type Tone = "note" | "tip" | "warning" | "danger"

/**
 * Un tono per intento, non per colore: chi documenta sceglie "questo è un
 * avvertimento", non "questo è giallo". I colori restano qui, in un punto solo.
 *
 * `border`/`bg`/`text` usano i colori nativi di Tailwind e non i token del
 * tema: i token del design system coprono il caso "destructive" ma non hanno
 * una scala per info/successo, e un callout deve leggersi uguale in chiaro e in
 * scuro. Da qui la variante `dark:` esplicita su ogni tono.
 */
const tones: Record<
  Tone,
  { icon: React.ComponentType<{ className?: string }>; className: string; iconClassName: string }
> = {
  note: {
    icon: InfoIcon,
    className:
      "border-blue-500/30 bg-blue-500/5 text-blue-950 dark:text-blue-100",
    iconClassName: "text-blue-600 dark:text-blue-400",
  },
  tip: {
    icon: LightbulbIcon,
    className:
      "border-emerald-500/30 bg-emerald-500/5 text-emerald-950 dark:text-emerald-100",
    iconClassName: "text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    icon: TriangleAlertIcon,
    className:
      "border-amber-500/30 bg-amber-500/5 text-amber-950 dark:text-amber-100",
    iconClassName: "text-amber-600 dark:text-amber-400",
  },
  danger: {
    icon: OctagonAlertIcon,
    className:
      "border-red-500/30 bg-red-500/5 text-red-950 dark:text-red-100",
    iconClassName: "text-red-600 dark:text-red-400",
  },
}

export function Callout({
  tone = "note",
  title,
  children,
  className,
}: {
  tone?: Tone
  /** Intestazione facoltativa sopra al testo. */
  title?: string
  children: React.ReactNode
  className?: string
}) {
  const { icon: Icon, className: toneClassName, iconClassName } = tones[tone]

  return (
    <div
      className={cn(
        "not-prose my-6 flex gap-3 rounded-xl border p-4 text-sm leading-relaxed",
        toneClassName,
        className
      )}
    >
      <Icon className={cn("mt-[4px] size-4 shrink-0", iconClassName)} />
      <div className="min-w-0 flex-1">
        {title ? <p className="mb-1 font-semibold">{title}</p> : null}
        {/*
          Stesso motivo del `PreviewBoundary` in un'anteprima: MDX avvolge in un
          `<p>` il testo scritto su una riga a sé, e il paragrafo stilato della
          mappa porta con sé `text-muted-foreground` — che qui cancellerebbe il
          colore del tono. Dentro il boundary il `<p>` sparisce e il testo eredita.
        */}
        <PreviewBoundary>{children}</PreviewBoundary>
      </div>
    </div>
  )
}

/** Le quattro scorciatoie che le pagine .mdx usano davvero. */
export const Note = (props: Omit<React.ComponentProps<typeof Callout>, "tone">) => (
  <Callout tone="note" {...props} />
)

export const Tip = (props: Omit<React.ComponentProps<typeof Callout>, "tone">) => (
  <Callout tone="tip" {...props} />
)

export const Warning = (props: Omit<React.ComponentProps<typeof Callout>, "tone">) => (
  <Callout tone="warning" {...props} />
)

export const Danger = (props: Omit<React.ComponentProps<typeof Callout>, "tone">) => (
  <Callout tone="danger" {...props} />
)
