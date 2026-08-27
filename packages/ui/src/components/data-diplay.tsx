import { cl } from "../lib/utils"

export interface DataDisplayProps {
    label: string
    data: string | number
    type?: "inline" | "columned"
    className?: string
}

/**
 * Component to show data with a label
 * @param label string
 * @param data string | number
 * @param type `"inline" | "columned"`? - layout, default `"columned"`
 * @param className string?
 * @returns `React.ReactNode`
 */
export function DataDisplay({label, data, type = "columned", className}: DataDisplayProps) {
    return (
        <div className={cl(`flex ${type == "inline"? "flex-row items-center" : "flex-col justify-center"} gap-[12px] w-full h-fit p-0`, className)}>
            <p className="font-ibm-plex-sans font-regular text-[14px]/[14px] text-virgo-gray/[60%]">{label}</p>
            <p className="font-ibm-plex-sans font-regular text-[15px]/[15px] text-virgo-gray">{data.toString()}</p>
        </div>
    )
}