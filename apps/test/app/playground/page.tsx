"use client"

import { Dispatch, SetStateAction, useState } from "react"
import { Slider } from "@virgositesdev/ui/components/slider"
import { Button } from "@/components/ui/button"
import { Accordion } from "@virgositesdev/ui/components/accordion"
import { Carousel, useCarousel } from "@virgositesdev/ui/components/carousel"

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

  const [mountedSlides, carouselControls] = useCarousel({ slides: slides })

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
        <Carousel mountedSlides={mountedSlides} carouselControls={carouselControls} />
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
