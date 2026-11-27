/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 * @author @Giorgy-dev
 */

/*
 * NOTE INTERNE
 * RYK MA DO STA IL FIX testo figmatico, ALLA 195?
 * è da togliere
 */

import { createWarnings } from "@virgositesdev/design-rules"
import React from "react"

const warn = createWarnings("Box")

export interface BoxProps {
  image?: string
  label?: string
  title?: string | React.ReactNode
  description?: string
  content?: React.ReactNode
  buttons?: React.ReactNode | Array<React.ReactNode>
  ignoreWarnings?: boolean
  color?: string
}

/**
 * Box component
 *
 * @param image string
 * @param label string
 * @param title string | React.ReactNode
 * @param description string
 * @param content React.ReactNode
 * @param buttons React.ReactNode | Array<React.ReactNode>
 * @param ignoreWarnings boolean
 * @param color string
 */
export function Box({
  image,
  label,
  title,
  description,
  content,
  buttons,
  ignoreWarnings = false,
  color = "#fdfdfd",
}: BoxProps) {
  // WARNINGS

  if (title == undefined) {
    title = "Lorem Ipsum"
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail:
        "The component needs a title to work as intended. A placeholder will be put in its place.",
      ignoreWarnings,
    })
  }

  if (description == undefined) {
    description =
      "Studiamo il tuo business, comprendiamo obiettivi e target, e costruiamo la strategia più efficace per far crescere la tua presenza online."
    warn({
      id: "cmwdk1p3000002v6q5yowd5fu",
      detail:
        "The component needs a description to work as intended. A placeholder will be put in its place.",
      ignoreWarnings,
    })
  }

  const buttonList = React.Children.toArray(buttons)

  return (
    <div
      className={`relative flex flex-col w-full h-fit ${!image && label && !content && !buttons ? "min-h-[320px] gap-[20px]" : image && !content && !buttons ? "min-h-[460px] justify-between" : "min-h-[64px] gap-[20px]"} items-center  rounded-[20px] inset-ring-1 inset-ring-virgo-gray-220`}
      style={{ backgroundColor: color }}
    >
      {/* IMAGE */}
      {image && (
        <div className="w-full h-fit p-[4px]">
          <img
            className={`w-full h-fit max-h-[360px] min-h-[64px] shrink-1 rounded-t-[16px] rounded-b-[6px] object-cover`}
            src={image}
          />
        </div>
      )}
      {/* LABEL */}
      {label && image && (
        <span className="absolute left-[20px] top-[14px] font-ibm-plex-sans font-semibold text-[20px] text-virgo">
          {label}
        </span>
      )}
      {/* CONTENT */}
      <div
        className={`flex flex-col w-full ${!image && label && !content && !buttons ? "justify-between flex-1" : "gap-[20px] h-fit"} p-[10px]`}
      >
        {/* text */}
        <div
          className={`flex flex-col w-full ${!image && label && !content && !buttons ? "flex-1" : "h-fit"} gap-[40px] justify-between px-[10px] pt-[4px] pb-[6px]`}
        >
          {label && !image && (
            <span className="font-ibm-plex-sans font-semibold text-[20px] text-virgo">{label}</span>
          )}
          <div className="flex flex-col w-full h-fit gap-[10px] p-0">
            {typeof title == "string" ? (
              <p className="font-ibm-plex-sans font-semibold text-[24px] text-virgo-gray">
                {title}
              </p>
            ) : (
              title
            )}
            <span className="w-full h-fit font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-660">
              {description}
            </span>
          </div>
        </div>
        {/* content */}
        {content && <div className="w-full h-fit">{content}</div>}

        {/* buttons */}
        {buttons && (
          <div className="flex flex-col w-fill h-fit gap-[10px] p-0">
            {buttonList.map((button) => button)}
          </div>
        )}
      </div>
    </div>
  )
}
