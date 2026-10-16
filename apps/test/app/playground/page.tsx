"use client"

import { useState } from "react"
import { Person, Team } from "@virgositesdev/ui/components/people"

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

  const roles = [
    {
      name: "Sindaco di Fermo e Messiah",
      members: [
        {
          name: "Andrea Dipré",
          contact: "sindaco@comunedifermo.gov.it",
          image:
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPazu2WQqBSA5IF_-deHLXK6foKA2hNIgHh7C4vJvu9Q&s=10",
        },
      ],
    },
    {
      name: "Sudditi",
      members: [
        {
          name: "Tu",
          contact: "coglione1.sudditi@comunedifermo.gov.it",
          image: "https://media1.tenor.com/m/Q1VRv6clTvoAAAAd/you-yes-you.gif",
        },
      ],
    },
  ]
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

      <Section title="Person">
        <Person ignoreWarnings />
      </Section>

      <Section title="Team">
        <Team ignoreWarnings />
        <Team compressed ignoreWarnings />
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
