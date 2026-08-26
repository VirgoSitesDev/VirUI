/**
 * @copyright © 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

/**
 * @review - 2026-07-30
 * File unico dei tipi e delle enum TypeScript del package UI. Prima erano
 * sparsi accanto ai componenti che li usavano: la stessa forma veniva
 * ridichiarata in più moduli (PreviewFile/GeneratedFile) e due enum diverse
 * avevano lo stesso nome (`Direction` in icon.tsx e in chat-message-box.tsx),
 * cosa che rendeva impossibile importarle nello stesso file senza alias.
 *
 * Cosa NON sta qui: le props dei componenti React (`*Props`), che restano
 * accanto al componente che renderizzano — sono parte della sua firma, non
 * del vocabolario condiviso.
 *
 * Confini del monorepo: questo package NON dipende dalle app, quindi i tipi
 * di dominio di Wezy (preventivi, agenti, stato del guscio) vivono in
 * apps/wezy/lib/types.ts, che importa da qui quando serve — mai il contrario.
 *
 * Due rinomine obbligate dal consolidamento, entrambe propagate ai chiamanti:
 * - `Direction` (icon.tsx)            → `IconDirection`
 * - `Direction` (chat-message-box.tsx) → `MessageDirection`
 */

import type { ReactNode } from "react"
import type { WorkBook } from "xlsx"

// ==============================================================
// ========================== LAYOUT ============================
// ==============================================================

/**
 * Used in: `packages/ui/src/lib/grid.ts`
 * Description: `indice di colonna/ampiezza valido nella griglia virtuale a 5 colonne su cui sono allineati header, sidebar e pagine.`
 */
export type GridCol = 1 | 2 | 3 | 4 | 5

/**
 * Used in: `packages/ui/src/blocks/header.tsx`, `apps/wezy/app/(app)/shell/navigation.ts`, `apps/wezy/app/(app)/shell/app-header.tsx`
 * Description: `enum (const object) delle sezioni dell'Header. È un valore a runtime — i box dell'Header e il registro di navigazione dell'app si confrontano con le sue voci — quindi non può essere un semplice type.`
 */
export const Section = {
    personalAccess: "personalAccess",
    companyAccess: "companyAccess",
    workSelection: "workSelection",
    menu: "menu",
    workspace: {
        resources: "workspace.resources",
        chat: "workspace.chat",
    },
    profile: "profile",
} as const

/**
 * Used in: `packages/ui/src/lib/types.ts` (solo per derivare `Section`)
 * Description: `unione di tutti i valori "foglia" di un oggetto annidato: serve a trasformare il const object Section in una unione di stringhe.`
 */
type Leaves<T> = T extends string ? T : { [K in keyof T]: Leaves<T[K]> }[keyof T]

/**
 * Used in: `packages/ui/src/blocks/header.tsx`, `apps/wezy/app/(app)/shell/navigation.ts`, `apps/wezy/app/(app)/shell/app-header.tsx`
 * Description: `unione dei valori di Section ("personalAccess" | … | "workspace.chat"): identifica la sezione attiva dell'Header.`
 */
export type Section = Leaves<typeof Section>

/**
 * Used in: `packages/ui/src/blocks/header.tsx`
 * Description: `stato di rendering di un singolo box dell'Header: decide se il box è quello attivo, se è espanso, ridotto a icona, disabilitato o non renderizzato affatto.`
 */
export enum SectionState {
    active,
    expanded,
    compact,
    disabled,
    hidden,
}

// ==============================================================
// =========================== ICONE ============================
// ==============================================================

/**
 * Used in: `packages/ui/src/components/icon.tsx`, `packages/ui/src/components/notched-button.tsx`
 * Description: `orientamento a 8 punti (cardinali + diagonali) di un'icona direzionale, es. la freccia di <External>. Era `Direction` in icon.tsx: rinominata perché collideva con la Direction dei messaggi di chat.`
 */
export enum IconDirection {
    r,
    tr,
    t,
    tl,
    l,
    br,
    b,
    bl,
}

/**
 * Used in: `packages/ui/src/components/icon.tsx`, `apps/wezy/app/(auth)/sign-in/page.tsx`, `apps/wezy/app/(auth)/company-sign-in/page.tsx`
 * Description: `variante cromatica del logo Wezy (colore pieno o grigio, su fondo chiaro o scuro).`
 */
export enum WezyIcon {
    default,
    defaultLight,
    gray,
    grayLight,
}

/**
 * Used in: `packages/ui/src/components/notched-button.tsx`, `packages/ui/src/index.tsx`, `apps/visualizer/app/page.tsx`
 * Description: `angolo di un NotchedButton su cui applicare il ritaglio a quadrato arrotondato.`
 */
