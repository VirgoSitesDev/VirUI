/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 */

/**
 * Legge le variabili pubbliche con espressioni membro ESATTE
 * (`process.env.NEXT_PUBLIC_...`), mai con `process.env[name]` dinamico: solo
 * le forme esatte vengono sostituite staticamente dai bundler (webpack,
 * Turbopack) nel codice del browser. Lo shim `process` del client ha `env`
 * vuoto, quindi qualsiasi lettura dinamica restituisce sempre `undefined`
 * anche con la variabile impostata.
 */
function readPublicEnv(): string | undefined {
  try {
    const docs = process.env.NEXT_PUBLIC_DOCS_BASE_URL
    if (docs) return docs
    const domain = process.env.NEXT_PUBLIC_BASE_DOMAIN
    if (domain) return domain
  } catch {
    // `process` non definito (browser senza shim): si continua sotto.
    return undefined
  }
  return undefined
}

/**
 * Legge il legacy `BASE_DOMAIN`, visibile solo sul server: Next lo rimuove
 * dal bundle del browser, dove la lettura restituisce `undefined` senza
 * rompere nulla.
 */
function readServerEnv(): string | undefined {
  try {
    const baseDomain = process.env.BASE_DOMAIN
    return baseDomain === "" ? undefined : baseDomain
  } catch {
    return undefined
  }
}

// ----- base URL ---------------------------------------------------------------

let configuredDocsBaseUrl: string | undefined

/**
 * Imposta una volta sola (es. nel setup dell'app) la base degli URL di
 * documentazione: vale per `generateWarnings`, `formatDesignRule` e
 * `designRuleDocsUrl` senza ripeterla a ogni chiamata. È l'unica strada che
 * funziona ovunque, anche dove le variabili d'ambiente non arrivano.
 */
export function setDocsBaseUrl(url: string | undefined): void {
  configuredDocsBaseUrl = url
}

/** La base impostata con `setDocsBaseUrl`, se presente. */
export function getDocsBaseUrl(): string | undefined {
  return configuredDocsBaseUrl
}

/**
 * Prima base disponibile: parametro esplicito > `setDocsBaseUrl()` >
 * `NEXT_PUBLIC_DOCS_BASE_URL` > legacy `BASE_DOMAIN` > stringa vuota (link
 * relativo, che funziona in qualsiasi ambiente senza configurazione).
 *
 * Nota Next.js: nel bundle del browser sopravvivono solo le variabili che
 * iniziano con `NEXT_PUBLIC_` — le altre vengono rimosse in compilazione.
 * Quindi un componente client legge la base solo da
 * `NEXT_PUBLIC_DOCS_BASE_URL`, da `setDocsBaseUrl()` o dal parametro
 * esplicito, mai da `BASE_DOMAIN` (visibile solo sul server).
 */
export function resolveDocsBaseUrl(explicit?: string): string {
  return explicit ?? configuredDocsBaseUrl ?? readPublicEnv() ?? readServerEnv() ?? ""
}

/**
 * @returns boolean - `true` if it is a testing, development or preview environment, `false` if not.
 */
export function isTestingEnvironment(): boolean {
  if (process.env.NODE_ENV === "development") return true
  if (process.env.VERCEL_ENV === "preview") return true
  return false
}

/**
 * Throws warnings and errors. See example to understand why it is useful.
 * @param componentName string? - The name of the component. If undefined will state a generic "a component". Per non ripeterlo a ogni chiamata, usare `createWarnings` una volta per file.
 * @param ignoreWarnings boolean? - If true it silences the warnings. Useful if you want to deploy to production, because in the deploy phase it won't build if the warning is active.
 * @param id DesignRuleCode | DesignRuleCuid? - Il riferimento alla regola: di norma il CUID (stabile, mostrato in documentazione), in alternativa il codice `VIRGO-DSxxx`. Il messaggio include testo e link alla documentazione.
 * @param detail string? - Dettaglio del caso concreto (valori ricevuti, cosa ci si aspettava). Con `id` finisce dentro il messaggio formattato, senza `id` segue il nome del componente.
 * @param docsBaseUrl string? - Override per questa chiamata; default: `resolveDocsBaseUrl()`.
 */
export function generateWarnings({
  componentName,
  ignoreWarnings,
  id,
  detail,
  docsBaseUrl,
}: {
  componentName?: string
  ignoreWarnings?: boolean
  id?: DesignRuleCode | DesignRuleCuid
  detail?: string
  docsBaseUrl?: string
}) {
  if (!ignoreWarnings) {
    const name = componentName ? `"${componentName}"` : "a component"
    const body = id
      ? formatDesignRule(id, {
          componentName,
          detail: detail,
          docsBaseUrl,
        })
      : `You're using ${name} wrong: ${detail}.`
    if (isTestingEnvironment()) {
      console.warn(
        `${body} If it is intentional pass \`ignoreWarnings\` as a prop to ${name} to silence this warning.`,
      )
    } else {
      throw new Error(
        `${body} Deploy to production is protected against it. If it is intentional pass \`ignoreWarnings\` as a prop to ${name}.`,
      )
    }
  }
}

