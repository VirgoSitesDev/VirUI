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
    direction?: "vertical" | "horizontal"
    children: React.ReactNode
    className?: string
    hideScrollBar?: boolean
}

/**
 * @param direction `"vertical" | "horizontal"`? - scroll axis, default `"vertical"`
 * @param children React.ReactNode - scrollable content
 * @param className string? - classNames for the scroll container
 * @param hideScrollBar boolean? - when `true` hides the scrollbar while keeping the container scrollable
 * @returns `React.ReactNode`
 */
export function ScrollBox({children, direction = "vertical", className, hideScrollBar}: ScrollBoxProps) {
    return (
        <div className={`flex-1 min-h-0 ${direction == "horizontal" ? "overflow-x-auto" : "overflow-y-auto"} ${hideScrollBar ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""} ${className}`}>
            {children}
        </div>
    )
}