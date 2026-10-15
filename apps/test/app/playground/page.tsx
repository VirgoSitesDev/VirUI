"use client"

import { useState } from "react"
import { Carousel } from "@virgositesdev/ui/components/carousel"
import { NotchedButton } from "@virgositesdev/ui/components/notched-button"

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

  return (
    <div className="flex flex-col gap-10 p-8">
      <div>
        <h1 className="text-2xl font-bold">Playground</h1>
        <p className="text-muted-foreground">
          Anteprime vive, senza documentazione. Passa il puntatore per vedere tacca e bordo
          animarsi.
        </p>
      </div>

      <Section
        title="Carousel - 2 slide"
        hint="3/5 + 2/5: la prima resta sempre 3/5, niente duplicati."
      >
        <Carousel slides={makeSlides(2, "due")} />
      </Section>

      <Section title="Carousel - 3 slide" hint="3/5 + 1/5 + 1/5: solo le tre slide distinte.">
        <Carousel slides={makeSlides(3, "tre")} />
      </Section>

      <Section title="Carousel - 4 slide" hint="Prima 3/5, seconda 1/5, terza e quarta 1/10.">
        <Carousel slides={makeSlides(4, "quattro")} />
      </Section>

      <Section
        title="Carousel - 6 slide con autoscroll"
        hint="Si vedono solo corrente + 3 successive; alla fine riparte da capo (pacman)."
      >
        <Carousel slides={makeSlides(6, "sei")} autoScroll scrollMs={2500} />
      </Section>

      <Section
        title="Carousel - 6 slide controllato"
        hint={`Indice corrente: ${index}. Avanti/indietro per vedere finestra e pacman.`}
      >
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-md border px-3 py-1 text-sm"
            onClick={() => setIndex((i) => (i + 5) % 6)}
          >
            {"<-"} Indietro
          </button>
          <button
            type="button"
            className="rounded-md border px-3 py-1 text-sm"
            onClick={() => setIndex((i) => (i + 1) % 6)}
          >
            Avanti {"->"}
          </button>
        </div>
        <Carousel slides={makeSlides(6, "manuale")} index={index} setIndex={setIndex} />
      </Section>

      <Section title="Confronto - NotchedButton con gli stessi parametri">
        <div className="h-[520px] w-[926px] max-w-full rounded-xl bg-zinc-900 p-4">
          <NotchedButton
            className="h-full w-full"
            image="https://picsum.photos/seed/carousel-btn/926/520"
            notch={50}
            radius={20}
          />
        </div>
      </Section>
    </div>
  )
}
