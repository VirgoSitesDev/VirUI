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
import { twMerge } from "tailwind-merge"

export function cl(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * @review - 2026-08-03
 * Alias di `cl` con il nome che si aspetta l'ecosistema shadcn/Kibo UI.
 * Ogni componente scaricato dal registry importa `cn` dall'alias `utils` di
 * components.json (qui: `@virgositesdev/ui/lib/utils`): esportando l'alias non
 * serve patchare a mano ogni file installato, e il codice interno può
 * continuare a usare `cl` senza doppioni di implementazione.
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
