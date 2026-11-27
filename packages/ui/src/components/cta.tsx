"use client"

import { createWarnings } from "@virgositesdev/design-rules"
import { Notched, NotchedMask } from "./notched"
import { Button } from "./button"
import { Arrow } from "@virgositesdev/icons/icon"
import { IconDirection } from "@virgositesdev/icons/types"
import { useIsMobile } from "../hooks/hooks"

export interface CtaProps {
  title?: string
  description?: string
  cta?: string
  onClick?: () => void
  href?: string
  bgColor?: string
  ignoreWarnings?: boolean
}

const warn = createWarnings("Cta")

/**
 * CTA Component.
 *
 * @param title string
 * @param description string
 * @param cta string - the text to be shown on the button
 * @param onClick () => void
 * @param href string
 * @param bgColor string
 * @param ignoreWarnings boolean
 */
export function Cta({
  title,
  description,
  cta,
  onClick,
  href,
  bgColor = "#D8D2D0",
  ignoreWarnings,
}: CtaProps) {
  // WARNINGS
  if (!title) {
    title = "Lorem Ipsum"
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail: "Prop `title` is required.",
      ignoreWarnings,
    })
  }

  if (!description) {
    description =
      "Studiamo il tuo business, comprendiamo obiettivi e target, e costruiamo la strategia più efficace per far crescere la tua presenza online."
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail: "Prop `description` is required.",
      ignoreWarnings,
    })
  }

  if (!cta) {
    cta = "Scopri di più"
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail: "Prop `cta` is required.",
      ignoreWarnings,
    })
  }

  if (!onClick && !href) {
    href = "#"
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail: "One prop between `onClick` and `href` should be defined.",
      ignoreWarnings,
    })
  }

  if (onClick && href) {
    onClick = undefined
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "You cannot define both `onClick` and `href` for this component.",
      ignoreWarnings,
    })
  }

  const handleClick = () => {
    if (href) {
      window.open(href)
    } else if (onClick) {
      onClick()
    } else null
  }

  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <div
        className="flex flex-col w-full h-fit gap-[40px] px-[20px] py-[80px]"
        style={{ backgroundColor: bgColor }}
      >
        <div className="flex flex-col w-full h-fit gap-[10px] p-0">
          <p className="font-ibm-plex-sans font-semibold text-[24px] text-virgo-gray">{title}</p>
          <span className="font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-660">
            {description}
          </span>
        </div>
        <Button
          className="min-w-[167px]"
          textSide="left"
          endIcon={<Arrow direction={IconDirection.r} />}
        >
          {cta}
        </Button>
      </div>
    )
  } else {
    return (
      <Notched
        className="relative flex flex-col w-full h-fit gap-[10px] px-[10px] pt-[10px] pb-[20px] rounded-[20px]"
        surfaceStyle={{ backgroundColor: bgColor }}
      >
        <div className="flex flex-col w-full h-fit gap-[40px] px-[10px] pt-[4px] pb-[6px]">
          <div className="flex flex-col w-full h-fit gap-[10px] p-0">
            <p className="font-ibm-plex-sans font-semibold text-[24px] text-virgo-gray">{title}</p>
            <span className="font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-660">
              {description}
            </span>
          </div>
        </div>
        <div className="invisible rounded-[20px] pl-[10px] pt-[10px]">
          <Button
            className="min-w-[167px]"
            textSide="left"
            endIcon={<Arrow direction={IconDirection.r} />}
          >
            {cta}
          </Button>
        </div>
        <NotchedMask>
          <div className="absolute bottom-0 right-0 rounded-[20px] pl-[10px] pt-[10px]">
            <Button
              className="min-w-[167px]"
              textSide="left"
              endIcon={<Arrow direction={IconDirection.r} />}
              onClick={handleClick}
            >
              {cta}
            </Button>
          </div>
        </NotchedMask>
      </Notched>
    )
  }
}
