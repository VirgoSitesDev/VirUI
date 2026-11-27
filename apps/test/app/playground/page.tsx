"use client"

import { Dispatch, SetStateAction, useState } from "react"
import { Slider } from "@virgositesdev/ui/components/slider"
import { Cta } from "@virgositesdev/ui/components/cta"
import { Accordion } from "@virgositesdev/ui/components/accordion"
import { Notched, NotchedMask } from "@virgositesdev/ui/components/notched"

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
  {
    /* ================== EDIT FROM HERE ================== */
  }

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

      <Section title="Desktop">
        <Cta onClick={() => window.open("https://pornhub.com")} />
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
