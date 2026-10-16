"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/**
 * Pulsante di copia di un testo arbitrario (es. il CUID di una regola).
 * Mostra un'icona di conferma per due secondi dopo la copia.
 */
export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [isCopied, setIsCopied] = useState(false)
  const accessibleLabel = label ?? `Copia ${text}`

  const copyToClipboard = () => {
    if (typeof window === "undefined" || !navigator.clipboard?.writeText) {
      return
    }
    navigator.clipboard.writeText(text).then(() => {
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    })
  }

  const Icon = isCopied ? CheckIcon : CopyIcon

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      onClick={copyToClipboard}
      aria-label={accessibleLabel}
      title={accessibleLabel}
    >
      <Icon className="text-muted-foreground" />
    </Button>
  )
}
