/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

"use client"

import { useState } from "react"
import { cl } from "../lib/utils"
import { Motion } from "./motion"
import { Chevron } from "@virgositesdev/icons/icon"
import { IconDirection } from "@virgositesdev/icons/types"
import { createWarnings } from "@virgositesdev/design-rules"

const warn = createWarnings("Accordion")

export interface AccordionProps {
  name: string
  children: React.ReactNode
  Icon?: any
  className?: string
  forceOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  ignoreWarnings?: boolean
}

/**
 *
 * @param name string - Name visible on the accordion
 * @param children React.ReactNode - The children inside the accordion
 * @param Icon React.ComponentType<{ size?: number; className?: string }> - The icon indicating if the accordion is open
 * @param className string? - classNames for the external div
 * @param forceOpen boolean? - if `true` forces the accordion to be always open
 * @param open boolean? - controls the accordion from the outside; when passed, the accordion becomes fully controlled and always reflects this value instead of its internal state
 * @param onOpenChange `(open: boolean) => void`? - called on toggle when controlled, so the caller can update the `open` value it's passing in
 * @returns `React.ReactNode`
 *
 * @example
 *  // Uncontrolled: the accordion keeps its own open/closed state
 *  <Accordion
 *      name="click me"
 *      Icon={ChevronRight}
 *      className=""
 *  >
 *      <p>I'm the first element</p>
 *      <p>I can also be a react component, watch</p>
 *      <Button>CLick me</Button>
 *  </Accordion>
 *
 * @example
 *  // Controlled: the caller owns the open/closed state
 *  const [open, setOpen] = useState(false)
 *
 *  <Accordion
 *      name="click me"
 *      Icon={ChevronRight}
 *      open={open}
 *      onOpenChange={setOpen}
 *  >
 *      <p>I'm the first element</p>
 *  </Accordion>
 */
export function Accordion({
  name,
  children,
  Icon,
  className,
  forceOpen = false,
  open: openProp,
  onOpenChange,
  ignoreWarnings,
}: AccordionProps) {
  const [openState, setOpen] = useState(false)

  /** Controllato se arriva `open` dall'esterno, altrimenti stato interno. */
  const controlled = openProp !== undefined
  const open = controlled ? openProp : openState
  const toggle = () => (controlled ? onOpenChange?.(!open) : setOpen(!open))

  /** L'apertura imposta si SOMMA a quella scelta: finita, si torna a quella. */
  const isOpen = open || forceOpen

  if (Icon) {
    warn({
      id: "cmwuumw4y00002v6rkuvfaw84",
      detail: "The `Icon` prop is deprecated. It should be removed from the code.",
      ignoreWarnings,
    })
  }

  return (
    <div
      className={cl(
        `flex flex-col w-full h-fit items-start justify-start gap-[12px] pl-[6px] pr-[12px] py-[6px]`,
        className,
      )}
    >
      <div
        onClick={toggle}
        className="cursor-pointer flex flex-row w-full h-fit items-center justify-between py-[7px] pl-[4px] pr-0"
      >
        <p className="text-nowrap w-full h-fit font-ibm-plex-sans font-semibold text-[15px] overflow-hidden text-ellipsis">
          {name}
        </p>
        <Chevron
          size={11}
          direction={IconDirection.l}
          className={`transition-all duration-300 ${isOpen ? "-rotate-90" : ""}`}
        />
      </div>
      <div
        className={`flex flex-col w-full transition-all duration-300 overflow-hidden ${isOpen ? "h-fit" : "h-0"}`}
      >
        <div className="flex flex-col w-full items-start justify-start gap-[8px] p-0">
          {children}
        </div>
      </div>
    </div>
  )
}
