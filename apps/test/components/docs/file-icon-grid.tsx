import * as React from "react"

import { fileIcon } from "@virgositesdev/icons/file-icon"

import { Variant, Variants } from "@/components/docs/preview"

/**
 * Il catalogo di `fileIcon`: un file d'esempio per ogni ramo della scelta, con
 * sotto l'icona che ne esce davvero.
 *
 * E' lo stesso motivo per cui le icone si documentano in griglia (vedi
 * icon-grid.tsx): la regola "vince il tipo, il provider è il fallback" si
 * capisce in una riga, ma quale icona tocchi a un `.pptx` di Drive non si
 * deduce leggendola - si guarda. E siccome l'icona la calcola qui la funzione
 * vera, la pagina non può raccontare una cosa diversa dal codice.
 */
type Sample = {
  /** Etichetta della cella: com'è fatto il file, non come si chiama l'icona. */
  label: string
  file: { provider?: string | null; title?: string; mimeType?: string | null }
}

/**
 * I casi sono scelti per coprire i RAMI, non i formati: tipo riconosciuto
 * (docx, sheet), tipo senza icona propria che ricade sul provider, e i
 * provider da soli - compreso il ramo senza provider, che è tutto il bucket
 * interno.
 */
const SAMPLES: Sample[] = [
  { label: "relazione.docx", file: { title: "relazione.docx" } },
  { label: "costi.xlsx", file: { title: "costi.xlsx" } },
  {
    label: "preventivo.pdf",
    file: { title: "preventivo.pdf", mimeType: "application/pdf" },
  },
  { label: "foto.png", file: { title: "foto.png", mimeType: "image/png" } },
  {
    label: "slide.pptx su Drive",
    file: { title: "slide.pptx", provider: "googleDrive" },
  },
  { label: "Documento Google", file: { provider: "googleDocs" } },
  { label: "Foglio Google", file: { provider: "googleSheets" } },
  { label: "Presentazione Google", file: { provider: "googleSlides" } },
  { label: "Modulo Google", file: { provider: "googleForms" } },
  { label: "file su Drive", file: { provider: "googleDrive" } },
  { label: "file su OneDrive", file: { provider: "onedrive" } },
  { label: "file su Dropbox", file: { provider: "dropbox" } },
  { label: "senza provider", file: { title: "nota" } },
]

export function FileIconGrid() {
  return (
    <Variants columns={4}>
      {SAMPLES.map((sample) => {
        const Icon = fileIcon(sample.file)
        return (
          <Variant key={sample.label} label={sample.label}>
            <Icon size={24} />
          </Variant>
        )
      })}
    </Variants>
  )
}