/**
 * Lega il nome del componente una volta sola per file e restituisce un
 * `warn` che prende solo codice e dettaglio: il nome non si ripete più a
 * ogni chiamata.
 *
 * Una rilevazione davvero automatica non è affidabile — JS non offre
 * introspezione del chiamante (`arguments.caller` è vietato in strict mode e
 * gli stack trace sono minificati in produzione) — quindi il nome resta
 * esplicito, ma scritto in un punto solo.
 *
 * ```tsx
 * const warn = createWarnings("Section")
 *
 * export function Section({ children, ignoreWarnings }: SectionProps) {
 *   if (children == undefined) {
 *     warn({ id: "cmvapcoky00002v6qa1ppftgr", ignoreWarnings })
 *   }
 * }
 * ```
 */
export function createWarnings(
  componentName: string,
  defaults?: { ignoreWarnings?: boolean; docsBaseUrl?: string },
): (options: {
  id?: DesignRuleCode | DesignRuleCuid
  detail?: string
  ignoreWarnings?: boolean
  docsBaseUrl?: string
}) => void {
  return function warn(options) {
    generateWarnings({
      componentName,
      id: options.id,
      detail: options.detail,
      ignoreWarnings: options.ignoreWarnings ?? defaults?.ignoreWarnings,
      docsBaseUrl: options.docsBaseUrl ?? defaults?.docsBaseUrl,
    })
  }
}

// ----- END OF HELPERS ----------------------------------------------------------

/**
 * Codici di errore del design system, in un pacchetto dedicato invece che
 * sparsi nei singoli package (`ui`, `icons`, ...): il codice resta stabile
 * anche se la regola viene applicata da un componente diverso, e la
 * documentazione (`apps/test/app/errors/[category]`) li legge da qui invece
 * che da una lista tenuta a mano.
 *
 * Formato: `VIRGO-DS` + tre cifre. La cifra delle centinaia è la categoria,
 * le altre due identificano la regola dentro la categoria (`201`, `202`, ...
 * stanno tutti nella pagina `200`).
 */
export const ERROR_CATEGORIES = {
  "100": {
    title: "Violazioni generiche",
    description:
      "Uso scorretto del componente che non rientra nelle categorie sotto: props mancanti, fallback attivi, configurazioni non valide.",
  },
  "200": {
    title: "Violazioni di stile",
    description:
      "Colori, misure o varianti fuori dai token del design system: il componente funziona ma non ha l'aspetto previsto.",
  },
  "300": {
    title: "Violazioni di parametri",
    description: "I parametri passati sono sbagliati per qualche motivo.",
  },
  "400": {
    title: "Riservata",
    description: "Intervallo riservato per usi futuri, nessun codice registrato.",
  },
  "500": {
    title: "Riservata",
    description: "Intervallo riservato per usi futuri, nessun codice registrato.",
  },
  "600": {
    title: "Riservata",
    description: "Intervallo riservato per usi futuri, nessun codice registrato.",
  },
} as const

/** La centinaia del codice (`100`, `200`, ...): è lo slug della pagina che lo documenta. */
export type ErrorCategory = keyof typeof ERROR_CATEGORIES

export type DesignRule = {
  /**
   * CUID stabile della regola: è ciò che si passa nelle chiamate
   * (`warn({ id })`). Resta fermo anche se il codice `VIRGO-DSxxx` dovesse
   * cambiare in futuro, ed è ciò che la documentazione mostra per ogni errore.
   */
  cuid: string
  /** Frase breve, in inglese: è ciò che si legge in console. */
  message: string
  /**
   * Path relativo della pagina che documenta la regola, senza anchor
   * (es. `/errors/300`): l'anchor del singolo codice la aggiunge
   * `designRuleDocsUrl`.
   */
  docs: string
  /** La centinaia del codice, ridondante ma utile per raggruppare senza parsare stringhe. */
  category: ErrorCategory
}

export const DESIGN_RULES = {
  "VIRGO-DS101": {
    cuid: "cmvapcoky00002v6qa1ppftgr",
    message: "Incorrect usage.",
    docs: "/errors/100",
    category: "100",
  },
  "VIRGO-DS201": {
    cuid: "cmvape77w00012v6qwge8eqbr",
    message: "Color violation.",
    docs: "/errors/200",
    category: "200",
  },
  "VIRGO-DS301": {
    cuid: "cmvapec5d00022v6q5ja8ue2c",
    message: "Number of children violation.",
    docs: "/errors/300",
    category: "300",
  },
  "VIRGO-DS302": {
    cuid: "cmvatynws00032v6qn4204xem",
    message: "Wrong type passed as a prop.",
    docs: "/errors/300",
    category: "300",
  },
  "VIRGO-DS303": {
    cuid: "cmwdk1p3000002v6q5yowd5fu",
    message: "Missing one or more props.",
    docs: "/errors/300",
    category: "300",
  },
  "VIRGO-DS304": {
    cuid: "cmwuumw4y00002v6rkuvfaw84",
    message: "Deprecated prop.",
    docs: "/errors/300",
    category: "300",
  },
} as const satisfies Record<string, DesignRule>

