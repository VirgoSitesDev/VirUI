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
 *
 * @todo glitch grafico del pallino rosa che rimane in alto a destra
 * @todo testo descrizione fa wrap durante l'uscita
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
import { createWarnings } from "@virgositesdev/design-rules"

const warn = createWarnings("Carousel")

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
  noOverlay?: boolean
  view?: "mobile" | "desktop"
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
    return (
      <CarouselMobile
        mountedSlides={mountedSlides}
        carouselControls={carouselControls}
        noOverlay={noOverlay}
      />
    )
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
  slides?: Array<Slide>
  mountedCount?: number
  ignoreWarnings?: boolean
}

// ======================================================================================
// ======================================================================================
// ======================================= MOBILE =======================================
// ======================================================================================
// ======================================================================================

// Position of the active slide inside `mountedSlides`
const ACTIVE_POSITION = 3

// How long the scroll must stay still before it counts as "snapped"
const SETTLE_MS = 70

// Max time to wait for a smooth scroll started by the controls before jumping there instantly
const ANIMATION_TIMEOUT_MS = 1000

// `scrollLeft` that puts `el` at the center of `container`
const centerScrollLeft = (container: HTMLElement, el: HTMLElement) =>
  el.offsetLeft - (container.clientWidth - el.clientWidth) / 2

function CarouselMobile({ mountedSlides, carouselControls, noOverlay }: CarouselProps) {
  const COMMON_CLASS = "!w-[90%] shrink-0 snap-center"

  const containerRef = useRef<HTMLDivElement>(null)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const animationFrame = useRef(0)

  // false from the first scroll event until the scroll stops: hides the border meanwhile
  const [settled, setSettled] = useState(true)

  // Key of the slide the user is looking at. It differs from the active key only between
  // "the window moved" and "the scroll caught up": that gap is what gets animated.
  const viewedKey = useRef<number | undefined>(undefined)

  // true while a smooth scroll started by the controls is still running
  const animating = useRef(false)
  const animationDeadline = useRef(0)

  // Scroll events caused by our own instant `scrollLeft` writes must not count as a swipe
  const ignoreScrollUntil = useRef(0)

  // Latest props, readable from timers without making them stale
  const latest = useRef({ mountedSlides, carouselControls })
  latest.current = { mountedSlides, carouselControls }

  const activeKey = mountedSlides[ACTIVE_POSITION]?.key

  // Ends the controls' animation and gives the snap back to the browser.
  // The snap is turned off while animating because `scroll-snap-type: mandatory` can make
  // the browser drop or cut a programmatic smooth scroll.
  const endAnimation = () => {
    animating.current = false
    cancelAnimationFrame(animationFrame.current)
    if (containerRef.current) containerRef.current.style.scrollSnapType = ""
  }

  // The window moved (swipe committed, or next/previous/set called from outside).
  // Layout effect = before paint, so the realignment is never visible.
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || activeKey === undefined) return
    const slots = Array.from(container.children) as Array<HTMLElement>
    const active = slots[ACTIVE_POSITION]
    if (!active) return

    // Where did the slide the user was looking at end up after the window moved?
    const from =
      viewedKey.current === undefined
        ? -1
        : mountedSlides.findIndex((s) => s.key === viewedKey.current)

    ignoreScrollUntil.current = performance.now() + 50

    if (from === -1 || from === ACTIVE_POSITION) {
      // First mount, a `set` that jumped outside the window, or a swipe that just committed
      // (the slide being viewed IS the new active one): center instantly, nothing to animate
      endAnimation()
      container.scrollLeft = centerScrollLeft(container, active)
    } else {
      // Controls moved the window. The DOM order changed, so first put the scroll back on the
      // slide the user was looking at (instant, so nothing visibly moves)...
      container.scrollLeft = centerScrollLeft(container, slots[from])

      animating.current = true
      animationDeadline.current = performance.now() + ANIMATION_TIMEOUT_MS
      setSettled(false)
      container.style.scrollSnapType = "none"

      // ...then slide to the new active one, in the next frame: the browser must first
      // apply the instant position, otherwise it can swallow the smooth scroll
      cancelAnimationFrame(animationFrame.current)
      animationFrame.current = requestAnimationFrame(() => {
        const target = container.children[ACTIVE_POSITION] as HTMLElement | undefined
        if (!target) return
        container.scrollTo({ left: centerScrollLeft(container, target), behavior: "smooth" })
      })

      // Fallback: if the scroll produces no events (reduced motion, dropped animation),
      // `settle` still runs and finishes the job
      clearTimeout(settleTimer.current)
      settleTimer.current = setTimeout(settle, SETTLE_MS * 2)
    }

    viewedKey.current = activeKey
  }, [activeKey])

  // The scroll stopped: commit the swipe (if any) and show the border again
  const settle = () => {
    const container = containerRef.current
    if (!container) return
    const { mountedSlides, carouselControls } = latest.current

    if (animating.current) {
      const target = container.children[ACTIVE_POSITION] as HTMLElement | undefined
      if (target) {
        const offBy = Math.abs(container.scrollLeft - centerScrollLeft(container, target))
        if (offBy > 2) {
          if (performance.now() < animationDeadline.current) {
            // Still travelling (a smooth scroll can pause for a frame or two): check again later
            settleTimer.current = setTimeout(settle, SETTLE_MS)
            return
          }
          // The smooth scroll never got there: go there instantly
          ignoreScrollUntil.current = performance.now() + 50
          container.scrollLeft = centerScrollLeft(container, target)
        }
      }
      endAnimation()
    }

    // Slot whose center is closest to the center of the container
    const center = container.scrollLeft + container.clientWidth / 2
    let nearest = ACTIVE_POSITION
    let nearestDistance = Infinity
    Array.from(container.children).forEach((el, position) => {
      const child = el as HTMLElement
      const distance = Math.abs(child.offsetLeft + child.clientWidth / 2 - center)
      if (distance < nearestDistance) {
        nearest = position
        nearestDistance = distance
      }
    })

    // Keys are consecutive, so the difference is exactly the number of steps to take
    const delta = nearest - ACTIVE_POSITION
    if (delta !== 0) {
      viewedKey.current = mountedSlides[nearest].key
      for (let i = 0; i < Math.abs(delta); i++) {
        if (delta > 0) carouselControls.next()
        else carouselControls.previous()
      }
    }

    setSettled(true)
  }

  const handleScroll = () => {
    if (performance.now() < ignoreScrollUntil.current) return
    // First scroll event of the swipe: hide the border right away (no-op if already false)
    setSettled(false)
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(settle, SETTLE_MS)
  }

  useEffect(
    () => () => {
      clearTimeout(settleTimer.current)
      cancelAnimationFrame(animationFrame.current)
    },
    [],
  )

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      // The user grabbed the carousel: stop the programmatic animation and give the snap back
      onTouchStart={endAnimation}
      className="relative snap-x snap-mandatory flex flex-row w-full h-[342px] gap-[12px] p-0 overflow-x-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {mountedSlides.map((slide, position) => (
        <Slot
          key={slide.key}
          slide={slide}
          className={COMMON_CLASS}
          active={position === ACTIVE_POSITION}
          secondary={position === ACTIVE_POSITION + 1}
          onClick={
            position === 2
              ? carouselControls.previous
              : position === 4
                ? carouselControls.next
                : position === 5
                  ? carouselControls.afterNext
                  : undefined
          }
          noOverlay={noOverlay}
          settled={settled}
          restBorder
        />
      ))}
    </div>
  )
}