export enum NotchSide {
    tl,
    tr,
    bl,
    br,
}

/**
 * Used in: `packages/ui/src/components/notched-button.tsx`
 * Description: `lato del quadrato ritagliato per ogni angolo del NotchedButton, in px. 0 = angolo pieno.`
 */
export type NotchSizes = Record<NotchSide, number>

// ==============================================================
// ============================ FILE ============================
// ==============================================================

/**
 * Used in: `packages/ui/src/components/sidebarItem.tsx`, `packages/ui/src/blocks/sidebar.tsx`
 * Description: `servizio che ospita un file, per scegliere l'icona da mostrare accanto al titolo. Rispecchia l'enum FileProvider di schema.prisma.`
 */
export enum FileProviderEnum {
    googleDrive,
    googleDocs,
    googleSheets,
    googleSlides,
    googleForms,
    dropbox,
    oneDrive,
    /**
     * @review - 2026-07-09
     * File generati internamente da Wezy (per ora i PDF dei preventivi):
     * non hanno un provider esterno, servono per i riferimenti della
     * conversazione e per la preview.
     */
    pdf,
}

/**
 * Used in: `packages/ui/src/lib/types.ts` (contratto pubblico del package)
 * Description: `wrapper minimo per un valore di FileProviderEnum, dove serve passarlo come proprietà di un oggetto.`
 */
export type FileProvider = {
    provider: FileProviderEnum
}

/**
 * Used in: `packages/ui/src/lib/file-kind.ts`, `packages/ui/src/components/viewers/file-view.tsx`, `packages/ui/src/components/viewers/unsupported-view.tsx`
 * Description: `categoria di file che la preview sa renderizzare: decide quale viewer montare. "unsupported" è la categoria esplicita per cui resta solo il download.`
 */
export type FileKind =
    | "pdf"
    | "image"
    | "docx"
    | "sheet"
    | "slides"
    | "markdown"
    | "text"
    | "embed"
    | "unsupported";

/**
 * Used in: `packages/ui/src/lib/file-kind.ts`, `packages/ui/src/components/viewers/file-view.tsx`
 * Description: `contratto minimo che la risoluzione del tipo conosce di un file (URL più i suggerimenti opzionali mimeType/provider). Sottoinsieme di PreviewFile.`
 */
export type PreviewSource = {
    url: string
    title?: string
    /** Content-Type dichiarato dal server, quando disponibile. */
    mimeType?: string | null
    /** Valore dell'enum Prisma FileProvider, come stringa (la UI non importa il client Prisma). */
    provider?: string | null
}

/**
 * Used in: `packages/ui/src/lib/file-kind.ts`, `packages/ui/src/components/viewers/file-view.tsx`
 * Description: `esito della risoluzione del tipo di un file: la categoria scelta, l'URL di embed ricostruito (solo per i documenti Google) e l'estensione normalizzata.`
 */
export type ResolvedPreview = {
    kind: FileKind
    /** Valorizzato solo per kind "embed": URL ricostruito, sicuro come src dell'iframe. */
    embedUrl?: string
    /** Estensione normalizzata senza punto, quando deducibile. */
    extension?: string
}

/**
 * Used in: `packages/ui/src/blocks/preview.tsx`, `packages/ui/src/blocks/chat.tsx`, `apps/wezy/app/(app)/workspace-state.tsx`, `apps/wezy/lib/references.ts`, `apps/wezy/lib/ai/tools/utils.ts`
 * Description: `un file che attraversa il confine server → UI: riferimenti della sidebar, file generati dai tool AI, file aperti nella preview. È il contratto wire unico di tutta l'app.`
 *
 * @review - 2026-07-30
 * Deduplicazione: questa stessa forma era ridichiarata cinque volte con nomi
 * diversi — `PreviewFile` (blocks/preview.tsx), `GeneratedFile`
 * (blocks/chat.tsx), `WorkspaceFile` (workspace-state.tsx), `ReferenceFile`
 * (lib/references.ts) e di nuovo `PreviewFile` (lib/ai/tools/utils.ts, senza
 * `provider`). Erano già andate fuori sincrono una volta: `mimeType` e
 * `provider`, aggiunti per la preview multiformato, non erano arrivati su
 * tutte. Ora la definizione è una sola e gli altri nomi sono alias in
 * apps/wezy/lib/types.ts, così i punti d'uso restano leggibili nel loro
 * contesto senza poter divergere.
 */
