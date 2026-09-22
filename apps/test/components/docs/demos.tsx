"use client"

import * as React from "react"
import { Apple, ChevronRight, Google, Microsoft } from "@virgositesdev/icons/icon"
import { Accordion } from "@virgositesdev/ui/components/accordion"
import { Button } from "@virgositesdev/ui/components/button"
import {
  DnDOverlay,
  DnDOverlayProvider,
  Draggable,
  Droppable,
} from "@virgositesdev/ui/components/dnd"
import { EditableText } from "@virgositesdev/ui/components/editable-text"
import { fileIcon } from "@virgositesdev/ui/components/file-icon"
import { Motion, Swap } from "@virgositesdev/ui/components/motion"
import { Notification } from "@virgositesdev/ui/components/notification"
import { NotificationProvider } from "@virgositesdev/ui/components/notification-provider"
import { SocialAccess } from "@virgositesdev/ui/components/social-access"
import { notify } from "@virgositesdev/ui/lib/notifications"

/**
 * Le anteprime che hanno bisogno di stato o di gestori.
 *
 * Le pagine .mdx sono Server Component: non possono passare una funzione a un
 * componente client, quindi ogni esempio con un `onClick`, un `onChange` o uno
 * stato interno vive qui. Il vantaggio non è solo tecnico — così le anteprime
 * sono vive: si clicca, si scrive, e si vede il componente reagire davvero.
 *
 * Lo snippet mostrato nel tab "Code" resta quello scritto nell'.mdx, che è la
 * forma d'uso reale; queste sono le impalcature per farlo funzionare in pagina.
 */

/** SocialAccess: serve solo un gestore, il click non deve fare nulla di vero. */
export function SocialAccessDemo({
  provider = "Google",
}: {
  provider?: "Google" | "Microsoft" | "Apple"
}) {
  const icon = { Google: <Google />, Microsoft: <Microsoft />, Apple: <Apple /> }[
    provider
  ]

  return (
    <SocialAccess
      icon={icon}
      onClick={() => undefined}
      providerName={provider}
      className="dark:!text-black"
    />
  )
}

/** EditableText è controllato: senza stato il testo digitato non resterebbe. */
export function EditableTextDemo({
  as = "p",
  initial = "Fai click per modificare",
  multiline = false,
  placeholder,
}: {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span"
  initial?: string
  multiline?: boolean
  placeholder?: string
}) {
  const [value, setValue] = React.useState(initial)

  return (
    <EditableText
      as={as}
      className="w-full dark:!text-white"
      placeholderClassName="dark:**:!text-white"
      multiline={multiline}
      onChange={setValue}
      placeholder={placeholder}
      value={value}
    />
  )
}

/**
 * Una notifica singola, rimontata a ogni click: `duration` avvia il conto alla
 * rovescia al mount, quindi per rivederla serve un elemento nuovo — la `key`.
 */
export function NotificationDemo({ duration, icon, action, title }: { duration?: number, icon?: React.ReactNode, action?: React.ReactNode, title: string }) {
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex flex-col items-center gap-4">
      <Notification
        key={run}
        icon={icon}
        action={action ? action : (dismiss) => (
          <Button onClick={dismiss} variant="primary">
            Chiudi
          </Button>
        )}
        duration={duration}
        title={title}
      />
      <Button onClick={() => setRun((n) => n + 1)} variant="ghost">
        Rimostra
      </Button>
    </div>
  )
}

/**
 * Il provider è il caso d'uso vero: `notify()` da qualsiasi punto dell'app, e
 * lo slot le impila da sé. Qui è confinato al riquadro con `absolute` invece
 * che fisso allo schermo, per non coprire la pagina di documentazione.
 */
