"use client"

import { Dispatch, SetStateAction, useState } from "react"
import { Slider } from "@virgositesdev/ui/components/slider"
import { Button } from "@/components/ui/button"
import { Accordion } from "@virgositesdev/ui/components/accordion"
import { Box } from "@virgositesdev/ui/components/box"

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
        <div className="w-[404px]">
          <Box
            image="https://statics.cedscdn.it/photos/MED_LOW/54/94/2215494_bello_figo_1.jpg"
            label="85"
            title="Bello Figo Gu"
            description="NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO NAM TAM BAO"
            content={
              <div className="w-full h-[100px] bg-[#8a38f5] flex flex-row items-center justify-center text-white">
                Contenuto swag
              </div>
            }
            buttons={[<Button>Bottone</Button>, <Button>Bottone</Button>]}
          />
        </div>
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
