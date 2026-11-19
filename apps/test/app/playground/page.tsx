"use client"

import { useState } from "react"
import { Calendar } from "@virgositesdev/ui/components/calendar"
import { useCarousel, Carousel } from "@virgositesdev/ui/components/carousel2"
import { Button } from "@virgositesdev/ui/components/button"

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

  const slides = Array.from({ length: 20 }, (_, i) => ({
    image: `https://loremflickr.com/320/240/${i}`,
    // image: `https://d9x0j4yxg9m18.cloudfront.net/performer/e2d653e7-e83f-48bb-ae96-334af3455ab8.jpg`,
    title: `Slide ${i + 1}`,
    description: `La descrizione della slide ${i + 1}: si vede solo quando e' in primo piano.`,
  }))

  const slides2 = [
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

  const [mountedSlides, carouselControls] = useCarousel({ slides: slides2, mountedCount: 7 })
  const [mountedSlides2, carouselControls2] = useCarousel({ slides: slides2, mountedCount: 7 })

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
        <div className="flex flex-row gap-4 items-center justify-center">
          <Button onClick={carouselControls.previous}>Precedente</Button>
          <Button onClick={() => carouselControls.set(4)}>Set 4</Button>
          <Button onClick={carouselControls.next}>Successiva</Button>
        </div>
      </Section>
      <Section title="Mobile">
        <Carousel
          view="mobile"
          mountedSlides={mountedSlides2}
          carouselControls={carouselControls2}
        />
        <div className="flex flex-row gap-4 items-center justify-center">
          <Button onClick={carouselControls2.previous}>Precedente</Button>
          <Button onClick={() => carouselControls2.set(4)}>Set 4</Button>
          <Button onClick={carouselControls2.next}>Successiva</Button>
        </div>
      </Section>

      {/* ==================================================== */}
      {/* ============== DO NOT EDIT FROM HERE =============== */}
      {/* ==================================================== */}
    </div>
  )
}
