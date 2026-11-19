"use client"

import * as React from "react"
import { Apple, ChevronRight, Google, Microsoft } from "@virgositesdev/icons/icon"
import { Accordion } from "@virgositesdev/ui/components/accordion"
import { Button } from "@virgositesdev/ui/components/button"
import { Carousel, useCarousel } from "@virgositesdev/ui/components/carousel"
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
import { Slider } from "@virgositesdev/ui/components/slider"
import { SocialAccess } from "@virgositesdev/ui/components/social-access"
import { notify } from "@virgositesdev/ui/lib/notifications"
import { DynamicPrompt } from "@virgositesdev/ui/components/dynamic-prompt"
import { Calendar } from "@virgositesdev/ui/components/calendar"

/**
 * Le anteprime che hanno bisogno di stato o di gestori.
 *
 * Le pagine .mdx sono Server Component: non possono passare una funzione a un
 * componente client, quindi ogni esempio con un `onClick`, un `onChange` o uno
 * stato interno vive qui. Il vantaggio non è solo tecnico - così le anteprime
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
  const icon = { Google: <Google />, Microsoft: <Microsoft />, Apple: <Apple /> }[provider]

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
 * rovescia al mount, quindi per rivederla serve un elemento nuovo - la `key`.
 */
export function NotificationDemo({
  duration,
  icon,
  action,
  title,
}: {
  duration?: number
  icon?: React.ReactNode
  action?: React.ReactNode
  title: string
}) {
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex flex-col items-center gap-4">
      <Notification
        key={run}
        icon={icon}
        action={
          action
            ? action
            : (dismiss) => (
                <Button onClick={dismiss} variant="primary">
                  Chiudi
                </Button>
              )
        }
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
export function AccordionDemo({ forceOpen = false }: { forceOpen?: boolean }) {
  return (
    <Accordion
      Icon={ChevronRight}
      forceOpen={forceOpen}
      name="Documenti"
      className="dark:!text-[#fff] dark:**:!text-[#fff]"
    >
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
 * e/o provider) e mostra l'icona che la regola - il tipo vince sul provider -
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
            Questo contenuto resta montato: è `Motion` a scoprirlo e a nasconderlo, quindi anche
            l'uscita si anima.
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
      <Swap
        swapKey={turn}
        direction={forward ? "forward" : "back"}
        className="rounded-[12px] border"
      >
        <div className="flex h-24 items-center justify-center px-4 text-lg font-semibold">
          Giro n. {turn + 1} - {forward ? "in avanti" : "all'indietro"}
        </div>
      </Swap>
    </div>
  )
}

/**
 * Range è controllato (value/setValue): il drag sposta la notch in modo
 * continuo (float), lo slider è chiuso di base e si apre mentre si trascina
 * (l'override open è giusto un forzatore per ispezionare l'evidenza).
 */
export function RangeDemo({ initial = 40 }: { initial?: number }) {
  const [value, setValue] = React.useState(initial)
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Slider open={open} value={value} setValue={setValue} />
      <span className="font-mono text-sm text-muted-foreground">
        {Number.isInteger(value) ? value : value.toFixed(2)}
      </span>
      <Button onClick={() => setOpen((v) => !v)} variant="primary">
        {open ? "Nascondi evidenza" : "Mostra evidenza"}
      </Button>
    </div>
  )
}

/**
 * DynamicPrompt senza domande: messaggio libero. `value`/`onChange` sono
 * controllati, `onSubmit` scatta all'invio - qui mostra solo ciò che è partito.
 */
export function DynamicPromptFreeDemo() {
  const [value, setValue] = React.useState("")
  const [sent, setSent] = React.useState<string | null>(null)

  return (
    <div className="flex w-full flex-col gap-3">
      <DynamicPrompt
        value={value}
        onChange={setValue}
        onSubmit={() => {
          if (value.trim()) setSent(value.trim())
          setValue("")
        }}
      />
      {sent ? <p className="text-sm text-muted-foreground">Inviato: {sent}</p> : null}
    </div>
  )
}

/**
 * DynamicPrompt con una domanda statica e risposte suggerite: il click su un
 * suggerimento o l'invio del testo rispondono, `onSelectAnswer` riceve il
 * blocco `domanda: risposta`.
 */
export function DynamicPromptSingleDemo() {
  const [value, setValue] = React.useState("")
  const [result, setResult] = React.useState<string | null>(null)

  return (
    <div className="flex w-full flex-col gap-3">
      <DynamicPrompt
        fallbackQuestion="Come vuoi ricevere il riepilogo?"
        fallbackSuggestions={{ textAnswers: ["Via email", "Via chat"] }}
        value={value}
        onChange={setValue}
        onSelectAnswer={setResult}
      />
      {result ? <p className="text-sm text-muted-foreground">Risposta: {result}</p> : null}
    </div>
  )
}

const STREAM_PRESET: Array<{
  question: string
  placeholder?: string
  suggestedAnswers?: { textAnswers: string[] }
}> = [
  {
    question: "Come ti chiami?",
    placeholder: "Nome e cognome",
    suggestedAnswers: { textAnswers: ["Mario Rossi", "Luigi Bianchi"] },
  },
  { question: "Qual è la tua email di lavoro?", placeholder: "nome@azienda.it" },
  {
    question: "Di cosa hai bisogno?",
    suggestedAnswers: { textAnswers: ["Un preventivo", "Supporto", "Altro"] },
  },
]

/**
 * DynamicPrompt in streaming: simula l'LLM che formula una domanda alla volta.
 * "Prossima domanda" accoda (il componente non perde le risposte già date),
 * "Chiudi il gruppo" dichiara la fine - solo allora parte l'invio in blocco.
 */