export type PreviewFile = {
    id: string
    title: string
    url: string
    /**
     * @review - 2026-07-22
     * Suggerimenti sul tipo, entrambi opzionali: quando ci sono evitano di
     * indovinare dal nome del file. `mimeType` è il Content-Type dichiarato dal
     * server, `provider` il valore dell'enum Prisma FileProvider per i file che
     * vivono su un servizio esterno (Drive, OneDrive, Dropbox).
     */
    mimeType?: string
    provider?: string
    /**
     * @review - 2026-08-10
     * Data del file in formato ISO (stringa: attraversa JSON, quindi un `Date`
     * qui sarebbe una bugia già dopo il primo fetch). Opzionale perché non ogni
     * sorgente ce l'ha: i file sfogliati nei provider esterni arrivano da
     * `ProviderNode`, che non porta date. L'intestazione della preview la
     * mostra solo quando c'è — prima stampava un letterale "11/09/2001".
     */
    createdAt?: string
}

/**
 * Used in: `packages/ui/src/components/viewers/viewer-shell.tsx`
 * Description: `stato del caricamento asincrono di un viewer: dato risolto, avanzamento, errore e flag "file su altra origine" (per cui la UI offre il link al provider invece di un messaggio d'errore secco).`
 */
export type AsyncViewerState<T> = {
    data?: T
    loading: boolean
    error: string | null
    /** true quando il file non è servito dalla nostra origine: la UI offre il link al provider. */
    external: boolean
};

/**
 * Used in: `packages/ui/src/components/viewers/sheet-view.tsx`
 * Description: `workbook SheetJS caricato più il riferimento al modulo xlsx già importato, così cambiare foglio non ri-esegue l'import dinamico.`
 */
export type SheetData = {
    workbook: WorkBook
    /** Riferimento al modulo già caricato: la conversione dei fogli successivi non ri-importa. */
    utils: typeof import("xlsx")["utils"]
};

// ==============================================================
// ============================ CHAT ============================
// ==============================================================

/**
 * Used in: `packages/ui/src/components/chat-message-box.tsx`, `packages/ui/src/blocks/chat.tsx`, `packages/ui/src/index.tsx`, `apps/wezy/app/chat/page.tsx`, `apps/visualizer/app/page.tsx`, `apps/visualizer/app/chat/page.tsx`
 * Description: `verso di un messaggio in chat: inviato dall'utente o ricevuto dall'agente. Decide allineamento e sfondo della riga. Era `Direction` in chat-message-box.tsx: rinominata perché collideva con la Direction delle icone.`
 */
export enum MessageDirection {
    sent,
    received,
}

/**
 * Used in: `packages/ui/src/components/chat-message-box.tsx`
 * Description: `contenuto di una riga di chat: testo Markdown e/o un allegato React. Almeno uno dei due, mai nessuno.`
 */
export type MessageContent =
    | {text: string; attachment?: ReactNode}
    | {text?: string; attachment?: ReactNode}

/**
 * Used in: `packages/ui/src/components/chat-input.tsx`
 * Description: `risposte pre-compilate offerte sotto una domanda dell'agente: bottoni di testo oppure nodi React custom — le due forme si escludono a vicenda.`
 *
 * @review - 2026-08-05
 * Rimossa la variante `inputAnswersFieldNames` (form a più campi in una sola
 * domanda). Il paradigma è una domanda alla volta: più dati = più domande in
 * sequenza, ognuna con il suo campo. Il tipo lato server è
 * `BufferedQuestion` in apps/wezy/lib/types.ts — che non ha `ReactAnswer`,
 * perché i nodi React non attraversano il confine server→UI.
 */
export type SuggestedAnswers =
    | { textAnswers: string[]; ReactAnswer?: never }
    | { textAnswers?: never; ReactAnswer: ReactNode[] }

/**
 * Used in: `packages/ui/src/components/chat-input.tsx`, `packages/ui/src/blocks/chat.tsx`
 * Description: `le domande che ChatInput sta presentando all'utente, una alla volta, raccolte dallo stream mentre l'agente le formula.`
 *
 * @review - 2026-08-05
 * Non è più il payload del solo presentQuestionsTool: la lista si popola
 * progressivamente dagli output dei singoli askQuestionTool, quindi può
 * CRESCERE tra un render e l'altro mentre lo stream arriva.
 * `complete` distingue i due momenti: finché è false possono arrivarne altre e
 * ChatInput, esaurite quelle note, resta in attesa invece di inviare; quando
 * diventa true (presentQuestionsTool ha chiuso il gruppo, oppure lo stream è
 * finito) le risposte raccolte vengono inviate insieme.
 */
