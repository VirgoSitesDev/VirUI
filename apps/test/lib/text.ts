/**
 * Le due trasformazioni di nome usate ovunque: stanno qui e non in
 * `lib/registry.ts` perché servono anche ai componenti client (le briciole
 * dell'header), e il registry importa `node:fs` - trascinarlo nel bundle del
 * browser non compilerebbe nemmeno.
 */

/** "chat-message-box" -> "Chat Message Box" */
export function titleize(slug: string): string {
  return slug
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

/** "CustomSendIcon" -> "custom-send-icon" */
export function kebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
}
