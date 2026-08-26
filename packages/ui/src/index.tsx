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

export { Button } from "./components/button";
export { Chat } from "./blocks/chat"
/**
 * @review - 2026-07-30
 * Tipi ed enum passano dal file unico lib/types.ts. `Direction` (sent/received)
 * si chiama ora `MessageDirection`: il nome collideva con l'enum a 8 punti
 * delle icone, e in un file solo le due non potevano coesistere.
 */
export { MessageDirection, NotchSide } from "./lib/types"
/**
 * @review - 2026-07-28
 * NotchedButton esisteva solo come modulo (`@packages/ui/components/notched-button`,
 * com'è importato dal visualizer) ma non passava da questo barrel: importarlo da
 * "@packages/ui" — come fa work/page.tsx — dava errore di export mancante.
 * Riesporto anche NotchSide, perché senza l'enum non si possono valorizzare
 * `notchSides` e `arrowSide` dal lato consumer.
 */
export { NotchedButton } from "./components/notched-button"