export interface MultiQuestionState {
    questions: Array<{
        question: string
        placeholder?: string
        suggestedAnswers?: SuggestedAnswers
    }>
    /** false = l'agente può ancora aggiungere domande a questo gruppo. */
    complete?: boolean
}

/**
 * Used in: `packages/ui/src/blocks/chat.tsx`, `apps/wezy/lib/utils.ts`, `apps/wezy/lib/agent-status.ts`, `apps/wezy/app/(app)/page.tsx`
 * Description: `evento di stato di un agente, streammato dal server come data part transient `data-agent-status` e tradotto in una scritta nell'header. È il contratto del wire format tra server e UI.`
 *
 * @review - 2026-07-09
 * `agent` è il nome del (sotto-)agente, `phase` il suo stato:
 * - start:    l'agente ha ricevuto il compito e sta partendo
 * - tool:     l'agente sta chiamando il tool `tool`
 * - thinking: l'agente ha ricevuto il risultato di `tool` e sta ragionando
 * - done:     l'agente ha completato il compito
 * - error:    il tool `tool` è fallito, oppure l'agente è crashato (senza tool)
 * Il server lo importa con `import type` (erased a compile time, quindi
 * nessun problema col "use client" dei moduli che lo dichiaravano prima).
 */
export type AgentStatusEvent = {
    agent: string
    phase: "start" | "tool" | "thinking" | "done" | "error"
    tool?: string
}

// ==============================================================
// ========================== SIDEBAR ===========================
// ==============================================================

/**
 * Used in: `packages/ui/src/blocks/sidebar.tsx`, `apps/wezy/app/actions.ts`, `apps/wezy/app/(app)/chat-state.tsx`
 * Description: `voce della cronologia conversazioni nella sidebar. `name` è nullable perché il titolo viene generato dall'agente solo a fine primo scambio.`
 */
export type ChatHistory = {
    id: string
    name: string | null
}

/**
 * Used in: `packages/ui/src/blocks/sidebar.tsx`
 * Description: `riferimento mostrato nella sidebar (file generati dai tool AI, es. i PDF dei preventivi). L'id del Draggable è "genfile:<id>", così i droppable (preview, cestino) distinguono i file generati dagli altri draggable.`
 */
export type SidebarReference = {
    id: string
    title: string
    /**
     * @review - 2026-08-04
     * Valore dell'enum Prisma FileProvider come stringa, per scegliere l'icona
     * della riga. Opzionale: i preventivi generati non hanno provider esterno.
     * Il campo esiste già su PreviewFile, che è ciò che l'app passa qui.
     */
    provider?: string
    /**
     * @review - 2026-08-04
     * Content-Type del file, per scegliere l'icona di TIPO quando il provider
     * esterno non c'è — cioè per tutto ciò che sta nel bucket. Anche questo
     * esiste già su PreviewFile: la sidebar riceve quegli stessi oggetti.
     */
    mimeType?: string
    /**
     * @review - 2026-08-10
     * Riga OTTIMISTICA: il file è stato appena trascinato in sidebar e il
     * server non ha ancora confermato l'import. Esiste solo nello stato del
     * client — nessuna risposta del server la valorizza — e la sidebar la
     * disegna non trascinabile e pulsante finché non viene sostituita dal
     * riferimento vero (o tolta, se l'import fallisce).
     */
    pending?: boolean
}

/**
 * Used in: `packages/ui/src/blocks/sidebar.tsx`, `apps/wezy/app/(app)/shell/app-sidebar.tsx`
 * Description: `voce del WeDo mostrata nella card della sidebar, allineata al model WeDoVoice di schema.prisma (il model WeDo è il contenitore, uno per employee, con relazione `voices`).`
 *
 * @review - 2026-07-30
 * `dueDate` è un `Date`: attraversa il confine server→client come Date solo
 * se le voci arrivano da un Server Component (l'RSC payload serializza i Date
 * nativamente). Se in futuro passassero da una route handler in JSON, qui
 * arriverebbe una stringa e le `toLocale*` esploderebbero: in quel caso
 * reidratare con `new Date(...)` nel punto di fetch, non allargare il tipo.
 */
/**
 * @review - 2026-08-10
 * `description` è arrivata con la preview di una task (blocks/task-preview.tsx),
 * che mostra titolo e descrizione come fa la scheda di un lavoro. Non è
 * opzionale e non è nullable perché non lo è nemmeno a DB (`@default("")`), ed è
 * la stessa ragione per cui la bozza di un lavoro tiene "" al posto di null: un
 * campo di testo controllato non può diventare non controllato a metà vita.
 */
export type WeDoVoice = {
    id: string
    title: string
    description: string
    dueDate: Date
    confirmed: boolean
}
