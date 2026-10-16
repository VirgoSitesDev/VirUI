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

import { countChildren, isTestingEnvironment } from "../lib/utils"
import { createWarnings } from "@virgositesdev/design-rules"

/** Nome legato una volta sola: le chiamate sotto prendono solo codice e dettaglio. */
const warn = createWarnings("Section")

export interface SectionProps {
  children?: React.ReactNode
  separators?: "none" | "top" | "bottom" | "both"
  ignoreWarnings?: boolean
}

export function Section({ children, separators, ignoreWarnings }: SectionProps) {
  if (children == undefined) {
    warn({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "The component is meant to have 1 or 2 children. You passed 0.",
    })
    children = (
      <>
        <div className="flex flex-col w-full h-fit gap-[32px] p-0">
          <h1 className="font-ibm-plex-sans font-bold text-[16px] text-virgo">
            LOREM IPSUM SEMBRO BATMAIN
          </h1>
          <span className="font-ibm-plex-sans font-regular text-[20px] text-virgo-gray-660">
            Eccone un altro che mette la parola AI per vendere di più. consectetur adipiscing elit.
            Ut et massa mi. Aliquam in hendrerit urna. Pellentesque sit amet sapien fringilla,
            mattis ligula consectetur, ultrices mauris. Maecenas vitae mattis tellus. Nullam quis
            imperdiet augue. Vestibulum auctor ornare leo, non suscipit magna interdum eu. Curabitur
            pellentesque nibh nibh, at maximus ante fermentum sit amet. Pellentesque commodo lacus
            at sodales sodales.
          </span>
        </div>

        <img
          className="h-[320px] w-[613px]"
          src="https://static.open.online/wp-content/uploads/2019/12/65019933_1414451575396690_2777159616331513856_o.jpg"
        ></img>
      </>
    )
  }

  if (countChildren(children) > 2 && isTestingEnvironment()) {
    warn({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c", // VIRGO-DS301
      detail: "The component is meant to be used with maximum 2 children.",
    })
  }

  let top: boolean
  let bottom: boolean

  switch (separators) {
    case "top":
      top = true
      bottom = false
      break
    case "bottom":
      top = false
      bottom = true
      break
    case "none":
      top = bottom = false
      break
    default:
      top = bottom = true
  }

  return (
    <div className="flex flex-col w-full h-fit p-0 gap-[60px]">
      {top && <span className="w-full h-[1px] border-t-1 border-virgo-gray-240" />}
      <div className={`flex flex-row w-full h-fit gap-[20px]`}>{children}</div>
      {bottom && <span className="w-full h-[1px] border-b-1 border-virgo-gray-240" />}
    </div>
  )
}