export function DynamicPromptStreamingDemo() {
  const [count, setCount] = React.useState(1)
  const [closed, setClosed] = React.useState(false)
  const [value, setValue] = React.useState("")
  const [result, setResult] = React.useState<string | null>(null)

  const group = React.useMemo(
    () => ({
      questions: STREAM_PRESET.slice(0, count).map((entry) => ({ ...entry })),
      complete: closed,
    }),
    [count, closed],
  )

  const reset = () => {
    setCount(1)
    setClosed(false)
    setValue("")
    setResult(null)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <DynamicPrompt
        questionGroup={group}
        value={value}
        onChange={setValue}
        onSelectAnswer={setResult}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => setCount((n) => Math.min(n + 1, STREAM_PRESET.length))}
          variant="secondary"
          disabled={count >= STREAM_PRESET.length}
        >
          Prossima domanda ({count}/{STREAM_PRESET.length})
        </Button>
        <Button onClick={() => setClosed(true)} variant="primary" disabled={closed}>
          Chiudi il gruppo
        </Button>
        <Button onClick={reset} variant="ghost">
          Reset
        </Button>
      </div>
      {result ? (
        <p className="text-sm whitespace-pre-line text-muted-foreground">
          Inviato in blocco: {result}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Anteprima base del Carousel, senza stato: il click sulle vicine fa avanzare
 * da solo, quindi per mostrarlo non serve nessun gestore - solo le slide.
 */
export function CarouselDemo({
  noOverlay = false,
  customContent = false,
}: {
  noOverlay?: boolean
  customContent?: boolean
}) {
  const slides = [
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTf8mJdhd0Zj0py9PeloWG1xblSqr9wKZOQEXZeuBfbbTQNd2REXRqmBi0&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
      tags: ["dio stracan", "dipré"],
      href: "https://google.com",
    },
    {
      image:
        "https://img.redbull.com/images/c_limit,w_1500,h_1000/f_auto,q_auto/redbullcom/2023/10/26/hatws0pulmah0avzeqba/bello-figo-red-bull-posse",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5kLRIRd94ZlUnrggAMYffdYwx-r9u1oXZ7MmXkk3z5gcvIK_yvozpnJo&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRII_CjKkcVKa1KGqQ610pA73NGGqzSXm2VE2_f7jYbbWoyTTAU_XgYTw&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOgw3EtE5uTMvCfaUdgVsXlDjtFVfso_bFjL7kLs0xjtBvSy8X2tLyNCgy&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
  ]

  const [mountedSlides, carouselControls] = useCarousel({ slides: slides, mountedCount: 7 })

  return (
    <Carousel
      mountedSlides={mountedSlides}
      carouselControls={carouselControls}
      noOverlay={noOverlay}
    />
  )
}

/**
 * Carousel controllato: `index`/`setIndex` tengono lo stato fuori, i bottoni
 * sotto lo muovono con il modulo (il giro e' infinito, come il click interno).
 */
export function ControlledCarouselDemo({
  noOverlay = false,
  customContent = false,
}: {
  noOverlay?: boolean
  customContent?: boolean
}) {
  const slides = [
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTf8mJdhd0Zj0py9PeloWG1xblSqr9wKZOQEXZeuBfbbTQNd2REXRqmBi0&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
      tags: ["dio stracan", "dipré"],
      href: "https://google.com",
    },
    {
      image:
        "https://img.redbull.com/images/c_limit,w_1500,h_1000/f_auto,q_auto/redbullcom/2023/10/26/hatws0pulmah0avzeqba/bello-figo-red-bull-posse",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5kLRIRd94ZlUnrggAMYffdYwx-r9u1oXZ7MmXkk3z5gcvIK_yvozpnJo&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRII_CjKkcVKa1KGqQ610pA73NGGqzSXm2VE2_f7jYbbWoyTTAU_XgYTw&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
    {
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOgw3EtE5uTMvCfaUdgVsXlDjtFVfso_bFjL7kLs0xjtBvSy8X2tLyNCgy&s=10",
      title: "Bello Figo Gu",
      description: "Swag Descrizione",
    },
  ]

  const [mountedSlides, carouselControls] = useCarousel({ slides: slides, mountedCount: 7 })

  return (
    <>
      <Carousel
        noOverlay={noOverlay}
        mountedSlides={mountedSlides}
        carouselControls={carouselControls}
      />
      <div className="flex flex-row gap-4 items-center justify-center">
        <Button onClick={carouselControls.previous}>Precedente</Button>
        <Button onClick={() => carouselControls.set(4)}>Set 4</Button>
        <Button onClick={carouselControls.next}>Successiva</Button>
      </div>
    </>
  )
}

export function CalendarDemo({ props }: { props?: "range" | "suggestions" | "back" }) {
  const today = new Date()
  switch (props) {
    case "range":
      return (
        <div className="w-[385px] h-full">
          <Calendar
            isRange
            selectedDate={[
              new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2),
              new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
            ]}
          />
        </div>
      )
    case "suggestions":
      return (
        <div className="w-[385px] h-full">
          <Calendar
            ignoreWarnings
            suggestedDates={[
              { label: "Oggi", date: today },
              {
                label: "Domani",
                date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
              },
            ]}
          />
        </div>
      )
    case "back":
      return (
        <div className="w-[385px] h-full">
          <Calendar
            selectedDate={new Date(today.getFullYear() + 1, today.getMonth(), today.getDate())}
          />
        </div>
      )
    default:
      return (
        <div className="w-[385px]">
          <Calendar />
        </div>
      )
  }
}
