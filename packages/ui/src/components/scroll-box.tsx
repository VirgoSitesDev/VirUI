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

export interface ScrollBoxProps {
    direction?: string
    children: React.ReactNode
    className?: string
    hideScrollBar?: boolean
}

export function ScrollBox({children, direction = "vertical", className, hideScrollBar}: ScrollBoxProps) {
    return (
        <div className={`flex-1 min-h-0 ${direction == "horizntal" ? "overflow-x-auto" : "overflow-y-auto"} ${hideScrollBar ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""} ${className}`}>
            {children}
        </div>
    )
}