export function NotificationProviderDemo() {
  return (
    <div className="relative h-56 w-full overflow-hidden rounded-[12px] border">
      <NotificationProvider className="absolute right-3 bottom-3 w-64" />
      <div className="flex h-full items-center justify-center">
        <Button
          onClick={() =>
            notify({
              title: "Documento caricato",
              duration: 3000,
            })
          }
          variant="primary"
        >
          Notifica
        </Button>
      </div>
    </div>
  )
}

/**
 * L'Accordion vuole un componente icona (non un elemento), che è comunque un
 * riferimento non serializzabile: come tutto il resto qui, vive nel client.
 */
export function AccordionDemo({
  forceOpen = false,
}: {
  forceOpen?: boolean
}) {
  return (
    <Accordion Icon={ChevronRight} forceOpen={forceOpen} name="Documenti" className="dark:!text-[#fff] dark:**:!text-[#fff]">
      <p className="text-sm">Relazione tecnica.pdf</p>
      <p className="text-sm">Computo metrico.xlsx</p>
      <p className="text-sm">Planimetria.dwg</p>
    </Accordion>
  )
}

/**
 * Il drag & drop: serve `onDrop` (una funzione) e uno stato che mostri il
 * risultato, altrimenti l'anteprima sarebbe un trascinamento senza effetto.
 */
export function DnDDemo() {
  const [dropped, setDropped] = React.useState<string | null>(null)

  return (
    <DnDOverlayProvider>
      <div className="flex flex-row items-center gap-6 dark:**:!text-white">
        <Draggable id="documento" type="demo">
          <div className="cursor-grab rounded-[12px] border bg-background px-4 py-3 text-sm">
            Trascinami
          </div>
        </Draggable>

        <Droppable
          accept="demo"
          className="flex h-24 w-40 items-center justify-center rounded-[12px] border border-dashed text-sm text-muted-foreground"
          id="cartella"
          onDrop={(id) => setDropped(id)}
          possibleTargetClassName="border-virgo"
          targetClassName="border-virgo bg-virgo/5"
        >
          {dropped ? `Ricevuto: ${dropped}` : "Rilascia qui"}
        </Droppable>
      </div>
      <DnDOverlay />
    </DnDOverlayProvider>
  )
}

/**
 * Il demo di FileIcon ragiona al rovescio delle pagine: parte dal file (tipo
 * e/o provider) e mostra l'icona che la regola — il tipo vince sul provider —
 * sceglierebbe.
 */
export function FileIconDemo({
  file,
  label,
}: {
  file: { provider?: string; title?: string; mimeType?: string }
  label: string
}) {
  const Icon = fileIcon(file)

  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <Icon size={20} />
      <span className="text-muted-foreground">{label}</span>
    </span>
  )
}
export function MotionDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="flex w-full flex-col items-stretch gap-3 dark:**:!text-white">
      <Button onClick={() => setOpen((v) => !v)} variant="primary">
        {open ? "Chiudi" : "Apri"}
      </Button>
      <Motion space="y" open={open} entry="slide-down" gap={12}>
        <div className="rounded-[12px] border bg-background p-4">
          <p className="text-sm font-semibold">Lo spazio si apre da chiuso</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Questo contenuto resta montato: è `Motion` a scoprirlo e a
            nasconderlo, quindi anche l'uscita si anima.
          </p>
        </div>
      </Motion>
    </div>
  )
}

/** Swap non ha stato: la `key` che fa scorrere la cambia il bottone. */
export function SwapDemo() {
  const [turn, setTurn] = React.useState(0)
  const forward = turn % 2 === 0

  return (
    <div className="flex w-full flex-col items-stretch gap-3 dark:**:!text-white">
      <Button onClick={() => setTurn((n) => n + 1)} variant="primary">
        Scorri
      </Button>
      <Swap swapKey={turn} direction={forward ? "forward" : "back"} className="rounded-[12px] border">
        <div className="flex h-24 items-center justify-center px-4 text-lg font-semibold">
          Giro n. {turn + 1} — {forward ? "in avanti" : "all'indietro"}
        </div>
      </Swap>
    </div>
  )
}
