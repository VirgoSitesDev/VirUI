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
 *
 * @todo error for > 2 tag
 * @todo error for less than 7 mounted slides
 * @todo error for onClick and href both defined
 */

"use client"

import { Arrow } from "@virgositesdev/icons/icon"
import { IconDirection } from "@virgositesdev/icons/types"
import {
  cloneElement,
  CSSProperties,
  isValidElement,
  memo,
  ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useIsMobile } from "../hooks/hooks"
import { cl } from "../lib/utils"

type Slide = {
  // image of the slide. It can be a url or an `<img`/`<Image>` tag
  image: React.ReactNode | string
  // title displayed on the slide
  title?: string
  // description displayed on the slide
  description?: string
  // Tags shown in the top-left corner
  tags?: Array<string>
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
  mountedSlides: Array<MountedSlide>
  carouselControls: CarouselControls
  mountedCount?: number
  noOverlay?: boolean
}

/**
 * Carousel component
 * @param mountedSlides
 * @param carouselControls
 * @returns
 */
export function Carousel({ mountedSlides, carouselControls, noOverlay }: CarouselProps) {
  const isMobile = useIsMobile()
  if (isMobile) {
  }
  return (
    <CarouselDesktop
      mountedSlides={mountedSlides}
      carouselControls={carouselControls}
      noOverlay={noOverlay}
    />
  )
}

interface SliderParams {
  slides: Array<Slide>
  mountedCount?: number
}

function CarouselDesktop({
  mountedSlides,
  carouselControls,
  noOverlay,
}: {
  mountedSlides: Array<MountedSlide>
  carouselControls: CarouselControls
  noOverlay?: boolean
}) {
  return (
    <div className=" select-none **:select-none flex flex-row w-full h-[540px] items-center gap-0 p-[10px] rounded-[32px] bg-virgo-gray-200">
      <Slot
        key={mountedSlides[0].key}
        slide={mountedSlides[0]}
        className="basis-0"
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[1].key}
        slide={mountedSlides[1]}
        className="basis-0"
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[2].key}
        slide={mountedSlides[2]}
        className="basis-1/10 mr-[12px]"
        onClick={carouselControls.previous}
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[3].key}
        slide={mountedSlides[3]}
        className="basis-3/5 mr-[12px]"
        active
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[4].key}
        slide={mountedSlides[4]}
        className="basis-1/5 mr-[12px]"
        onClick={carouselControls.next}
        secondary
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[5].key}
        slide={mountedSlides[5]}
        className="basis-1/10"
        onClick={carouselControls.afterNext}
        noOverlay={noOverlay}
      />
      <Slot
        key={mountedSlides[6].key}
        slide={mountedSlides[6]}
        className="basis-0"
        noOverlay={noOverlay}
      />
    </div>
  )
}

// mathematical module used to make the array circular
const mod = (n: number, m: number) => (m === 0 ? 0 : ((n % m) + m) % m)

/**
 * Core
 */
export function useCarousel({ slides }: SliderParams): [Array<MountedSlide>, CarouselControls] {
  const MOUNTED_COUNT = 7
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
    const count = Math.min(MOUNTED_COUNT, slides.length + 1)
    // The slides are displayed as `[ buffer, visible, visible, visible, visible, buffer ]`, so the
    // extremes never get displayed. The array compensates for this by populating as such:
    // `index-1  index   index+1  index+2  index+3`
    const result: Array<MountedSlide> = []

    for (let position = 0; position < count; position++) {
      const slideNumber = index - 3 + position
      result.push({ ...slides[mod(slideNumber, slides.length)], key: slideNumber })
    }
    return result
  }, [slides, index, MOUNTED_COUNT, slides.length])

  return [mountedSlides, carouselControls]
}

/**
 * Image layer. With `bleed` it grows by `--border-w` on every side: placed inside the inset
 * inner layer it ends up exactly on top of the outer one, so the image never shifts or rescales
 * when the border appears.
 */
