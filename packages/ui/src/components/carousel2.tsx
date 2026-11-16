/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 *
 * @todo manca gestione caso slides tot < 7
 * @todo manca usare svg invece di div generico
 */

"use client"

import { Arrow } from "@virgositesdev/icons/icon"
import {
  cloneElement,
  CSSProperties,
  isValidElement,
  ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

type Slide = {
  // image of the slide. It can be a url or an `<img`/`<Image>` tag
  image: React.ReactNode | string
  // title displayed on the slide
  title?: string
  // description displayed on the slide
  description?: string
  // arbitrary content inside the slide
  content?: React.ReactNode
  // url to go to when the user clicks on the slide
  href?: string
  // onclick hook to be executed when the user clicks on the slide
  onClick?: () => void
}

export type CarouselControls = {
  next: () => void
  afterNext: () => void
  previous: () => void
  set: (index: number) => void
}

export type MountedSlide = Slide & {
  key: number
}

interface CarouselProps {
  slides: Array<Slide>
}

export function Carousel({ slides }: CarouselProps) {}

interface SliderParams {
  slides: Array<Slide>
  mountedCount?: number
}

export function CarouleMarco({
  mountedSlides,
  carouselControls,
}: {
  mountedSlides: Array<MountedSlide>
  carouselControls: CarouselControls
}) {
  return (
    <div className="flex flex-row w-full h-[540px] items-center gap-0 p-[10px] rounded-[32px] bg-virgo-gray-200">
      {typeof mountedSlides[0].image == "string" ? (
        <div
          key={mountedSlides[0].key}
          className="flex flex-row items-center basis-0 p-0 rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[0].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
      {typeof mountedSlides[1].image == "string" ? (
        <div
          key={mountedSlides[1].key}
          className="flex flex-row items-center basis-0 p-0 rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[1].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}

      {typeof mountedSlides[2].image == "string" ? (
        <div
          key={mountedSlides[2].key}
          onClick={carouselControls.previous}
          className="flex flex-row items-center basis-1/10 mr-[12px] rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[2].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
      {typeof mountedSlides[3].image == "string" ? (
        <div
          key={mountedSlides[3].key}
          className="flex flex-row items-center basis-3/5 mr-[12px] rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[3].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
      {typeof mountedSlides[4].image == "string" ? (
        <div
          key={mountedSlides[4].key}
          onClick={carouselControls.next}
          className="flex flex-row items-center basis-1/5 mr-[12px] rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[4].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
      {typeof mountedSlides[5].image == "string" ? (
        <div
          key={mountedSlides[5].key}
          onClick={carouselControls.afterNext}
          className="flex flex-row items-center basis-1/10 rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[5].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
      {typeof mountedSlides[6].image == "string" ? (
        <div
          key={mountedSlides[6].key}
          className="flex flex-row items-center basis-0 rounded-[20px] h-full overflow-hidden transition-[flex-basis,margin] duration-300"
        >
          <img src={mountedSlides[6].image} className="min-h-full min-w-full object-cover"></img>
        </div>
      ) : null}
    </div>
  )
}

// mathematical module used to make the array circular
const mod = (n: number, m: number) => (m === 0 ? 0 : ((n % m) + m) % m)

/**
 * Core
 */
export function useCarousel({
  slides,
  mountedCount = 7,
}: SliderParams): [Array<MountedSlide>, CarouselControls] {
  // NOTE: the state `0` means that the slide `0` is mounted to mountedSlide `2`, as the `0` and the `1` are not visible
  const [index, setIndex] = useState(0)

  const carouselControls = useMemo<CarouselControls>(
    () => ({
      next: () => setIndex((i) => i + 1),
      afterNext: () => setIndex((i) => i + 2),
      previous: () => setIndex((i) => i - 1),
      set: (n) => setIndex(mod(n - 1, slides.length)),
    }),
    [slides.length],
  )

  const mountedSlides = useMemo(() => {
    // if there are no slides return none
    if (slides.length === 0) return []
    // done to make sure that, if there are less than 6 slides, they don't get repeated
    const count = Math.min(mountedCount, slides.length + 1)
    // The slides are displayed as `[ buffer, visible, visible, visible, visible, buffer ]`, so the
    // extremes never get displayed. The array compensates for this by populating as such:
    // `index-1  index   index+1  index+2  index+3`
    const result: Array<MountedSlide> = []

    for (let position = 0; position < count; position++) {
      const slideNumber = index - 2 + position
      result.push({ ...slides[mod(slideNumber, slides.length)], key: slideNumber })
    }
    return result
  }, [slides, index, mountedCount, slides.length])

  return [mountedSlides, carouselControls]
}
