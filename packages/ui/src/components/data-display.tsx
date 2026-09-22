import { cl } from "../lib/utils"

export interface DataDisplayProps {
  label: string
  data: string | number
  type?: "inline" | "columned"
  className?: string
  optional?: boolean
}

/**
 * Component to show data with a label
 * @param label string
 * @param data string | number
 * @param type `"inline" | "columned"`? - layout, default `"columned"`
 * @param className string?
 * @param optional boolean? - renders only if data is present
 * @returns `React.ReactNode`
 */

/**
 * @review - 2026-09-07
 * `optional` esce con un `return null` invece che dentro il JSX: scritto come
 * `{optional == false || (optional && data && <div/>)}` il caso NORMALE
 * (`optional` assente, quindi `false`) faceva corto-circuitare l'`||` sul
 * valore `true`, e React non disegna nulla per un booleano — la riga spariva
 * sempre, tranne quando era opzionale e piena.
 *
 * Il test è su `data.toString().trim()` e non su `data`: questi campi arrivano
 * dai form e da VIES come stringa vuota o di soli spazi più spesso che come
 * `null` (una riga col valore invisibile è peggio di una riga assente), e un
 * `data` numerico 0 è un dato PRESENTE che un semplice `data &&` scarterebbe.
 */
export function DataDisplay({
  label,
  data,
  type = "columned",
  className,
  optional = false,
}: DataDisplayProps) {
  if (optional && !data?.toString().trim()) return null

  return (
    <div
      className={cl(
        `flex ${type == "inline" ? "flex-row items-center" : "flex-col justify-center"} gap-[12px] w-full h-fit p-0`,
        className,
      )}
    >
      <p className="font-ibm-plex-sans font-regular text-[14px]/[14px] text-virgo-gray/[60%]">
        {label}
      </p>
      <p className="font-ibm-plex-sans font-regular text-[15px]/[15px] text-virgo-gray">
        {data.toString()}
      </p>
    </div>
  )
}
