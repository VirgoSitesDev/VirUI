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

import { MouseEventHandler } from "react"

export interface SocialAccessProps {
    providerName: string
    icon: React.ReactElement
    onClick: MouseEventHandler
    className?: string
}

/**
 * Bottone di login/registrazione con provider social (es. "Continua con Google").
 *
 * @param providerName string - nome mostrato nell'etichetta "Continua con {providerName}"
 * @param icon `React.ReactElement` - icona del provider, renderizzata a sinistra del testo
 * @param onClick `MouseEventHandler` - handler del click
 * @param className string? - classNames aggiunte al div interno
 * @returns `React.ReactNode`
 *
 * @example <SocialAccess providerName="Google" icon={<Google />} onClick={handleGoogleLogin} />
 */
export function SocialAccess({providerName, icon, onClick, className}: SocialAccessProps) {
    return(
        <button onClick={onClick}>
            <div className={`flex flex-row w-full h-fit items-center justify-center gap-[10px] px-[14px] py-[12px] bg-white hover:bg-virgo-gray-140 scale-[1] hover:scale-[0.99] antialiased will-change-transform transition duration-400 ease-in-out inset-ring-1 hover:inset-ring-2 inset-ring-virgo-gray/[8%] rounded-[10px] cursor-pointer ${className}`}>
                {icon}
                <div className="flex flex-row w-fit h-full gap-[8px] items-center px-0 py-[7px]">
                    <p className="font-ibm-plex-sans font-semibold text-[15px]/[15px]">Continua con {providerName}</p>
                </div>
            </div>
        </button>
    )
}