function SlideImage({
  image,
  bleed = false,
  noOverlay = false,
}: {
  image: React.ReactNode
  bleed?: boolean
  noOverlay?: boolean
}) {
  return (
    <div
      className="absolute flex flex-row items-center"
      style={{ inset: bleed ? "calc(-1 * var(--border-w))" : 0 }}
    >
      {typeof image === "string" ? (
        <img
          src={image}
          className={`select-none min-h-full min-w-full object-cover ${!noOverlay && "brightness-[80%]"}`}
        />
      ) : (
        image
      )}
    </div>
  )
}

function Slot({
  slide,
  className,
  onClick,
  noOverlay = false,
  active = false,
  secondary = false,
}: {
  slide: MountedSlide
  className: string
  onClick?: () => void
  noOverlay?: boolean
  active?: boolean
  secondary?: boolean
}) {
  // Hover is enabled only after the slot reached the main position (unchanged)
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!active) {
      setArmed(false)
      return
    }
    const id = setTimeout(() => setArmed(true), 300)
    return () => clearTimeout(id)
  }, [active])

  const handleClick = () => {
    if (slide.onClick) {
      slide.onClick()
    } else if (slide.href) {
      window.location.href = slide.href
    }
  }

  return (
    <div
      onClick={active ? handleClick : onClick && onClick}
      className={cl(
        className,
        `cursor-pointer min-w-0 h-full overflow-hidden transition-[flex-basis,margin] duration-300`,
      )}
    >
      {/* Owns the variables. Not masked, so the button can live in the cut corner */}
      <div
        className="notch-host relative h-full w-full"
        data-main={active ? "" : undefined}
        data-armed={armed ? "" : undefined}
      >
        <div className={`notched h-full w-full`}>
          <SlideImage image={slide.image} noOverlay={noOverlay} />
          <div className="notched-fill" />
          <div className="notched-inner">
            <SlideImage image={slide.image} noOverlay={noOverlay} bleed />
          </div>
        </div>

        {/* Fixed position and size: it only scales with `--k` (0 -> 1 when the slide becomes main).
            The diagonal slide only happens on hover, when the notch grows past its base size */}
        <div
          className="absolute flex flex-row items-center justify-center top-0 right-0 bg-virgo"
          style={{
            width: "calc(var(--notch-base) - var(--r) / 2)",
            height: "calc(var(--notch-base) - var(--r) / 2)",
            borderRadius: "calc(var(--r) - 10px)",
            transform:
              "translate(calc(-1 * max(0px, var(--notch) - var(--notch-base))), max(0px, calc(var(--notch) - var(--notch-base)))) scale(var(--k))",
          }}
        >
          <Arrow direction={IconDirection.bl} size={16} color="#FDFDFD" />
        </div>
        {/* Inner content: title, description */}
        {(slide.description || slide.title) && (
          <div
            className={`${active || secondary ? "w-fit" : "w-0"} overflow-hidden transition-all absolute left-[12px] bottom-[12px] flex flex-col max-w-[80%] h-fit max-h-[80%] gap-[12px] p-0`}
          >
            {slide.title && (
              <span
                role="heading"
                className="font-ibm-plex-sans font-semibold text-[24px] text-virgo-gray-140 text-nowrap"
              >
                {slide.title}
              </span>
            )}
            {slide.description && (
              <span
                className={`${active ? "h-fit" : "h-0"} overflow-hidden font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-140 transition-all`}
              >
                {slide.description}
              </span>
            )}
          </div>
        )}
        {/* Inner arbitrary content */}
        {active && slide.content}
        {/* Inner tags */}
        {slide.tags && (
          <div
            className={`${active ? "w-fit" : "w-0"} overflow-hidden transition-all absolute top-[12px] left-[12px] flex flex-col gap-[4px]`}
          >
            {slide.tags.map((tag) => (
              <div
                key={tag}
                className="flex flex-row w-fit h-fit items-center justify-center gap-[8px] px-[4px] py-[2px] rounded-[6px] bg-virgo font-ibm-plex-sans font-medium text-[12px] text-virgo-gray-120"
              >
                {tag}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