/** Tutti i codici registrati, es. `VIRGO-DS301`. */
export type DesignRuleCode = keyof typeof DESIGN_RULES

/** Tutti i CUID registrati: l'unione dei letterali, quindi autocompletati e controllati. */
export type DesignRuleCuid = (typeof DESIGN_RULES)[DesignRuleCode]["cuid"]

/** Type guard: `true` se la stringa è un codice registrato. */
export function isDesignRuleCode(value: unknown): value is DesignRuleCode {
  return typeof value === "string" && value in DESIGN_RULES
}

/** Type guard: `true` se la stringa è il CUID di una regola registrata. */
export function isDesignRuleCuid(value: unknown): value is DesignRuleCuid {
  return (
    typeof value === "string" &&
    (Object.keys(DESIGN_RULES) as DesignRuleCode[]).some(
      (code) => DESIGN_RULES[code].cuid === value,
    )
  )
}

/**
 * Normalizza un riferimento a regola (codice `VIRGO-DSxxx` o CUID) nel codice:
 * dentro il pacchetto si ragiona sempre per codice, fuori si chiama per CUID.
 * Lancia su riferimenti sconosciuti invece di stampare un messaggio a vuoto.
 */
export function resolveDesignRuleCode(id: DesignRuleCode | DesignRuleCuid): DesignRuleCode {
  if (isDesignRuleCode(id)) return id
  const found = (Object.keys(DESIGN_RULES) as DesignRuleCode[]).find(
    (code) => DESIGN_RULES[code].cuid === id,
  )
  if (!found) {
    throw new Error(
      `[design-rules] Unknown error id: "${id}". Expected a VIRGO-DSxxx code or a registered CUID.`,
    )
  }
  return found
}

/** La categoria di una regola, es. `VIRGO-DS301` -> `300`. Accetta codice o CUID. */
export function errorCategoryOf(id: DesignRuleCode | DesignRuleCuid): ErrorCategory {
  return DESIGN_RULES[resolveDesignRuleCode(id)].category
}

/** Tutti i codici di una categoria, ordinati, es. `200` -> [`VIRGO-DS201`, ...]. */
export function errorCodesIn(category: ErrorCategory): DesignRuleCode[] {
  return (Object.keys(DESIGN_RULES) as DesignRuleCode[])
    .filter((code) => DESIGN_RULES[code].category === category)
    .sort()
}

/**
 * URL (relativo o assoluto) della documentazione di un codice, con anchor:
 * `/errors/300#VIRGO-DS301`. La base è `resolveDocsBaseUrl(docsBaseUrl)`:
 * parametro esplicito, `setDocsBaseUrl()`, `NEXT_PUBLIC_DOCS_BASE_URL`,
 * legacy `BASE_DOMAIN`, altrimenti link relativo.
 */
export function designRuleDocsUrl(
  id: DesignRuleCode | DesignRuleCuid,
  docsBaseUrl?: string,
): string {
  const code = resolveDesignRuleCode(id)
  const base = resolveDocsBaseUrl(docsBaseUrl)
  const path = DESIGN_RULES[code].docs
  return `${base.replace(/\/$/, "")}${path}#${code}`
}

/**
 * Riga unica da stampare in console o lanciare come `Error`: il codice per
 * primo (è ciò che si cerca), poi il messaggio del registry, poi il contesto.
 *
 * ```ts
 * formatDesignRule("cmvapec5d00022v6q5ja8ue2c", { componentName: "Section", detail: "3 children, max 2" })
 * // '[VIRGO-DS301] Number of children violation. Component: "Section". 3 children, max 2 Docs: /errors/300#VIRGO-DS301'
 * ```
 */
export function formatDesignRule(
  id: DesignRuleCode | DesignRuleCuid,
  options?: {
    componentName?: string
    /** Dettaglio del caso concreto: valori ricevuti, cosa ci si aspettava. */
    detail?: string
    docsBaseUrl?: string
  },
): string {
  const code = resolveDesignRuleCode(id)
  const rule = DESIGN_RULES[code]
  const message = rule.message.replace(/\.+$/, "")
  const component = options?.componentName ? ` Component: "${options.componentName}".` : ""
  const detail = options?.detail ? ` ${options.detail}` : ""
  return `[${code}] ${message}.${component}${detail} Docs: ${designRuleDocsUrl(code, options?.docsBaseUrl)}`
}