// =======================================================================================
// =======================================================================================
// ======================================= DESKTOP =======================================
// =======================================================================================
// =======================================================================================

function CarouselDesktop({ mountedSlides, carouselControls, noOverlay }: CarouselProps) {
  return (
    <div className=" select-none **:select-none flex flex-row w-full h-[540px] items-center gap-0 p-[10px] rounded-[32px] bg-virgo-gray-200">
      <div className=" select-none **:select-none flex flex-row w-full h-full items-center gap-0 rounded-[22px] bg-virgo-gray-200 overflow-hidden">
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
    </div>
  )
}

// mathematical module used to make the array circular
const mod = (n: number, m: number) => (m === 0 ? 0 : ((n % m) + m) % m)

/**
 * Core
 */
const MOUNTED_COUNT = 7
export function useCarousel({
  slides,
  ignoreWarnings,
}: SliderParams): [Array<MountedSlide>, CarouselControls] {
  // WARNINGS
  if (slides == undefined || slides.length <= 3) {
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: `Carousel is meant to be used with at least 4 slides, you set: ${slides?.length}. Defaults will be applied.`,
      ignoreWarnings,
    })

    slides = [
      {
        image:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTf8mJdhd0Zj0py9PeloWG1xblSqr9wKZOQEXZeuBfbbTQNd2REXRqmBi0&s=10",
        title: "Bello Figo Gu",
        description: "Swag Descrizione",
        tags: ["tag dello swag", "dipré"],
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
  }
  // NOTE: the state `0` means that the slide `0` is mounted to mountedSlide `2`, as the `0` and the `1` are not visible
  const [index, setIndex] = useState(0)

  const carouselControls = useMemo<CarouselControls>(
    () => ({
      next: () => setIndex((i) => i + 1),
      afterNext: () => setIndex((i) => i + 2),
      previous: () => setIndex((i) => i - 1),
      set: (n) =>
        setIndex((i) => {
          if (slides.length === 0) return i
          let delta = mod(n - i, slides.length)
          if (delta > slides.length / 2) delta -= slides.length
          return i + delta
        }),
    }),
    [slides.length],
  )

  const mountedSlides = useMemo(() => {
    // if there are no slides return none
    if (slides.length === 0) return []
    // The slides are displayed as `[ buffer, visible, visible, visible, visible, buffer ]`, so the
    // extremes never get displayed. The array compensates for this by populating as such:
    // `index-1  index   index+1  index+2  index+3`
    const result: Array<MountedSlide> = []

    for (let position = 0; position < MOUNTED_COUNT; position++) {
      const slideNumber = index - 3 + position
      result.push({ ...slides[mod(slideNumber, slides.length)], key: slideNumber })
    }
    return result
  }, [slides, index])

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
  settled = true,
  restBorder = false,
}: {
  slide: MountedSlide
  className: string
  onClick?: () => void
  noOverlay?: boolean
  active?: boolean
  secondary?: boolean
  // false while the carousel is being scrolled (only matters with `restBorder`)
  settled?: boolean
  // mobile: the border is shown on the active slide at rest instead of on hover
  restBorder?: boolean
}) {
  const isMobile = useIsMobile()

  // Hover is enabled only after the slot reached the main position.
  // Never armed with `restBorder`: touch has no hover (and `:hover` sticks after a tap)
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!active || restBorder) {
      setArmed(false)
      return
    }
    const id = setTimeout(() => setArmed(true), 300)
    return () => clearTimeout(id)
  }, [active, restBorder])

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
        `flex flex-col gap-[10px] cursor-pointer min-w-0 h-full transition-[flex-basis,margin] duration-300`,
      )}
    >
      {/* Owns the variables. Not masked, so the button can live in the cut corner */}
      <div
        className="group/notch relative h-full w-full [--r:20px] [--notch-base:50px] [--notch-hover:80px] [--border-w:2px] [--border-color:#f20050] [--notch:0px] [--k:0] [--q:min(var(--r),calc(var(--notch)_/_2))] transition-[--notch,--k] duration-400 ease-in-out data-main:[--notch:var(--notch-base)] data-main:[--k:1] data-main:data-armed:hover:[--notch:var(--notch-hover)]"
        data-main={active ? "" : undefined}
        data-armed={armed ? "" : undefined}
        data-border={restBorder && active && settled ? "" : undefined}
      >
        <div
          className={`notch-mask h-full w-full relative overflow-hidden rounded-(--r) [--qc:var(--q)] [--qv:var(--q)]`}
        >
          <SlideImage image={slide.image} noOverlay={noOverlay} />
          <div className="absolute inset-0 bg-(--border-color) opacity-0 transition-opacity duration-300 ease-in-out group-data-border/notch:opacity-100 group-data-armed/notch:group-hover/notch:opacity-100" />
          <div className="notch-mask absolute inset-(--border-w) overflow-hidden rounded-[max(0px,calc(var(--r)_-_var(--border-w)))] [--qc:max(0px,calc(var(--q)_-_var(--border-w)))] [--qv:calc(var(--q)_+_var(--border-w))]">
            <SlideImage image={slide.image} noOverlay={noOverlay} bleed />
          </div>
        </div>

        {/* Fixed position and size: it only scales with `--k` (0 -> 1 when the slide becomes main).
        The diagonal slide only happens on hover, when the notch grows past its base size */}
        <div
          className={`absolute flex flex-row items-center justify-center top-0 right-0 bg-virgo rounded-tl-[10px] rounded-bl-[10px] rounded-br-[10px] rounded-tr-[calc(20px_-_max(0px,var(--notch)_-_var(--notch-base))_/_3)]`}
          style={{
            width: "calc(var(--notch-base) - var(--r) / 2)",
            height: "calc(var(--notch-base) - var(--r) / 2)",
            transform:
              "translate(calc(-1 * max(0px, var(--notch) - var(--notch-base))), max(0px, calc(var(--notch) - var(--notch-base)))) scale(var(--k))",
          }}
        >
          <Arrow direction={IconDirection.bl} size={16} color="#FDFDFD" />
        </div>

        {/* Inner content: title, description */}
        {(slide.description || slide.title) && (
          <div
            className={`${active || secondary || isMobile ? "w-fit" : "w-0"} overflow-hidden transition-all absolute left-[12px] bottom-[12px] flex flex-col max-w-[80%] h-fit max-h-[80%] gap-[12px] p-0`}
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
                className={`${active || isMobile ? "h-fit" : "h-0"} overflow-hidden font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-140 transition-all`}
              >
                {slide.description}
              </span>
            )}
          </div>
        )}
        {/* Inner arbitrary content */}
        {(active || isMobile) && slide.content}
        {/* Inner tags */}
        {slide.tags && (
          <div
            className={`${active || isMobile ? "w-fit" : "w-0"} overflow-hidden transition-all absolute top-[12px] left-[12px] flex flex-col gap-[4px]`}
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
      {/* const COMMON_CLASS = "!w-[90%] shrink-0 snap-center" */}
      {isMobile && (
        <div
          className={`flex flex-row justify-center flex-1 h-fit transition-all duration-300 ${active ? "mx-[40px]" : "mx-[-40px]"}`}
        >
          <div
            className={`flex flex-row w-full h-[12px] rounded-full bg-virgo-gray-200 inset-ring-1 inset-ring-virgo-gray/[10%]`}
          />
        </div>
      )}
    </div>
  )
}
