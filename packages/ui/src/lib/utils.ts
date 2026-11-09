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

import { clsx, type ClassValue } from "clsx"
import { Children, Fragment, isValidElement, ReactNode } from "react"
import { twMerge } from "tailwind-merge"
import { TagNode } from "./types"

export function cl(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Alias di `cl` con il nome che si aspetta l'ecosistema shadcn/Kibo UI.
 * Ogni componente scaricato dal registry importa `cn` dall'alias `utils` di
 * components.json (qui: `@virgositesdev/ui/lib/utils`): esportando l'alias non
 * serve patchare a mano ogni file installato, e il codice interno può
 * continuare a usare `cl` senza doppioni di implementazione.
 *
 * @deprecated THis is an alias. Use `cl` which is the correct one
 */
export const cn = cl

/**
 * @review - 2026-09-22
 * Portata da Wezy: utility minima per attendere un numero di millisecondi,
 * usata dagli agent della piattaforma prima di riprovare un'operazione o per
 * spaziare chiamate successive (retry, backoff, timing).
 *
 * Sleep function
 * @param ms string - Number of milliseconds to sleep
 * @returns Promise
 *
 * @example
 * await sleep(400);
 */
export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Function that returns the number of children of an element. Ignores fragments if present.
 * @param node React.ReactNode - The element to verify
 * @returns number - the number of children
 */
export function countChildren(node: React.ReactNode): number {
  // se è un fragment, conta i suoi figli
  if (isValidElement(node) && node.type === Fragment) {
    return Children.count((node.props as { children?: React.ReactNode }).children)
  }
  return Children.count(node)
}

/**
 * Re-export da `@virgositesdev/design-rules`, tenuto qui per retrocompatibilità:
 * gli import esistenti da `../lib/utils` continuano a funzionare, ma la
 * funzione vera sta nel pacchetto dedicato e per i nuovi import va usato quello.
 */
export { isTestingEnvironment } from "@virgositesdev/design-rules"

/**
 * Function that returns an object representing all the tags used in the children.
 * @param node ReactNode - the children
 * @param includeFragments boolean - wether to include any fragments used in the children.
 * @returns TagNode[]
 * @example
 *   getChildrenTags(children, { includeFragments: true });
     // [{ tag: "Fragment", children: [
     //   { tag: "div", children: [
     //       { tag: "h1", children: [] },
     //       { tag: "span", children: [] },
     //   ]},
     //   { tag: "img", children: [] }, 
     // ]}]
 */
export function getChildrenTags(
  node: ReactNode,
  { includeFragments = false }: { includeFragments?: boolean } = {},
): TagNode[] {
  const result: TagNode[] = []

  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return // salta null, boolean, stringhe, numeri

    const { children } = child.props as { children?: ReactNode }
    const nested = getChildrenTags(children, { includeFragments })

    if (child.type === Fragment && !includeFragments) {
      result.push(...nested) // il fragment sparisce, i suoi figli salgono di livello
      return
    }

    result.push({ tag: getTagName(child.type), children: nested })
  })

  return result
}
// UTILITY TO THE ABOVE
function getTagName(type: unknown): string {
  if (typeof type === "string") return type // "div", "img", ...
  if (type === Fragment) return "Fragment"

  // componenti custom (function/class), memo, forwardRef
  const t = type as {
    displayName?: string
    name?: string
    render?: { displayName?: string; name?: string }
    type?: unknown
  }
  if (typeof type === "function") return t.displayName || t.name || "Anonymous"
  if (t?.type) return getTagName(t.type) // React.memo
  if (t?.render) return t.render.displayName || t.render.name || "ForwardRef"
  return "Unknown"
}

/**
 * Simplified version of {@link getChildrenTags}. To be used to verify the first children (see example). Ignores Fragments.
 * @param children ReactNode
 * @returns string - the tag
 * @example
 *  const const1 = (<div><img src="/bellofigogu.png" /></div>)
 *
 *  const tagConst1 = firstChild(const1) // `div`
 */
export function firstChild(children: ReactNode): string {
  const tags = getChildrenTags(children)
  if (tags.length === 0) return ""
  const tag = tags[0]?.tag
  if (tag == undefined) return "undefined"
  if (tag == null) return "null"
  return tag
}

/**
 * Function to test wether the user's client device is a computer or a mobile device.
 * @returns string - `computer` if it is a computer, `mobile` if it's a mobile device, `undefined` if the test couldn't determine the userAgent
 */
export async function deviceType() {
  let ua: string

  if (typeof window !== "undefined") {
    ua = navigator.userAgent
  } else {
    const { headers } = await import("next/headers")
    ua = (await headers()).get("user-agent") ?? ""
  }

  if (ua.includes("Android") || /iPhone|iPad|iPod/.test(ua)) {
    return "mobile"
  }
  if (ua.includes("Windows") || ua.includes("Mac OS") || ua.includes("Linux")) {
    return "computer"
  }
  return "undefined"
}

/**
 * Function that capitalizes the first letter
 */

export function capitalize(s: string) {
  return s && String(s[0]).toUpperCase() + String(s).slice(1)
}

declare global {
  interface Number {
    roundUp(): number
    roundDown(): number
    round(): number
    truncate(): number
  }
}

Number.prototype.roundUp = function (this: number) {
  return Math.ceil(this)
}

Number.prototype.roundDown = function (this: number) {
  return Math.floor(this)
}

Number.prototype.round = function (this: number) {
  return Math.round(this)
}

Number.prototype.truncate = function (this: number) {
  return Math.trunc(this)
}
