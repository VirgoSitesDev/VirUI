"use client"

import { useState } from "react"
import { Calendar } from "@virgositesdev/ui/components/calendar"

/**
 * Playground: anteprime vive dei componenti, da aprire prima di scrivere la
 * documentazione. Nessun .mdx, solo JSX - `/playground`.
 */
function makeSlides(count: number, seed: string) {
  return Array.from({ length: count }, (_, i) => ({
    image: `https://picsum.photos/seed/${seed}-${i}/1200/800`,
    title: `Slide ${i + 1}`,
    description: `Descrizione della slide ${i + 1}.`,
    href: "#",
  }))
}

function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
        {hint !== undefined && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

export default function PlaygroundPage() {
  const [index, setIndex] = useState(0)

  {
    /* ================== EDIT FROM HERE ================== */
  }

  const [value, setValue] = useState<Date | [Date, Date] | undefined>(undefined)
  {
    /* ============== DO NOT EDIT FROM HERE =============== */
  }

  return (
    <div className="flex flex-col gap-10 p-8">
      <div>
        <h1 className="text-2xl font-bold">Playground</h1>
        <p className="text-muted-foreground">
          Anteprime vive, senza documentazione. Passa il puntatore per vedere tacca e bordo
          animarsi.
        </p>
      </div>

      {/* ==================================================== */}
      {/* ================== EDIT FROM HERE ================== */}
      {/* ==================================================== */}

      <Section title="Internal state">
        <div className="w-[385px]">
          <Calendar isRange selectedDate={new Date()} />
        </div>
      </Section>

      <Section title="Controlled">
        <div className="w-[385px]">
          <Calendar isRange selectedDate={value} onSelectedChange={setValue} />
        </div>
        <span>Selected date is {value?.toLocaleString()}</span>
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
