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
 * La classificazione delle icone, tenuta nel pacchetto e non nella
 * documentazione: è una decisione di prodotto — quali icone si possono
 * ricolorare, quali no, quali rappresentano un marchio altrui — e chi la
 * consulta non è solo il sito delle docs.
 *
 * I tre gruppi non sono estetici, sono regole d'uso diverse:
 *
 * - `gui` — icone dell'interfaccia. Disegnate sulla griglia del design system,
 *   ereditano dimensione e colore dal contesto: si ricolorano liberamente.
 * - `branding` — marchi di terzi (Google, Microsoft, Dropbox…) e i marchi
 *   propri. NON si ricolorano né si deformano: un logo alterato è un logo
 *   sbagliato, e per quelli altrui è anche una questione di linee guida del
 *   proprietario.
 * - `misc` — tutto ciò che non è né l'una né l'altra: stati, illustrazioni,
 *   avatar di ripiego.
 */
export type IconCategory = "gui" | "branding" | "misc"

/**
 * Le icone che non compaiono qui finiscono in `misc`: la mappa elenca le
 * eccezioni, non tutto. Così un'icona nuova non rompe niente — al più
 * si documenta nel gruppo generico finché non la si classifica.
 */
const CATEGORIES: Record<string, IconCategory> = {
    // ─── gui ──────────────────────────────────────────────────────────────
    Search: "gui",
    Alert: "gui",
    PlusIcon: "gui",
    External: "gui",
    Modify: "gui",
    ModifyPic: "gui",
    Stop: "gui",
    MessageAskingIcon: "gui",
    ToolIcon: "gui",
    CustomSendIcon: "gui",
    SidebarTriggerIcon: "gui",
    ChatToolIcon: "gui",
    Lock: "gui",
    Check: "gui",
    Menu: "gui",
    CloseIcon: "gui",
    ChevronRight: "gui",

    // ─── branding ─────────────────────────────────────────────────────────
    // Marchi propri.
    Wezy: "branding",
    VirgoExtended: "branding",
    // Marchi di terzi: si usano come sono.
    Onedrive: "branding",
    GoogleDrive: "branding",
    GoogleDocs: "branding",
    GoogleSlides: "branding",
    GoogleSheets: "branding",
    GoogleForms: "branding",
    Dropbox: "branding",
    Google: "branding",
    Gmail: "branding",
    Microsoft: "branding",
    Excel: "branding",
    Word: "branding",
    Pdf: "branding",
    Apple: "branding",

    // ─── misc ─────────────────────────────────────────────────────────────
    // Stati e ruoli: hanno una variante attiva/inattiva invece di un colore
    // libero, quindi non stanno con le icone d'interfaccia.
    PersonalAccess: "misc",
    CompanyAccess: "misc",
    WorkSelection: "misc",
    ResourceManager: "misc",
    Project: "misc",
    Team: "misc",
    // Avatar di ripiego: disegnano il proprio cerchio, sono illustrazioni.
    Profile: "misc",
    ProfileSecondary: "misc",
    Company: "misc",
    Work: "misc",
    PrivateServer: "misc",
}

/** La categoria di un'icona; `misc` per quelle non classificate. */
export function iconCategory(name: string): IconCategory {
    return CATEGORIES[name] ?? "misc"
}

/** Etichette e descrizioni dei tre gruppi, per chi li presenta a schermo. */
export const ICON_CATEGORIES: Record<
    IconCategory,
    { label: string; description: string }
> = {
    gui: {
        label: "gui",
        description:
            "Icone dell'interfaccia: ereditano dimensione e colore dal contesto e si ricolorano liberamente.",
    },
    branding: {
        label: "branding",
        description:
            "Marchi propri e di terzi. Si usano come sono: non si ricolorano né si deformano.",
    },
    misc: {
        label: "misc",
        description:
            "Stati, ruoli e illustrazioni di ripiego: hanno varianti proprie invece di un colore libero.",
    },
}
