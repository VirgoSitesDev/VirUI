/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */
"use client"

import { useId, type CSSProperties } from "react"
import { IconDirection, WezyIcon } from "./lib/types"
import { createWarnings } from "@virgositesdev/design-rules"

const warn = createWarnings("Icon")

/**
 * @review - 2026-08-10
 * Suffisso UNICO per gli id interni di un'icona (gradienti, mask, filtri,
 * clipPath). Gli id uscivano da Figma cablati nell'SVG - `paint0_radial_1_844`,
 * `mask0_19_1264`, ... - quindi ogni istanza della STESSA icona ne ridichiarava
 * una copia: due Word nella pagina, due elementi con lo stesso id, e
 * `fill="url(#paint0_radial_568_7894)"` che in tutte e due risolve al primo in
 * ordine di documento.
 *
 * Finché le copie restano ferme non si nota niente (sono identiche). Si nota
 * quando una compare o sparisce, ed è esattamente ciò che fa il drag&drop dei
 * file: il trascinamento monta una copia dell'icona nel livello di
 * trascinamento, il rilascio ne monta un'altra nella riga in attesa di import e
 * la toglie a conferma arrivata. Ogni volta il browser deve ri-risolvere quei
 * riferimenti, e nel frattempo le icone dello stesso tipo - tutte quelle di
 * quel mime, in albero e in sidebar - restano senza il loro gradiente e si
 * vedono slavate.
 *
 * `useId` dà un valore stabile fra server e client (niente mismatch di
 * idratazione) e diverso per ogni istanza. Le parentesi uncinate che React ci
 * mette attorno vanno tolte: finiscono dentro `url(#...)`, dove ci si aspetta un
 * frammento, e non è il posto per caratteri non ASCII.
 */
function useIconId() {
  return useId().replace(/[^a-zA-Z0-9]/g, "")
}

export interface IconProps {
  size?: number
  className?: string
  style?: CSSProperties
  active?: boolean
  color?: string
  direction?: IconDirection
  ignoreWarnings?: boolean
}

export function Wezy({
  size = 64,
  className,
  type = WezyIcon.default,
}: IconProps & { type?: WezyIcon }) {
  if (type === undefined) {
    type = WezyIcon.default
  }

  let wrapperColor
  let simbolColor

  switch (type) {
    case WezyIcon.defaultLight:
      wrapperColor = "#f7f7f7"
      simbolColor = "#f20050"
      break
    case WezyIcon.gray:
      wrapperColor = "#f7f7f7"
      simbolColor = "#3c3c3c"
      break
    case WezyIcon.grayLight:
      wrapperColor = "#3c3c3c"
      simbolColor = "#f7f7f7"
      break
    default:
      wrapperColor = "#f20050"
      simbolColor = "#f7f7f7"
      break
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16.0493 0C20.3558 0 23.8467 3.49087 23.8467 7.79736V16.2026C23.8467 20.5091 20.3558 24 16.0493 24H7.79736C3.49087 24 0 20.5091 0 16.2026V7.79845C0 3.49196 3.49087 0 7.79736 0H16.0493Z"
        fill={wrapperColor}
      />
      <path
        d="M13.4644 16.1755H5.06888C4.81331 16.1755 4.60669 15.9689 4.60669 15.7133V14.7335C4.60669 14.4779 4.81331 14.2713 5.06888 14.2713H7.33522C7.59078 14.2713 7.79741 14.0646 7.79741 13.8091V10.1823C7.79741 9.92671 7.59078 9.72009 7.33522 9.72009H5.61263C5.35706 9.72009 5.15044 9.51346 5.15044 9.2579V8.26066C5.15044 8.0051 5.35706 7.79848 5.61263 7.79848H13.4644C13.7199 7.79848 13.9265 7.59185 13.9265 7.33629V5.32333C13.9265 5.06777 14.1332 4.86115 14.3887 4.86115H15.5861C15.8416 4.86115 16.0483 5.06777 16.0483 5.32333V7.33629C16.0483 7.59185 16.2549 7.79848 16.5104 7.79848H18.9399C19.1955 7.79848 19.4021 8.0051 19.4021 8.26066V9.2579C19.4021 9.51346 19.1955 9.72009 18.9399 9.72009H16.5104C16.2549 9.72009 16.0483 9.92671 16.0483 10.1823V13.8091C16.0483 14.0646 16.2549 14.2713 16.5104 14.2713H19.4848C19.7403 14.2713 19.9469 14.4779 19.9469 14.7335V15.7133C19.9469 15.9689 19.7403 16.1755 19.4848 16.1755H16.5104C16.2549 16.1755 16.0483 16.3821 16.0483 16.6377V19.9556C16.0483 20.2112 15.8416 20.4178 15.5861 20.4178H14.3887C14.1332 20.4178 13.9265 20.2112 13.9265 19.9556V16.6377C13.9265 16.3821 13.7199 16.1755 13.4644 16.1755ZM9.88432 10.1812V13.808C9.88432 14.0636 10.0909 14.2702 10.3465 14.2702H13.4839C13.7395 14.2702 13.9461 14.0636 13.9461 13.808V10.1812C13.9461 9.92562 13.7395 9.719 13.4839 9.719H10.3465C10.0909 9.719 9.88432 9.92562 9.88432 10.1812Z"
        fill={simbolColor}
      />
    </svg>
  )
}

export function VirgoExtended({ size = 24 }: IconProps) {
  const width = size ? (70 / 24) * size : 70

  const uid = useIconId()
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 70 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_1043_4089-${uid})`}>
        <path
          d="M36.5492 1.19101V5.35401C36.5492 5.40364 36.5106 5.44224 36.4609 5.44224C31.2172 5.4891 26.9632 9.74033 26.9163 14.973C26.9163 15.0227 26.8777 15.0613 26.8281 15.0613H22.6596C22.61 15.0613 22.5714 15.0199 22.5714 14.973V1.18825C22.5714 1.13862 22.6127 1.10003 22.6596 1.10003H26.8281C26.8777 1.10003 26.9163 1.14138 26.9163 1.18825V4.753C26.9163 4.83019 27.0073 4.86879 27.0652 4.81641C29.5382 2.53089 32.8383 1.12484 36.4609 1.10278C36.5106 1.10278 36.5519 1.14414 36.5519 1.19376L36.5492 1.19101Z"
          fill="#3C3C3C"
        />
        <path
          d="M17.0575 1.09727H21.226C21.2756 1.09727 21.3142 1.13587 21.3142 1.18549V14.9703C21.3142 15.0199 21.2756 15.0585 21.226 15.0585H17.0575C17.0078 15.0585 16.9692 15.0199 16.9692 14.9703V1.18825C16.9692 1.13862 17.0078 1.10003 17.0575 1.10003V1.09727Z"
          fill="#3C3C3C"
        />
        <path
          d="M61.5741 4.33945C59.5174 4.33945 57.8439 6.01017 57.8439 8.0641C57.8439 10.118 59.5174 11.7888 61.5741 11.7888C63.6308 11.7888 65.3042 10.118 65.3042 8.0641C65.3042 6.01017 63.6308 4.33945 61.5741 4.33945ZM61.5741 16.131C57.1216 16.131 53.4989 12.5138 53.4989 8.06686C53.4989 3.61989 57.1216 0 61.5741 0C66.0266 0 69.6492 3.61713 69.6492 8.0641C69.6492 12.5111 66.0266 16.1282 61.5741 16.1282V16.131Z"
          fill="#3C3C3C"
        />
        <path
          d="M44.503 11.8301C42.4049 11.8301 40.6984 10.1263 40.6984 8.03102C40.6984 5.93573 42.4049 4.23193 44.503 4.23193C46.601 4.23193 48.3048 5.93573 48.3048 8.03102C48.3048 10.1263 46.5983 11.8301 44.503 11.8301ZM48.393 0.967692C48.3434 0.967692 48.3048 1.00905 48.3048 1.05591L48.1753 0.986991C47.0504 0.397002 45.7795 0.0882227 44.503 0.0882227C40.1167 0.0882227 36.5492 3.65297 36.5492 8.03102C36.5492 12.4091 40.1167 15.9738 44.503 15.9738C46.4687 15.9738 47.77 15.3232 48.1725 15.0888C48.2304 15.0557 48.3048 15.0971 48.3048 15.166V15.9821C48.3048 18.036 46.703 19.7784 44.6491 19.8556C42.5952 19.9328 40.7949 18.2952 40.7039 16.233C40.7039 16.1861 40.6625 16.1475 40.6157 16.1475H36.6401C36.5905 16.1475 36.5492 16.1889 36.5492 16.2385C36.6457 20.498 40.1167 23.9414 44.3955 23.9993C48.8479 24.0572 52.454 20.3794 52.454 15.9325V1.05591C52.454 1.00629 52.4127 0.967692 52.3658 0.967692H48.393Z"
          fill="#3C3C3C"
        />
        <path
          d="M2.17248 15.0581H0.0882227C0.0385974 15.0581 0 15.0167 0 14.9699V1.18783C0 1.13821 0.0413544 1.09961 0.0882227 1.09961H4.25674C4.30637 1.09961 4.34497 1.14096 4.34497 1.18783V10.3602C4.34497 10.4181 4.40011 10.4595 4.45524 10.4485C8.64031 9.42838 11.7667 5.67065 11.8053 1.19059C11.8053 1.14096 11.8439 1.10237 11.8935 1.10237H16.062C16.1117 1.10237 16.153 1.14372 16.153 1.19335C16.1034 8.84942 9.85337 15.0636 2.17524 15.0636L2.17248 15.0581Z"
          fill="#F20050"
        />
      </g>
      <defs>
        <clipPath id={`clip0_1043_4089-${uid}`}>
          <rect width="69.8823" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Search({ size = 24, className }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_1165_4236-${uid})`}>
        <path
          d="M0 9.80617C0 15.2159 4.4372 19.6123 9.897 19.6123C11.9333 19.6123 13.7918 18.9956 15.3479 17.9471L20.9411 23.489C21.279 23.8414 21.7503 24 22.2305 24C23.2619 24 24 23.2247 24 22.2291C24 21.7445 23.831 21.2952 23.502 20.9604L17.9444 15.4449C19.1004 13.8678 19.794 11.9119 19.794 9.80617C19.794 4.39648 15.3568 0 9.897 0C4.4372 0 0 4.39648 0 9.80617ZM2.53427 9.80617C2.53427 5.77093 5.82438 2.51101 9.897 2.51101C13.9696 2.51101 17.2686 5.77093 17.2686 9.80617C17.2686 13.8414 13.9696 17.1101 9.897 17.1101C5.82438 17.1101 2.53427 13.8414 2.53427 9.80617Z"
          fill="#3C3C3C"
        />
      </g>
      <defs>
        <clipPath id={`clip0_1165_4236-${uid}`}>
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Alert({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0ZM11.1699 14.7617C10.6177 14.7618 10.1699 15.2095 10.1699 15.7617V17.1152C10.1699 17.6675 10.6177 18.1152 11.1699 18.1152H12.5029C13.0552 18.1152 13.5029 17.6675 13.5029 17.1152V15.7617C13.5029 15.2094 13.0552 14.7617 12.5029 14.7617H11.1699ZM11.1699 6.11523C10.6177 6.11528 10.1699 6.56298 10.1699 7.11523V12.7617C10.1699 13.314 10.6177 13.7617 11.1699 13.7617H12.5029C13.0552 13.7617 13.5029 13.314 13.5029 12.7617V7.11523C13.5029 6.56295 13.0552 6.11523 12.5029 6.11523H11.1699Z"
        fill="#EA4335"
      />
    </svg>
  )
}

export function PlusIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12.8604 6C13.4126 6.00009 13.8604 6.44777 13.8604 7V10.3335H17.1934C17.7456 10.3335 18.1933 10.7813 18.1934 11.3335V12.667C18.1934 13.2193 17.7456 13.667 17.1934 13.667H13.8604V17C13.8604 17.5522 13.4126 17.9999 12.8604 18H11.5269C10.9746 18 10.5269 17.5523 10.5269 17V13.667H7.19336C6.64107 13.667 6.19336 13.2193 6.19336 12.667V11.3335C6.19345 10.7813 6.64113 10.3335 7.19336 10.3335H10.5269V7C10.5269 6.44772 10.9746 6 11.5269 6H12.8604Z"
        fill="#FDFDFD"
      />
    </svg>
  )
}

/**
 * @deprecated use `Arrow` instead
 */
export function External({ size = 16, className, direction = IconDirection.tr }: IconProps) {
  return <Arrow size={size} className={className} direction={direction} />
}

export function Arrow({
  size = 16,
  className,
  direction = IconDirection.tr,
  color = "#FDFDFD",
}: IconProps) {
  let rotation
  switch (direction) {
    case IconDirection.tl:
      rotation = 180
      break
    case IconDirection.tr:
      rotation = 270
      break
    case IconDirection.bl:
      rotation = 90
      break
    case IconDirection.br:
      rotation = 0
      break

    case IconDirection.t:
      rotation = 0
      break
    case IconDirection.r:
      rotation = 90
      break
    case IconDirection.b:
      rotation = 180
      break
    case IconDirection.l:
      rotation = 270
      break

    case IconDirection.center:
      break

    default:
      throw new Error(
        'Direction must be one of the following: "t" "tl" "l" "bl" "b" "br" "r" "tr" "center".',
      )
  }

  if (
    direction === IconDirection.tl ||
    direction === IconDirection.tr ||
    direction === IconDirection.bl ||
    direction === IconDirection.br
  ) {
    return (
      <svg
        width={size}
        height={size}
        style={{ transform: `rotate(${rotation}deg)` }}
        className={className}
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11.6094 4.39075C12.4913 3.50886 13.9998 4.13291 14 5.38V12.6007C13.9998 13.3737 13.3727 14.0001 12.5996 14.0001H5.37988C4.13262 14.0001 3.50771 12.4924 4.38965 11.6105L5.87793 10.1212L4.74707 8.99036C4.20039 8.44368 4.20051 7.55761 4.74707 7.01086L7.00976 4.74719C7.55638 4.20087 8.44258 4.20096 8.98925 4.74719L10.1201 5.87903L11.6094 4.39075Z"
          fill={color}
        />
      </svg>
    )
  }

  if (
    direction === IconDirection.t ||
    direction === IconDirection.r ||
    direction === IconDirection.b ||
    direction === IconDirection.l
  ) {
    return (
      <svg
        width={size}
        height={size}
        style={{ transform: `rotate(${rotation}deg)` }}
        className={className}
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2.89387 7.90527C1.64695 7.90489 1.02289 6.39748 1.90461 5.51562L7.01008 0.410156C7.55681 -0.136574 8.44284 -0.136576 8.98957 0.410156L14.095 5.51562C14.9767 6.3976 14.352 7.90527 13.1048 7.90527L10.9993 7.90527L10.9993 9.50488C10.9993 10.278 10.373 10.9052 9.59992 10.9053L6.39973 10.9053C5.62653 10.9053 4.99934 10.2781 4.99934 9.50488L4.99934 7.90527L2.89387 7.90527Z"
          fill={color}
        />
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      style={{ transform: `rotate(${rotation}deg)` }}
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        width="8"
        height="8"
        rx="1.4"
        transform="matrix(-1 0 0 1 11.9999 3.99971)"
        fill={color}
      />
    </svg>
  )
}

export function Modify({ size = 24, className, color = "#FDFDFD" }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_1329_14252-${uid})`}>
        <path
          d="M3 17.2505V21.0005H6.75L17.81 9.94055L14.06 6.19055L3 17.2505ZM20.71 7.04055C21.1 6.65055 21.1 6.02055 20.71 5.63055L18.37 3.29055C17.98 2.90055 17.35 2.90055 16.96 3.29055L15.13 5.12055L18.88 8.87055L20.71 7.04055Z"
          fill={color}
        />
      </g>
      <defs>
        <clipPath id={`clip0_1329_14252-${uid}`}>
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function ModifyPic({ size = 24, className, color = "#3C3C3C" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.2441 11.0928C17.4622 11.0928 17.6494 11.0163 17.8057 10.8633C17.9619 10.707 18.04 10.5182 18.04 10.2969C18.04 10.082 17.9619 9.89648 17.8057 9.74023C17.6494 9.58398 17.4622 9.50586 17.2441 9.50586C17.026 9.50586 16.8389 9.58398 16.6826 9.74023C16.5264 9.89648 16.4482 10.082 16.4482 10.2969C16.4482 10.5182 16.5264 10.707 16.6826 10.8633C16.8389 11.0163 17.026 11.0928 17.2441 11.0928ZM6.27734 18.2998C5.62305 18.2998 5.12663 18.1322 4.78809 17.7969C4.4528 17.4648 4.28516 16.9749 4.28516 16.3271V9.71094C4.28516 9.06315 4.4528 8.57324 4.78809 8.24121C5.12663 7.90592 5.62305 7.73828 6.27734 7.73828H7.94727C8.11328 7.73828 8.24674 7.72689 8.34766 7.7041C8.45182 7.68132 8.54622 7.64062 8.63086 7.58203C8.71549 7.52344 8.80664 7.44043 8.9043 7.33301L9.41699 6.77637C9.52767 6.65918 9.6416 6.56315 9.75879 6.48828C9.87598 6.41341 10.0078 6.35807 10.1543 6.32227C10.304 6.28646 10.4847 6.26855 10.6963 6.26855H13.2402C13.4518 6.26855 13.6325 6.28646 13.7822 6.32227C13.932 6.35807 14.0638 6.41341 14.1777 6.48828C14.2949 6.56315 14.4089 6.65918 14.5195 6.77637L15.0273 7.33301C15.1315 7.44368 15.2243 7.52832 15.3057 7.58691C15.3903 7.64225 15.4831 7.68132 15.584 7.7041C15.6882 7.72689 15.8232 7.73828 15.9893 7.73828H17.7227C18.3737 7.73828 18.8669 7.90592 19.2021 8.24121C19.5407 8.57324 19.71 9.06315 19.71 9.71094V16.3271C19.71 16.9749 19.5407 17.4648 19.2021 17.7969C18.8669 18.1322 18.3737 18.2998 17.7227 18.2998H6.27734ZM12 16.4102C12.4753 16.4102 12.918 16.3223 13.3281 16.1465C13.7415 15.9707 14.1045 15.7266 14.417 15.4141C14.7327 15.0983 14.9785 14.7337 15.1543 14.3203C15.3333 13.9036 15.4229 13.4577 15.4229 12.9824C15.4229 12.5072 15.3333 12.0628 15.1543 11.6494C14.9785 11.2327 14.7344 10.8682 14.4219 10.5557C14.1094 10.2399 13.7464 9.99414 13.333 9.81836C12.9196 9.64258 12.4753 9.55469 12 9.55469C11.5247 9.55469 11.0804 9.64258 10.667 9.81836C10.2536 9.99414 9.89062 10.2399 9.57812 10.5557C9.26562 10.8682 9.02148 11.2327 8.8457 11.6494C8.66992 12.0628 8.58203 12.5072 8.58203 12.9824C8.58203 13.4577 8.66992 13.9036 8.8457 14.3203C9.02148 14.7337 9.26562 15.0983 9.57812 15.4141C9.89062 15.7266 10.2536 15.9707 10.667 16.1465C11.0804 16.3223 11.5247 16.4102 12 16.4102ZM12 15.4189C11.6647 15.4189 11.349 15.3571 11.0527 15.2334C10.7598 15.1064 10.501 14.9323 10.2764 14.7109C10.055 14.4863 9.88086 14.2275 9.75391 13.9346C9.63021 13.6383 9.56836 13.321 9.56836 12.9824C9.56836 12.6439 9.63021 12.3281 9.75391 12.0352C9.88086 11.7389 10.055 11.4801 10.2764 11.2588C10.501 11.0342 10.7598 10.86 11.0527 10.7363C11.349 10.6094 11.6647 10.5459 12 10.5459C12.3353 10.5459 12.6494 10.6094 12.9424 10.7363C13.2386 10.86 13.4974 11.0342 13.7188 11.2588C13.9434 11.4801 14.1175 11.7389 14.2412 12.0352C14.3649 12.3281 14.4268 12.6439 14.4268 12.9824C14.4268 13.321 14.3649 13.6383 14.2412 13.9346C14.1175 14.2275 13.9434 14.4863 13.7188 14.7109C13.4974 14.9323 13.2386 15.1064 12.9424 15.2334C12.6494 15.3571 12.3353 15.4189 12 15.4189Z"
        fill={color}
      />
    </svg>
  )
}

export function Stop({ size = 12, color = "#3c3c3c" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 1.56518C0 0.700756 0.700757 0 1.56518 0H10.4348C11.2992 0 12 0.700757 12 1.56518V10.4346C12 11.299 11.2992 11.9997 10.4348 11.9997H1.56519C0.700758 11.9997 0 11.299 0 10.4346V1.56518Z"
        fill={color}
      />
    </svg>
  )
}

// ========================================== \\
// ================= CHAT =================== \\
// ========================================== \\

export function MessageAskingIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="20" height="20" rx="4" fill="#F20050" />
      <rect
        x="0.5"
        y="0.5"
        width="19"
        height="19"
        rx="3.5"
        stroke="#F7F7F7"
        strokeOpacity="0.2"
        style={{ mixBlendMode: "luminosity" }}
      />
      <path
        d="M14.1663 11.25L9.99967 15.4167L5.83301 11.25L7.00801 10.075L9.16634 12.225L9.16634 4.58337L10.833 4.58337L10.833 12.225L12.9913 10.075L14.1663 11.25Z"
        fill="#FDFDFD"
      />
    </svg>
  )
}

export function ToolIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="12" fill="#F20050" />
      <circle cx="12" cy="12" r="12" fill="#F20050" />
    </svg>
  )
}

export function CustomSendIcon({ size = 24, className, color = "#ffffff" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.0459 15.5566C8.72689 15.5566 8.49674 15.4427 8.35547 15.2148C8.21419 14.987 8.09342 14.7021 7.99316 14.3604L6.90625 10.751C6.84245 10.5231 6.81966 10.3408 6.83789 10.2041C6.85612 10.0628 6.93132 9.92155 7.06348 9.78027L14.043 2.25391C14.084 2.21289 14.1045 2.16732 14.1045 2.11719C14.1045 2.06706 14.0863 2.02604 14.0498 1.99414C14.0133 1.96224 13.9701 1.94629 13.9199 1.94629C13.8743 1.94173 13.8311 1.95996 13.79 2.00098L6.29102 9.00781C6.14062 9.14453 5.99479 9.22201 5.85352 9.24023C5.71224 9.25391 5.53223 9.22656 5.31348 9.1582L1.62207 8.03711C1.29395 7.93685 1.02279 7.81836 0.808594 7.68164C0.594401 7.54036 0.487305 7.3125 0.487305 6.99805C0.487305 6.75195 0.585286 6.54004 0.78125 6.3623C0.977214 6.18457 1.21875 6.04102 1.50586 5.93164L13.2637 1.42676C13.4232 1.36751 13.5713 1.32194 13.708 1.29004C13.8493 1.25358 13.9769 1.23535 14.0908 1.23535C14.3141 1.23535 14.4896 1.29915 14.6172 1.42676C14.7448 1.55436 14.8086 1.72982 14.8086 1.95312C14.8086 2.07161 14.7904 2.19922 14.7539 2.33594C14.722 2.47266 14.6764 2.62077 14.6172 2.78027L10.1396 14.4766C10.012 14.8047 9.85938 15.0667 9.68164 15.2627C9.50391 15.4587 9.29199 15.5566 9.0459 15.5566Z"
        fill={color}
      />
    </svg>
  )
}

/**
 * @deprecated Preview, l'icona è da utilizzarsi per il testing, ma da sistemare prima di usare in produzione
 * @todo sistemare altezza e larghezza dinamiche
 */
export function SidebarTriggerIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width="22"
      height="16"
      viewBox="0 0 22 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0.84668 13.7593C0.608724 13.7593 0.406738 13.6763 0.240723 13.5103C0.0802409 13.3387 0 13.1367 0 12.9043C0 12.6719 0.0802409 12.4727 0.240723 12.3066C0.406738 12.1406 0.608724 12.0576 0.84668 12.0576H20.9263C21.1642 12.0576 21.3662 12.1406 21.5322 12.3066C21.6982 12.4727 21.7812 12.6719 21.7812 12.9043C21.7812 13.1423 21.6955 13.3442 21.5239 13.5103C21.3579 13.6763 21.1587 13.7593 20.9263 13.7593H0.84668ZM0.84668 8.87842C0.608724 8.87842 0.406738 8.79541 0.240723 8.62939C0.0802409 8.45785 0 8.25586 0 8.02344C0 7.79102 0.0802409 7.5918 0.240723 7.42578C0.406738 7.25977 0.608724 7.17676 0.84668 7.17676H20.9263C21.1642 7.17676 21.3662 7.25977 21.5322 7.42578C21.6982 7.5918 21.7812 7.79102 21.7812 8.02344C21.7812 8.26139 21.6955 8.46338 21.5239 8.62939C21.3579 8.79541 21.1587 8.87842 20.9263 8.87842H0.84668ZM0.84668 3.99756C0.608724 3.99756 0.406738 3.91455 0.240723 3.74854C0.0802409 3.57699 0 3.37777 0 3.15088C0 2.91292 0.0802409 2.71094 0.240723 2.54492C0.406738 2.37891 0.608724 2.2959 0.84668 2.2959H20.9263C21.1642 2.2959 21.3662 2.37891 21.5322 2.54492C21.6982 2.71094 21.7812 2.91292 21.7812 3.15088C21.7812 3.3833 21.6955 3.58252 21.5239 3.74854C21.3579 3.91455 21.1587 3.99756 20.9263 3.99756H0.84668Z"
        fill="#404040"
        style={{ mixBlendMode: "darken" }}
      />
    </svg>
  )
}

/**
 * @deprecated Preview, l'icona è da utilizzarsi per il testing, ma da sistemare prima di usare in produzione
 * @todo sistemare altezza e larghezza dinamiche
 */
export function ChatToolIcon({ size = 24, className }: IconProps) {
  return (
    <svg width="6" height="8" viewBox="0 0 6 8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="3" cy="5" r="3" fill="#F20050" />
    </svg>
  )
}

// ================================================= \\
// ================= SERVICES ====================== \\
// ================================================= \\

export function Onedrive({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_1_844-${uid})`}>
        <path
          d="M7.3046 7.15271C4.09626 7.15271 1.69488 9.78257 1.51501 12.709C1.62682 13.3409 1.99626 14.5853 2.56988 14.5222C3.28932 14.4444 5.10251 14.5222 6.64835 11.7222C7.77613 9.67563 10.0997 7.15271 7.3046 7.15271Z"
          fill={`url(#paint0_radial_1_844-${uid})`}
        />
        <path
          d="M6.56118 8.24698C5.48201 9.95809 4.02854 12.4032 3.53757 13.1761C2.95424 14.09 1.41326 13.7011 1.53965 12.3886C1.52507 12.4956 1.51535 12.6025 1.51049 12.7095C1.30146 16.1268 4.0091 18.9609 7.37785 18.9609C11.0917 18.9609 19.9487 14.3331 19.0542 9.69559C18.1112 6.96851 15.4522 5.01434 12.4431 5.01434C9.4341 5.01434 7.50424 6.74976 6.56118 8.24212V8.24698Z"
          fill={`url(#paint1_radial_1_844-${uid})`}
        />
        <path
          d="M6.56118 8.24698C5.48201 9.95809 4.02854 12.4032 3.53757 13.1761C2.95424 14.09 1.41326 13.7011 1.53965 12.3886C1.52507 12.4956 1.51535 12.6025 1.51049 12.7095C1.30146 16.1268 4.0091 18.9609 7.37785 18.9609C11.0917 18.9609 19.9487 14.3331 19.0542 9.69559C18.1112 6.96851 15.4522 5.01434 12.4431 5.01434C9.4341 5.01434 7.50424 6.74976 6.56118 8.24212V8.24698Z"
          fill={`url(#paint2_radial_1_844-${uid})`}
          fillOpacity="0.4"
        />
        <path
          d="M6.56118 8.24698C5.48201 9.95809 4.02854 12.4032 3.53757 13.1761C2.95424 14.09 1.41326 13.7011 1.53965 12.3886C1.52507 12.4956 1.51535 12.6025 1.51049 12.7095C1.30146 16.1268 4.0091 18.9609 7.37785 18.9609C11.0917 18.9609 19.9487 14.3331 19.0542 9.69559C18.1112 6.96851 15.4522 5.01434 12.4431 5.01434C9.4341 5.01434 7.50424 6.74976 6.56118 8.24212V8.24698Z"
          fill={`url(#paint3_radial_1_844-${uid})`}
        />
        <path
          d="M6.56118 8.24698C5.48201 9.95809 4.02854 12.4032 3.53757 13.1761C2.95424 14.09 1.41326 13.7011 1.53965 12.3886C1.52507 12.4956 1.51535 12.6025 1.51049 12.7095C1.30146 16.1268 4.0091 18.9609 7.37785 18.9609C11.0917 18.9609 19.9487 14.3331 19.0542 9.69559C18.1112 6.96851 15.4522 5.01434 12.4431 5.01434C9.4341 5.01434 7.50424 6.74976 6.56118 8.24212V8.24698Z"
          fill={`url(#paint4_radial_1_844-${uid})`}
          fillOpacity="0.6"
        />
        <path
          d="M6.56118 8.24698C5.48201 9.95809 4.02854 12.4032 3.53757 13.1761C2.95424 14.09 1.41326 13.7011 1.53965 12.3886C1.52507 12.4956 1.51535 12.6025 1.51049 12.7095C1.30146 16.1268 4.0091 18.9609 7.37785 18.9609C11.0917 18.9609 19.9487 14.3331 19.0542 9.69559C18.1112 6.96851 15.4522 5.01434 12.4431 5.01434C9.4341 5.01434 7.50424 6.74976 6.56118 8.24212V8.24698Z"
          fill={`url(#paint5_radial_1_844-${uid})`}
          fillOpacity="0.9"
        />
        <path
          d="M7.32446 18.9656C7.32446 18.9656 16.1911 18.985 17.6981 18.985C20.43 18.985 22.5009 16.7586 22.5009 14.1579C22.5009 11.5572 20.3814 9.34058 17.6981 9.34058C15.0147 9.34058 13.464 11.3531 12.2974 13.5454C10.9363 16.117 9.19599 18.9364 7.32446 18.9656Z"
          fill={`url(#paint6_linear_1_844-${uid})`}
        />
        <path
          d="M7.32446 18.9656C7.32446 18.9656 16.1911 18.985 17.6981 18.985C20.43 18.985 22.5009 16.7586 22.5009 14.1579C22.5009 11.5572 20.3814 9.34058 17.6981 9.34058C15.0147 9.34058 13.464 11.3531 12.2974 13.5454C10.9363 16.117 9.19599 18.9364 7.32446 18.9656Z"
          fill={`url(#paint7_radial_1_844-${uid})`}
          fillOpacity="0.4"
        />
        <path
          d="M7.32446 18.9656C7.32446 18.9656 16.1911 18.985 17.6981 18.985C20.43 18.985 22.5009 16.7586 22.5009 14.1579C22.5009 11.5572 20.3814 9.34058 17.6981 9.34058C15.0147 9.34058 13.464 11.3531 12.2974 13.5454C10.9363 16.117 9.19599 18.9364 7.32446 18.9656Z"
          fill={`url(#paint8_radial_1_844-${uid})`}
          fillOpacity="0.9"
        />
      </g>
      <defs>
        <radialGradient
          id={`paint0_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(-0.0283906 7.70546) rotate(50.15) scale(6.62083 10.9764)"
        >
          <stop stopColor="#4894FE" />
          <stop offset="0.7" stopColor="#0934B3" />
        </radialGradient>
        <radialGradient
          id={`paint1_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(20.2931 -0.161129) rotate(130.92) scale(28.4618 21.0924)"
        >
          <stop offset="0.17" stopColor="#23C0FE" />
          <stop offset="0.53" stopColor="#1C91FF" />
        </radialGradient>
        <radialGradient
          id={`paint2_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(5.80398 7.55751) rotate(-139.99) scale(5.78472 13.2465)"
        >
          <stop stopColor="white" />
          <stop offset="0.66" stopColor="#ADC0FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`paint3_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(12.2506 16.305) rotate(-139.76) scale(6.52361 9.90694)"
        >
          <stop stopColor="#033ACC" />
          <stop offset="1" stopColor="#368EFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`paint4_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(4.98684 4.80172) rotate(66.57) scale(14.3111 15.4486)"
        >
          <stop offset="0.59" stopColor="#3464E3" stopOpacity="0" />
          <stop offset="1" stopColor="#033ACC" />
        </radialGradient>
        <radialGradient
          id={`paint5_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(21.1803 1.72366) rotate(135) scale(21.0535 32.9826)"
        >
          <stop stopColor="#4BFDE8" />
          <stop offset="0.54" stopColor="#4BFDE8" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`paint6_linear_1_844-${uid}`}
          x1="14.9127"
          y1="18.9704"
          x2="14.9127"
          y2="9.45238"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0086FF" />
          <stop offset="0.49" stopColor="#00BBFF" />
        </linearGradient>
        <radialGradient
          id={`paint7_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(10.3754 11.1054) rotate(21.63) scale(9.5375 18.0639)"
        >
          <stop stopColor="white" />
          <stop offset="0.79" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`paint8_radial_1_844-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(20.5738 7.73846) rotate(139.24) scale(13.0764 13.1201)"
        >
          <stop stopColor="#4BFDE8" />
          <stop offset="0.58" stopColor="#4BFDE8" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`clip0_1_844-${uid}`}>
          <rect width="21" height="13.9611" fill="white" transform="translate(1.5 5.01944)" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function GoogleDrive({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask
        id="mask0_1_836"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="2"
        y="3"
        width="20"
        height="18"
      >
        <path
          d="M8.2291 5.2396C9.905 2.33686 14.095 2.33674 15.7709 5.2396L20.9309 14.1771C22.6068 17.08 20.5119 20.7085 17.16 20.7085H6.84001C3.4881 20.7085 1.39318 17.08 3.06907 14.1771L8.2291 5.2396Z"
          fill="#B43333"
        />
      </mask>
      <g mask="url(#mask0_1_836)">
        <path
          d="M24.7079 20.7106H14.179L12.0002 16.9369L17.2647 7.8186L24.7079 20.7106Z"
          fill="url(#paint0_linear_1_836)"
        />
        <path
          d="M-0.709473 20.709L6.73375 7.81699V7.81722L4.55575 11.59H8.9122L14.1771 20.7088L-0.709358 20.7089L-0.709473 20.709Z"
          fill="url(#paint1_linear_1_836)"
        />
        <path
          d="M12.0007 -1.30145L17.2655 7.81766L15.0871 11.5907H4.5575L12.0007 -1.30145Z"
          fill="url(#paint2_linear_1_836)"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_1_836"
          x1="23.1833"
          y1="19.975"
          x2="12.8124"
          y2="13.7428"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.09" stopColor="#FFE921" />
          <stop offset="1" stopColor="#FEC700" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_1_836"
          x1="14.1083"
          y1="21.8094"
          x2="2.77948"
          y2="14.9562"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.15" stopColor="#A9A8FF" />
          <stop offset="0.33" stopColor="#6D97FF" />
          <stop offset="0.48" stopColor="#3186FF" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_1_836"
          x1="15.7674"
          y1="5.34037"
          x2="4.28845"
          y2="10.6983"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.55" stopColor="#0EBC5F" />
          <stop offset="0.85" stopColor="#78C9FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleCalendar({ size = 24 }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4.66663 5.21666C4.66663 3.39409 6.14406 1.91666 7.96663 1.91666H16.0333C17.8559 1.91666 19.3333 3.39409 19.3333 5.21666V8.69999C19.3333 10.5226 17.8559 12 16.0333 12H7.96663C6.14406 12 4.66663 10.5226 4.66663 8.69999V5.21666Z"
        fill="#BBE2FF"
      />
      <path
        d="M3.27643 6.65949C3.04165 4.8752 4.43063 3.29166 6.23016 3.29166H17.7698C19.5695 3.29166 20.9584 4.8752 20.7236 6.65949L20.0208 12L20.7236 17.3405C20.9584 19.1248 19.5695 20.7083 17.7698 20.7083H6.23016C4.43051 20.7083 3.04165 19.1248 3.27643 17.3405L3.97917 12L3.27643 6.65949Z"
        fill="#3C90FF"
      />
      <mask
        id="mask0_1512_16918"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="3"
        y="3"
        width="18"
        height="18"
      >
        <path
          d="M3.27643 6.65949C3.04165 4.8752 4.43063 3.29166 6.23016 3.29166H17.7698C19.5695 3.29166 20.9584 4.8752 20.7236 6.65949L20.0208 12L20.7236 17.3405C20.9584 19.1248 19.5695 20.7083 17.7698 20.7083H6.23016C4.43051 20.7083 3.04165 19.1248 3.27643 17.3405L3.97917 12L3.27643 6.65949Z"
          fill="#3C90FF"
        />
      </mask>
      <g mask="url(#mask0_1512_16918)">
        <path
          d="M2.48962 20.7084H21.5105V12H2.48962V20.7084Z"
          fill="url(#paint0_linear_1512_16918)"
        />
      </g>
      <mask
        id="mask1_1512_16918"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="3"
        y="3"
        width="18"
        height="18"
      >
        <path
          d="M3.27643 6.65949C3.04165 4.8752 4.43063 3.29166 6.23016 3.29166H17.7698C19.5695 3.29166 20.9584 4.8752 20.7236 6.65949L20.0208 12L20.7236 17.3405C20.9584 19.1248 19.5695 20.7083 17.7698 20.7083H6.23016C4.43051 20.7083 3.04165 19.1248 3.27643 17.3405L3.97917 12L3.27643 6.65949Z"
          fill="#3186FF"
        />
      </mask>
      <g mask="url(#mask1_1512_16918)">
        <g filter="url(#filter0_f_1512_16918)">
          <path
            d="M4.66663 4.11669C4.66663 2.90165 5.65158 1.91669 6.86663 1.91669H17.1333C18.3483 1.91669 19.3333 2.90165 19.3333 4.11669V12H4.66663V4.11669Z"
            fill="url(#paint1_linear_1512_16918)"
          />
        </g>
      </g>
      <path
        d="M9.63421 16.2781C9.15434 16.2781 8.74271 16.2 8.39935 16.044C8.05598 15.8879 7.76532 15.6792 7.52737 15.4178C7.29324 15.1524 7.1274 14.8929 7.02985 14.6394C6.9323 14.3859 6.8933 14.2318 6.91286 14.1771C6.93413 14.1209 6.97594 14.0748 7.02985 14.0483L7.67953 13.7908C7.73408 13.7635 7.78869 13.7596 7.84339 13.7791C7.89793 13.7947 7.96229 13.8844 8.03646 14.0483C8.11453 14.2121 8.22377 14.3858 8.36417 14.5692C8.50464 14.7455 8.67998 14.8909 8.87922 14.9963C9.07829 15.0978 9.32407 15.1485 9.61657 15.1485C10.0886 15.1485 10.4632 15.012 10.7403 14.7389C11.0212 14.4658 11.1616 14.1186 11.1616 13.6972C11.1616 13.2407 11.0133 12.8895 10.7168 12.6437C10.4203 12.394 10.0282 12.2691 9.54048 12.2691H8.92609C8.86971 12.2701 8.81516 12.2491 8.77392 12.2107C8.73496 12.1678 8.71544 12.119 8.71537 12.0644V11.4382C8.71537 11.3796 8.73485 11.3308 8.77381 11.2919C8.79346 11.2713 8.8171 11.255 8.84329 11.2439C8.86948 11.2328 8.89765 11.2272 8.92609 11.2275H9.45855C9.89558 11.2275 10.2467 11.1084 10.512 10.8704C10.7773 10.6324 10.91 10.3242 10.91 9.94573C10.91 9.57127 10.791 9.26893 10.5529 9.03869C10.3149 8.80845 9.9872 8.69334 9.56982 8.69334C9.33568 8.69334 9.13279 8.73237 8.96115 8.81044C8.79139 8.88702 8.63978 8.99871 8.51634 9.13815C8.39432 9.27097 8.28645 9.41613 8.19447 9.57127C8.10479 9.71955 8.0326 9.80147 7.97791 9.81706C7.92337 9.82874 7.8707 9.819 7.8199 9.78784L7.20539 9.48935C7.15467 9.462 7.12151 9.41907 7.10593 9.36056C7.09035 9.30204 7.13717 9.1655 7.24641 8.95092C7.35954 8.73245 7.53119 8.51004 7.76135 8.2837C7.99228 8.05542 8.26703 7.87624 8.56904 7.75696C8.87727 7.63207 9.23623 7.56966 9.6459 7.56973C10.4067 7.56973 11.0095 7.77064 11.4543 8.17244C11.8991 8.57043 12.1215 9.09717 12.1215 9.75266C12.1215 10.2053 12.0122 10.5974 11.7938 10.929C11.5791 11.2605 11.2748 11.4946 10.8808 11.6314V11.6547C11.3567 11.7951 11.7313 12.0526 12.0044 12.4271C12.2814 12.7979 12.4199 13.2407 12.4198 13.7556C12.4198 14.4931 12.1623 15.0979 11.6473 15.5699C11.1325 16.042 10.4615 16.2781 9.63421 16.2781ZM15.5066 16.1434C15.4403 16.1434 15.3817 16.1181 15.331 16.0673C15.2848 16.0184 15.2596 15.9533 15.2608 15.886V9.37809L13.944 10.3261C13.8971 10.3613 13.8425 10.373 13.7801 10.3613C13.7238 10.351 13.6736 10.3196 13.6397 10.2736L13.2593 9.73501C13.225 9.68771 13.2103 9.62902 13.2183 9.57116C13.23 9.50883 13.2612 9.46009 13.3119 9.42495L15.647 7.75696C15.6665 7.74138 15.688 7.72969 15.7114 7.7219C15.7348 7.71021 15.7621 7.70437 15.7933 7.70437H16.285C16.3513 7.70437 16.4039 7.72778 16.443 7.77461C16.4859 7.81739 16.5074 7.872 16.5074 7.93846V15.886C16.5074 15.9562 16.482 16.0167 16.4313 16.0673C16.4092 16.0919 16.3821 16.1115 16.3518 16.1246C16.3215 16.1377 16.2887 16.1442 16.2556 16.1434H15.5066Z"
        fill="white"
      />
      <defs>
        <filter
          id="filter0_f_1512_16918"
          x="3.29163"
          y="0.541687"
          width="17.4166"
          height="12.8333"
          filterUnits="userSpaceOnUse"
          color-interpolation-filters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.6875" result="effect1_foregroundBlur_1512_16918" />
        </filter>
        <linearGradient
          id="paint0_linear_1512_16918"
          x1="12"
          y1="12"
          x2="12"
          y2="20.7084"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#4FA0FF" />
          <stop offset="1" stopColor="#3186FF" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_1512_16918"
          x1="11.2048"
          y1="3.49221"
          x2="11.2048"
          y2="12.0447"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#A9A8FF" />
          <stop offset="0.8" stopColor="#3C90FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleDocs({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask
        id="mask0_19_1264"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="5"
        y="2"
        width="14"
        height="20"
      >
        <path
          d="M15.5765 21.1667H8.41671C7.48509 21.1667 7.01929 21.1667 6.64978 21.0205C6.11493 20.8087 5.69144 20.3851 5.47968 19.8503C5.33337 19.4808 5.33337 19.0149 5.33337 18.0834V5.91671C5.33337 4.98509 5.33337 4.51929 5.47968 4.14978C5.69144 3.61493 6.11493 3.19144 6.64978 2.97967C7.01929 2.83337 7.48509 2.83337 8.41671 2.83337H12.4167L18.1243 8.54101C18.2973 8.71402 18.3839 8.80054 18.4504 8.89836C18.5464 9.03974 18.6124 9.19932 18.6443 9.36723C18.6664 9.48342 18.6664 9.60696 18.6662 9.85405C18.6625 14.9497 18.6602 14.9999 18.6601 18.0798C18.6601 19.0138 18.6601 19.4809 18.5138 19.8504C18.302 20.3853 17.8786 20.8086 17.3437 21.0205C16.9742 21.1667 16.5083 21.1667 15.5765 21.1667Z"
          fill="#3186FF"
        />
      </mask>
      <g mask="url(#mask0_19_1264)">
        <path
          d="M18.6603 21.1667H5.33325V2.83338L12.4166 2.83337L18.6665 9.08337L18.6603 21.1667Z"
          fill="#3186FF"
        />
        <g filter="url(#filter0_f_19_1264)">
          <path
            d="M6.47913 22H17.5208V9.31536V4.08337H6.47913V22Z"
            fill="url(#paint0_linear_19_1264)"
          />
        </g>
      </g>
      <path
        d="M18.1453 8.56203C17.8842 8.36611 17.5599 8.25004 17.2083 8.25004H13.75C13.0136 8.25004 12.4166 7.65308 12.4166 6.91673V2.83337L18.1453 8.56203Z"
        fill="#76BBFF"
      />
      <path
        d="M14.7084 13.875H9.29175C8.94657 13.875 8.66675 14.1548 8.66675 14.5C8.66675 14.8452 8.94657 15.125 9.29175 15.125H14.7084C15.0536 15.125 15.3334 14.8452 15.3334 14.5C15.3334 14.1548 15.0536 13.875 14.7084 13.875Z"
        fill="white"
      />
      <path
        d="M13.0417 16.8959H9.29175C8.94657 16.8959 8.66675 17.1757 8.66675 17.5209C8.66675 17.8661 8.94657 18.1459 9.29175 18.1459H13.0417C13.3869 18.1459 13.6667 17.8661 13.6667 17.5209C13.6667 17.1757 13.3869 16.8959 13.0417 16.8959Z"
        fill="white"
      />
      <defs>
        <filter
          id="filter0_f_19_1264"
          x="5.22913"
          y="2.83337"
          width="13.5416"
          height="20.4167"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.625" result="effect1_foregroundBlur_19_1264" />
        </filter>
        <linearGradient
          id="paint0_linear_19_1264"
          x1="12"
          y1="8.17545"
          x2="7.68875"
          y2="19.8477"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.33" stopColor="#3186FF" />
          <stop offset="1" stopColor="#A9A8FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleSlides({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3.31154 8.59565C3.05186 7.00586 4.13009 5.50659 5.71988 5.2469L15.7953 3.60107C17.3851 3.34148 18.8844 4.41971 19.144 6.0094L20.6786 15.4041C20.9383 16.9939 19.8601 18.4932 18.2703 18.7528L8.19488 20.3987C6.60509 20.6584 5.10582 19.5801 4.84613 17.9903L3.31154 8.59565Z"
        fill="url(#paint0_linear_19_1267)"
      />
      <path
        d="M3.25 8.41665C3.25 7.48508 3.25 7.01925 3.39635 6.64977C3.50112 6.38515 3.659 6.14481 3.86025 5.94356C4.06149 5.74232 4.30184 5.58444 4.56646 5.47967C4.93594 5.33331 5.40167 5.33331 6.33333 5.33331H17.6667C18.5982 5.33331 19.0641 5.33331 19.4335 5.47956C19.6982 5.58433 19.9386 5.74222 20.1398 5.94349C20.3411 6.14475 20.499 6.38512 20.6037 6.64977C20.75 7.01925 20.75 7.48508 20.75 8.41665V15.5833C20.75 16.5149 20.75 16.9807 20.6037 17.3502C20.499 17.6148 20.3411 17.8552 20.1398 18.0565C19.9386 18.2577 19.6982 18.4156 19.4335 18.5204C19.0641 18.6666 18.5982 18.6666 17.6667 18.6666H6.33333C5.40177 18.6666 4.93594 18.6666 4.56635 18.5204C4.30174 18.4156 4.06141 18.2577 3.86019 18.0564C3.65896 17.8552 3.5011 17.6148 3.39635 17.3502C3.25 16.9807 3.25 16.5149 3.25 15.5833V8.41665Z"
        fill="url(#paint1_linear_19_1267)"
      />
      <mask
        id="mask0_19_1267"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="3"
        y="5"
        width="18"
        height="14"
      >
        <path
          d="M3.25 8.41665C3.25 7.48508 3.25 7.01925 3.39635 6.64977C3.50112 6.38515 3.659 6.14481 3.86025 5.94356C4.06149 5.74232 4.30184 5.58444 4.56646 5.47967C4.93594 5.33331 5.40167 5.33331 6.33333 5.33331H17.6667C18.5982 5.33331 19.0641 5.33331 19.4335 5.47956C19.6982 5.58433 19.9386 5.74222 20.1398 5.94349C20.3411 6.14475 20.499 6.38512 20.6037 6.64977C20.75 7.01925 20.75 7.48508 20.75 8.41665V15.5833C20.75 16.5149 20.75 16.9807 20.6037 17.3502C20.499 17.6148 20.3411 17.8552 20.1398 18.0565C19.9386 18.2577 19.6982 18.4156 19.4335 18.5204C19.0641 18.6666 18.5982 18.6666 17.6667 18.6666H6.33333C5.40177 18.6666 4.93594 18.6666 4.56635 18.5204C4.30174 18.4156 4.06141 18.2577 3.86019 18.0564C3.65896 17.8552 3.5011 17.6148 3.39635 17.3502C3.25 16.9807 3.25 16.5149 3.25 15.5833V8.41665Z"
          fill="#FEC700"
        />
      </mask>
      <g mask="url(#mask0_19_1267)">
        <g filter="url(#filter0_f_19_1267)">
          <path
            d="M5.51463 21.9496L20.5559 19.7017L17.9692 2.39386L2.92786 4.64178L5.51463 21.9496Z"
            fill="#FFBE00"
          />
          <path
            d="M5.51463 21.9496L20.5559 19.7017L17.9692 2.39386L2.92786 4.64178L5.51463 21.9496Z"
            fill="url(#paint2_linear_19_1267)"
          />
        </g>
      </g>
      <path
        fillRule="evenodd"
        clip-rule="evenodd"
        d="M17.4167 8.04169C17.5825 8.04169 17.7414 8.10753 17.8586 8.22475C17.9759 8.34196 18.0417 8.50093 18.0417 8.66669V15.3334C18.0417 15.4991 17.9759 15.6581 17.8586 15.7753C17.7414 15.8925 17.5825 15.9584 17.4167 15.9584H6.58337L6.55119 15.9575C6.39121 15.9493 6.24051 15.8799 6.1302 15.7638C6.01988 15.6476 5.95838 15.4935 5.95837 15.3334V8.66669C5.95838 8.5065 6.01988 8.35243 6.1302 8.23628C6.24051 8.12013 6.39121 8.05077 6.55119 8.04252L6.58337 8.04169H17.4167ZM7.20837 14.7084H16.7917V9.29169H7.20837V14.7084Z"
        fill="white"
      />
      <defs>
        <filter
          id="filter0_f_19_1267"
          x="1.67786"
          y="1.14386"
          width="20.1281"
          height="22.0557"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.625" result="effect1_foregroundBlur_19_1267" />
        </filter>
        <linearGradient
          id="paint0_linear_19_1267"
          x1="10.7573"
          y1="4.42398"
          x2="18.375"
          y2="18.7521"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.2" stopColor="#FFDB0F" />
          <stop offset="0.67" stopColor="#FFBE00" />
          <stop offset="0.91" stopColor="#FFA8E3" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_19_1267"
          x1="12"
          y1="5.33331"
          x2="12"
          y2="18.6666"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFBE00" />
          <stop offset="1" stopColor="#FEC700" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_19_1267"
          x1="13.3042"
          y1="19.5167"
          x2="10.7459"
          y2="4.6323"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.07" stopColor="#FFF549" />
          <stop offset="0.78" stopColor="#FFBE00" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleSheets({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.83337 9.77083C2.83337 8.83927 2.83337 8.37344 2.97962 8.00396C3.08441 7.73933 3.2423 7.49898 3.44356 7.29773C3.64483 7.09649 3.88519 6.93861 4.14983 6.83385C4.51931 6.6875 4.98504 6.6875 5.91671 6.6875H12.25C13.1816 6.6875 13.6474 6.6875 14.0169 6.83375C14.2816 6.93852 14.5219 7.09641 14.7232 7.29767C14.9245 7.49894 15.0824 7.73931 15.1871 8.00396C15.3334 8.37344 15.3334 8.83917 15.3334 9.77083V14.2292C15.3334 15.1607 15.3334 15.6266 15.1871 15.996C15.0824 16.2607 14.9245 16.5011 14.7232 16.7023C14.5219 16.9036 14.2816 17.0615 14.0169 17.1662C13.6474 17.3125 13.1816 17.3125 12.25 17.3125H5.91671C4.98514 17.3125 4.51931 17.3125 4.14973 17.1662C3.8851 17.0615 3.64475 16.9036 3.4435 16.7023C3.24226 16.501 3.08438 16.2607 2.97962 15.996C2.83337 15.6266 2.83337 15.1607 2.83337 14.2292V9.77083Z"
        fill="#009954"
      />
      <mask
        id="mask0_19_1270"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="4"
        y="5"
        width="18"
        height="14"
      >
        <path
          d="M19.0833 5.33331H6.58333C5.43274 5.33331 4.5 6.26605 4.5 7.41665V16.5833C4.5 17.7339 5.43274 18.6666 6.58333 18.6666H19.0833C20.2339 18.6666 21.1667 17.7339 21.1667 16.5833V7.41665C21.1667 6.26605 20.2339 5.33331 19.0833 5.33331Z"
          fill="#0EBC5F"
        />
      </mask>
      <g mask="url(#mask0_19_1270)">
        <path d="M4.5 5.33331H21.1667V18.6666H4.5V5.33331Z" fill="#0EBC5F" />
        <g filter="url(#filter0_f_19_1270)">
          <path
            d="M15.1667 17.3125H5.50004C4.02728 17.3125 2.83337 16.1186 2.83337 14.6458V9.35417C2.83337 7.88141 4.02728 6.6875 5.50004 6.6875H15.1667C16.6395 6.6875 17.8334 7.88141 17.8334 9.35417V14.6458C17.8334 16.1186 16.6395 17.3125 15.1667 17.3125Z"
            fill="url(#paint0_linear_19_1270)"
          />
        </g>
      </g>
      <path
        d="M10.3334 14.6042H19.0834M17 16.5834V9.91669"
        stroke="white"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <defs>
        <filter
          id="filter0_f_19_1270"
          x="1.58337"
          y="5.4375"
          width="17.5"
          height="13.125"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.625" result="effect1_foregroundBlur_19_1270" />
        </filter>
        <linearGradient
          id="paint0_linear_19_1270"
          x1="15.5667"
          y1="12.801"
          x2="4.99587"
          y2="12.801"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0EBC5F" />
          <stop offset="0.95" stopColor="#78C9FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function GoogleForms({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.83337 9.77083C2.83337 8.83927 2.83337 8.37344 2.97962 8.00396C3.08441 7.73933 3.2423 7.49898 3.44356 7.29773C3.64483 7.09649 3.88519 6.93861 4.14983 6.83385C4.51931 6.6875 4.98504 6.6875 5.91671 6.6875H12.25C13.1816 6.6875 13.6474 6.6875 14.0169 6.83375C14.2816 6.93852 14.5219 7.09641 14.7232 7.29767C14.9245 7.49894 15.0824 7.73931 15.1871 8.00396C15.3334 8.37344 15.3334 8.83917 15.3334 9.77083V14.2292C15.3334 15.1607 15.3334 15.6266 15.1871 15.996C15.0824 16.2607 14.9245 16.5011 14.7232 16.7023C14.5219 16.9036 14.2816 17.0615 14.0169 17.1662C13.6474 17.3125 13.1816 17.3125 12.25 17.3125H5.91671C4.98514 17.3125 4.51931 17.3125 4.14973 17.1662C3.8851 17.0615 3.64475 16.9036 3.4435 16.7023C3.24226 16.501 3.08438 16.2607 2.97962 15.996C2.83337 15.6266 2.83337 15.1607 2.83337 14.2292V9.77083Z"
        fill="#009954"
      />
      <mask
        id="mask0_19_1270"
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="4"
        y="5"
        width="18"
        height="14"
      >
        <path
          d="M19.0833 5.33331H6.58333C5.43274 5.33331 4.5 6.26605 4.5 7.41665V16.5833C4.5 17.7339 5.43274 18.6666 6.58333 18.6666H19.0833C20.2339 18.6666 21.1667 17.7339 21.1667 16.5833V7.41665C21.1667 6.26605 20.2339 5.33331 19.0833 5.33331Z"
          fill="#0EBC5F"
        />
      </mask>
      <g mask="url(#mask0_19_1270)">
        <path d="M4.5 5.33331H21.1667V18.6666H4.5V5.33331Z" fill="#0EBC5F" />
        <g filter="url(#filter0_f_19_1270)">
          <path
            d="M15.1667 17.3125H5.50004C4.02728 17.3125 2.83337 16.1186 2.83337 14.6458V9.35417C2.83337 7.88141 4.02728 6.6875 5.50004 6.6875H15.1667C16.6395 6.6875 17.8334 7.88141 17.8334 9.35417V14.6458C17.8334 16.1186 16.6395 17.3125 15.1667 17.3125Z"
            fill="url(#paint0_linear_19_1270)"
          />
        </g>
      </g>
      <path
        d="M10.3334 14.6042H19.0834M17 16.5834V9.91669"
        stroke="white"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <defs>
        <filter
          id="filter0_f_19_1270"
          x="1.58337"
          y="5.4375"
          width="17.5"
          height="13.125"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.625" result="effect1_foregroundBlur_19_1270" />
        </filter>
        <linearGradient
          id="paint0_linear_19_1270"
          x1="15.5667"
          y1="12.801"
          x2="4.99587"
          y2="12.801"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0EBC5F" />
          <stop offset="0.95" stopColor="#78C9FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Dropbox({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.71464 3.21698L1.42932 6.60756L6.71464 9.94828L12 6.60756L6.71464 3.21698ZM17.2853 3.21698L12 6.60756L17.2853 9.94828L22.5706 6.60756L17.2853 3.21698ZM1.42932 13.3389L6.71464 16.7294L12 13.3389L6.71464 9.94828L1.42932 13.3389ZM17.2853 9.94828L12 13.3389L17.2853 16.7294L22.5706 13.3389L17.2853 9.94828ZM6.71464 17.8264L12 21.217L17.2853 17.8264L12 14.4857L6.71464 17.8264Z"
        fill="#0062FF"
      />
    </svg>
  )
}

export function Google({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_19_1493-${uid})`}>
        <path
          d="M22.2299 9.94969H12.0146V14.1304H17.8843C17.79 14.7221 17.5781 15.3042 17.2678 15.8349C16.9123 16.443 16.4729 16.9059 16.0224 17.2584C14.6731 18.3145 13.1 18.5304 12.0075 18.5304C9.24761 18.5304 6.88951 16.7086 5.97664 14.233C5.93981 14.1432 5.91534 14.0504 5.88556 13.9587C5.68383 13.3286 5.57361 12.6613 5.57361 11.9678C5.57361 11.246 5.69297 10.555 5.91059 9.90247C6.769 7.32876 9.18026 5.40645 12.0094 5.40645C12.5785 5.40645 13.1265 5.47564 13.6462 5.61363C14.8338 5.92899 15.6739 6.5501 16.1887 7.04139L19.2947 3.93455C17.4053 2.16517 14.9423 1.09302 12.0043 1.09302C9.65551 1.09297 7.48702 1.84041 5.71003 3.10362C4.26894 4.12805 3.08704 5.49963 2.2894 7.09256C1.54748 8.56954 1.14124 10.2063 1.14124 11.9661C1.14124 13.7261 1.5481 15.3798 2.29002 16.8432V16.853C3.07367 18.4065 4.21964 19.7441 5.61244 20.7639C6.82919 21.6547 9.01096 22.8412 12.0043 22.8412C13.7256 22.8412 15.2513 22.5242 16.5967 21.9301C17.5673 21.5016 18.4273 20.9427 19.2059 20.2243C20.2346 19.2751 21.0403 18.1011 21.5902 16.7503C22.1402 15.3995 22.4343 13.872 22.4343 12.216C22.4343 11.4447 22.3585 10.6615 22.2299 9.94961V9.94969Z"
          fill="black"
        />
        <g filter={`url(#filter0_f_19_1493-${uid})`}>
          <path
            d="M0.984497 12.04C0.995788 13.7721 1.47903 15.5593 2.2105 17.002V17.0119C2.73901 18.0596 3.46135 18.8872 4.28407 19.7073L9.25313 17.8554C8.31301 17.3677 8.16956 17.0688 7.49565 16.5234C6.80697 15.8142 6.2937 14.9999 5.97405 14.0451H5.96117L5.97405 14.0352C5.76376 13.4047 5.74302 12.7355 5.73526 12.04H0.984497Z"
            fill={`url(#paint0_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter1_f_19_1493-${uid})`}>
          <path
            d="M12.0146 1.01392C11.5235 2.77623 11.7113 4.48927 12.0146 5.48598C12.5818 5.48641 13.1281 5.55546 13.6462 5.69303C14.8338 6.00839 15.6738 6.62951 16.1886 7.1208L19.3742 3.9346C17.487 2.16732 15.216 1.0167 12.0146 1.01392Z"
            fill={`url(#paint1_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter2_f_19_1493-${uid})`}>
          <path
            d="M12.004 1C9.5949 0.999947 7.37076 1.76658 5.54815 3.06222C4.87141 3.5433 4.25038 4.09901 3.69739 4.71698C3.55253 6.10511 4.78185 7.81127 7.2163 7.79715C8.39747 6.39381 10.1444 5.48585 12.0888 5.48585C12.0905 5.48585 12.0923 5.486 12.094 5.486L12.0146 1.00032C12.011 1.00032 12.0076 1 12.004 1Z"
            fill={`url(#paint2_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter3_f_19_1493-${uid})`}>
          <path
            d="M19.9552 12.5423L17.8049 14.051C17.7106 14.6427 17.4986 15.2248 17.1883 15.7555C16.8328 16.3636 16.3934 16.8265 15.9429 17.1791C14.5964 18.2329 13.0274 18.4499 11.9352 18.4508C10.8063 20.4147 10.6083 21.3984 12.0146 22.9834C13.7547 22.9821 15.2974 22.6612 16.6581 22.0605C17.6417 21.6262 18.5132 21.0597 19.3022 20.3317C20.3447 19.3698 21.1614 18.18 21.7187 16.8111C22.276 15.4422 22.574 13.8943 22.574 12.216L19.9552 12.5423Z"
            fill={`url(#paint3_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter4_f_19_1493-${uid})`}>
          <path
            d="M11.8557 9.79083V14.2892H22.2011C22.2921 13.6732 22.593 12.876 22.593 12.216C22.593 11.4447 22.5172 10.5027 22.3886 9.79083H11.8557Z"
            fill="#3086FF"
          />
        </g>
        <g filter={`url(#filter5_f_19_1493-${uid})`}>
          <path
            d="M3.7467 4.55817C3.10828 5.27161 2.56287 6.07015 2.13043 6.93377C1.38853 8.41075 0.9823 10.2063 0.9823 11.9662C0.9823 11.991 0.984309 12.0152 0.984471 12.04C1.31304 12.6834 5.52303 12.5602 5.73523 12.04C5.73497 12.0157 5.73229 11.9921 5.73229 11.9677C5.73229 11.2459 5.85168 10.7139 6.0693 10.0613C6.33777 9.25641 6.75813 8.51518 7.29565 7.87654C7.4175 7.71765 7.74252 7.37608 7.83735 7.17119C7.87347 7.09315 7.77177 7.04935 7.76608 7.02188C7.75972 6.99116 7.62337 7.01586 7.59282 6.99298C7.49583 6.92031 7.30376 6.88237 7.18713 6.84864C6.93785 6.77655 6.52472 6.61756 6.29525 6.45276C5.56991 5.93182 4.43796 5.30956 3.7467 4.55817Z"
            fill={`url(#paint4_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter6_f_19_1493-${uid})`}>
          <path
            d="M6.3109 7.02497C7.99289 8.06561 8.47659 6.4997 9.59488 6.00969L7.64959 1.88947C6.934 2.19665 6.25792 2.57831 5.63061 3.02423C4.69379 3.69019 3.8665 4.50285 3.18311 5.42767L6.3109 7.02497Z"
            fill={`url(#paint5_radial_19_1493-${uid})`}
          />
        </g>
        <g filter={`url(#filter7_f_19_1493-${uid})`}>
          <path
            d="M6.99542 17.5371C4.73758 18.3696 4.3841 18.3995 4.17627 19.8286C4.57343 20.2245 5.00015 20.5907 5.45361 20.9227C6.67037 21.8135 9.01089 23 12.0042 23C12.0077 23 12.0111 22.9996 12.0146 22.9996V18.3714C12.0123 18.3714 12.0097 18.3716 12.0075 18.3716C10.8866 18.3716 9.99086 18.0709 9.07248 17.548C8.84605 17.419 8.43525 17.7652 8.22642 17.6105C7.93839 17.397 7.24524 17.7944 6.99542 17.5371Z"
            fill={`url(#paint6_radial_19_1493-${uid})`}
          />
        </g>
        <g opacity="0.5" filter={`url(#filter8_f_19_1493-${uid})`}>
          <path
            d="M10.6924 18.2256V22.9195C11.1112 22.9696 11.5471 23 12.0043 23C12.4627 23 12.9061 22.9759 13.337 22.9317V18.2573C12.8541 18.3416 12.3993 18.3716 12.0076 18.3716C11.5563 18.3716 11.1176 18.3179 10.6924 18.2256Z"
            fill={`url(#paint7_linear_19_1493-${uid})`}
          />
        </g>
      </g>
      <defs>
        <filter
          id={`filter0_f_19_1493-${uid}`}
          x="0.94717"
          y="12.0027"
          width="8.34333"
          height="7.74195"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter1_f_19_1493-${uid}`}
          x="11.6753"
          y="0.976589"
          width="7.73615"
          height="6.18153"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter2_f_19_1493-${uid}`}
          x="3.64859"
          y="0.962673"
          width="8.48274"
          height="6.8719"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter3_f_19_1493-${uid}`}
          x="10.9864"
          y="12.1787"
          width="11.6249"
          height="10.842"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter4_f_19_1493-${uid}`}
          x="11.8184"
          y="9.75351"
          width="10.812"
          height="4.57307"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter5_f_19_1493-${uid}`}
          x="0.944972"
          y="4.52084"
          width="6.93745"
          height="7.99409"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter6_f_19_1493-${uid}`}
          x="2.92068"
          y="1.62704"
          width="6.9366"
          height="6.01008"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.131214" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter7_f_19_1493-${uid}`}
          x="4.13894"
          y="17.4812"
          width="7.91303"
          height="5.55604"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <filter
          id={`filter8_f_19_1493-${uid}`}
          x="10.6551"
          y="18.1883"
          width="2.71931"
          height="4.84901"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="0.0186637" result="effect1_foregroundBlur_19_1493" />
        </filter>
        <radialGradient
          id={`paint0_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(9.15365 19.5441) rotate(-92.3395) scale(10.8395 15.922)"
        >
          <stop offset="0.141612" stopColor="#1ABD4D" />
          <stop offset="0.247515" stopColor="#6EC30D" />
          <stop offset="0.311547" stopColor="#8AC502" />
          <stop offset="0.366013" stopColor="#A2C600" />
          <stop offset="0.445673" stopColor="#C8C903" />
          <stop offset="0.540305" stopColor="#EBCB03" />
          <stop offset="0.615636" stopColor="#F7CD07" />
          <stop offset="0.699345" stopColor="#FDCD04" />
          <stop offset="0.771242" stopColor="#FDCE05" />
          <stop offset="0.860566" stopColor="#FFCE0A" />
        </radialGradient>
        <radialGradient
          id={`paint1_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(7.5144 -1.84458e-05 -1.05618e-05 9.70444 19.0762 6.89026)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.408458" stopColor="#FB4E5A" />
          <stop offset="1" stopColor="#FF4540" />
        </radialGradient>
        <radialGradient
          id={`paint2_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(14.9725 -0.404752) rotate(151.02) scale(12.0352 16.3316)"
        >
          <stop offset="0.231273" stopColor="#FF4541" />
          <stop offset="0.311547" stopColor="#FF4540" />
          <stop offset="0.457516" stopColor="#FF4640" />
          <stop offset="0.540305" stopColor="#FF473F" />
          <stop offset="0.699346" stopColor="#FF5138" />
          <stop offset="0.771242" stopColor="#FF5B33" />
          <stop offset="0.860566" stopColor="#FF6C29" />
          <stop offset="1" stopColor="#FF8C18" />
        </radialGradient>
        <radialGradient
          id={`paint3_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(12.1711 21.5758) rotate(-127.454) scale(31.3968 11.5893)"
        >
          <stop offset="0.131546" stopColor="#0CBA65" />
          <stop offset="0.209784" stopColor="#0BB86D" />
          <stop offset="0.297297" stopColor="#09B479" />
          <stop offset="0.396257" stopColor="#08AD93" />
          <stop offset="0.477124" stopColor="#0AA6A9" />
          <stop offset="0.568425" stopColor="#0D9CC6" />
          <stop offset="0.667385" stopColor="#1893DD" />
          <stop offset="0.768727" stopColor="#258BF1" />
          <stop offset="0.858506" stopColor="#3086FF" />
        </radialGradient>
        <radialGradient
          id={`paint4_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(11.0815 3.05404) rotate(96.6178) scale(11.7244 16.211)"
        >
          <stop offset="0.366013" stopColor="#FF4E3A" />
          <stop offset="0.457516" stopColor="#FF8A1B" />
          <stop offset="0.540305" stopColor="#FFA312" />
          <stop offset="0.615636" stopColor="#FFB60C" />
          <stop offset="0.771242" stopColor="#FFCD0A" />
          <stop offset="0.860566" stopColor="#FECF0A" />
          <stop offset="0.915033" stopColor="#FECF08" />
          <stop offset="1" stopColor="#FDCD01" />
        </radialGradient>
        <radialGradient
          id={`paint5_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(9.18149 2.93325) rotate(132.119) scale(5.82341 16.4252)"
        >
          <stop offset="0.315904" stopColor="#FF4C3C" />
          <stop offset="0.603818" stopColor="#FF692C" />
          <stop offset="0.726837" stopColor="#FF7825" />
          <stop offset="0.884534" stopColor="#FF8D1B" />
          <stop offset="1" stopColor="#FF9F13" />
        </radialGradient>
        <radialGradient
          id={`paint6_radial_19_1493-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(14.9725 24.3386) rotate(-151.02) scale(12.0352 16.3316)"
        >
          <stop offset="0.231273" stopColor="#0FBC5F" />
          <stop offset="0.311547" stopColor="#0FBC5F" />
          <stop offset="0.366013" stopColor="#0FBC5E" />
          <stop offset="0.457516" stopColor="#0FBC5D" />
          <stop offset="0.540305" stopColor="#12BC58" />
          <stop offset="0.699346" stopColor="#28BF3C" />
          <stop offset="0.771242" stopColor="#38C02B" />
          <stop offset="0.860566" stopColor="#52C218" />
          <stop offset="0.915033" stopColor="#67C30F" />
          <stop offset="1" stopColor="#86C504" />
        </radialGradient>
        <linearGradient
          id={`paint7_linear_19_1493-${uid}`}
          x1="10.6924"
          y1="20.6128"
          x2="13.337"
          y2="20.6128"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0FBC5C" />
          <stop offset="1" stopColor="#0CBA65" />
        </linearGradient>
        <clipPath id={`clip0_19_1493-${uid}`}>
          <rect width="21.6107" height="22" fill="white" transform="translate(0.9823 1)" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Gmail({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.2084 6.58331H21.1667V18.0416C21.1667 18.732 20.607 19.2916 19.9167 19.2916H17.8334C17.6676 19.2916 17.5086 19.2258 17.3914 19.1086C17.2742 18.9914 17.2084 18.8324 17.2084 18.6666V6.58331Z"
        fill="url(#paint0_linear_568_6215)"
      />
      <path
        d="M6.79171 6.58331H2.83337V18.0416C2.83337 18.732 3.39306 19.2916 4.08337 19.2916H6.16671C6.33247 19.2916 6.49144 19.2258 6.60865 19.1086C6.72586 18.9914 6.79171 18.8324 6.79171 18.6666V6.58331Z"
        fill="#FC413D"
      />
      <path
        d="M6.08598 5.17251C5.24921 4.46918 4.00077 4.5773 3.29744 5.41407C2.5941 6.25074 2.70223 7.49918 3.539 8.20261L11.4638 14.864C11.614 14.9902 11.8038 15.0594 12 15.0594C12.1962 15.0594 12.386 14.9902 12.5362 14.864L20.461 8.20251C21.2976 7.49918 21.4058 6.25074 20.7024 5.41397C19.9991 4.5773 18.7507 4.46918 17.914 5.17251L11.9999 10.1438L6.08598 5.17251Z"
        fill="url(#paint1_linear_568_6215)"
      />
      <defs>
        <linearGradient
          id="paint0_linear_568_6215"
          x1="19.1875"
          y1="6.58331"
          x2="19.1875"
          y2="19.2916"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60D673" />
          <stop offset="0.17" stopColor="#42C868" />
          <stop offset="0.39" stopColor="#0EBC5F" />
          <stop offset="0.62" stopColor="#00A9BB" />
          <stop offset="0.86" stopColor="#3C90FF" />
          <stop offset="1" stopColor="#3186FF" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_568_6215"
          x1="2.83327"
          y1="6.80522"
          x2="21.1666"
          y2="6.80522"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.08" stopColor="#FF63A0" />
          <stop offset="0.3" stopColor="#FC413D" />
          <stop offset="0.5" stopColor="#FC413D" />
          <stop offset="0.65" stopColor="#FC413D" />
          <stop offset="0.72" stopColor="#FC5C30" />
          <stop offset="0.86" stopColor="#FEB10C" />
          <stop offset="0.91" stopColor="#FEC700" />
          <stop offset="0.96" stopColor="#FFDB0F" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Microsoft({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M11.5052 11.5035H2V1.99823H11.5052V11.5035Z" fill="#F1511B" />
      <path d="M22.0001 11.5035H12.495V1.99823H22.0001V11.5035Z" fill="#80CC28" />
      <path d="M11.505 22.0018H2V12.4966H11.505V22.0018Z" fill="#07A6F0" />
      <path d="M22.0001 22.0018H12.495V12.4966H22.0001V22.0018Z" fill="#FBBC09" />
    </svg>
  )
}

export function Outlook({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clip-path="url(#clip0_1512_15767)">
        <path
          d="M16.5919 3.50564L3.30177 11.9298L2.15881 10.1266V8.57291C2.15882 8.29449 2.22846 8.02049 2.36139 7.77584C2.49432 7.5312 2.68632 7.32368 2.91991 7.17218L10.6454 2.15917C11.8224 1.39538 13.3384 1.39526 14.5156 2.15886L16.5919 3.50564Z"
          fill="url(#paint0_linear_1512_15767)"
        />
        <path
          d="M14.3965 2.08512C14.4366 2.10895 14.4763 2.13358 14.5154 2.15899L20.5445 6.06992L5.59525 15.5458L3.30127 11.9267L14.2727 4.95892C15.3119 4.29886 15.3574 2.81422 14.3965 2.08512Z"
          fill="url(#paint1_linear_1512_15767)"
        />
        <path
          d="M14.3965 2.08512C14.4366 2.10895 14.4763 2.13358 14.5154 2.15899L20.5445 6.06992L5.59525 15.5458L3.30127 11.9267L14.2727 4.95892C15.3119 4.29886 15.3574 2.81422 14.3965 2.08512Z"
          fill="url(#paint2_linear_1512_15767)"
        />
        <path
          d="M11.5597 17.3552L5.59534 15.546L18.2763 7.5076C19.3443 6.83064 19.3416 5.27147 18.2712 4.59833L18.2141 4.56244L18.3785 4.66468L22.2379 7.16823C22.4715 7.31975 22.6636 7.52731 22.7965 7.772C22.9295 8.01669 22.9991 8.29075 22.9991 8.56923V10.073L11.5597 17.3552Z"
          fill="url(#paint3_linear_1512_15767)"
        />
        <path
          d="M11.5597 17.3552L5.59534 15.546L18.2763 7.5076C19.3443 6.83064 19.3416 5.27147 18.2712 4.59833L18.2141 4.56244L18.3785 4.66468L22.2379 7.16823C22.4715 7.31975 22.6636 7.52731 22.7965 7.772C22.9295 8.01669 22.9991 8.29075 22.9991 8.56923V10.073L11.5597 17.3552Z"
          fill="url(#paint4_linear_1512_15767)"
        />
        <path
          d="M14.5156 2.15885C13.3385 1.39524 11.8224 1.3954 10.6452 2.15916L2.91987 7.17216C2.68629 7.32367 2.4943 7.53118 2.36138 7.77582C2.22846 8.02045 2.15883 8.29445 2.15881 8.57286V8.64889C2.16806 8.92919 2.24584 9.20295 2.38534 9.44624C2.52485 9.68953 2.72184 9.89493 2.95908 10.0445L12.5649 16.1005L22.195 10.0537C22.441 9.89921 22.6438 9.68481 22.7844 9.43056C22.925 9.17632 22.9987 8.89055 22.9987 8.60003V10.0731L22.999 8.56927C22.999 8.00347 22.7124 7.47626 22.2378 7.16823L14.5156 2.15885Z"
          fill="url(#paint5_radial_1512_15767)"
        />
        <path
          d="M10.8715 22.4136H19.3797C21.3781 22.4136 22.998 20.7936 22.998 18.7953V8.59998C22.998 9.19052 22.6945 9.73961 22.1945 10.0537L9.53885 18C9.20303 18.2109 8.92623 18.5036 8.73438 18.8507C8.54252 19.1977 8.44189 19.5878 8.44189 19.9843C8.44205 21.326 9.52966 22.4136 10.8715 22.4136V22.4136Z"
          fill="url(#paint6_linear_1512_15767)"
        />
        <path
          d="M10.8715 22.4136H19.3797C21.3781 22.4136 22.998 20.7936 22.998 18.7953V8.59998C22.998 9.19052 22.6945 9.73961 22.1945 10.0537L9.53885 18C9.20303 18.2109 8.92623 18.5036 8.73438 18.8507C8.54252 19.1977 8.44189 19.5878 8.44189 19.9843C8.44205 21.326 9.52966 22.4136 10.8715 22.4136V22.4136Z"
          fill="url(#paint7_radial_1512_15767)"
        />
        <path
          d="M10.8715 22.4136H19.3797C21.3781 22.4136 22.998 20.7936 22.998 18.7953V8.59998C22.998 9.19052 22.6945 9.73961 22.1945 10.0537L9.53885 18C9.20303 18.2109 8.92623 18.5036 8.73438 18.8507C8.54252 19.1977 8.44189 19.5878 8.44189 19.9843C8.44205 21.326 9.52966 22.4136 10.8715 22.4136V22.4136Z"
          fill="url(#paint8_radial_1512_15767)"
        />
        <path
          d="M14.3308 22.413H5.77564C3.7773 22.413 2.15735 20.7931 2.15735 18.7947V8.59247C2.15734 8.88245 2.2308 9.1677 2.37087 9.42161C2.51094 9.67552 2.71306 9.8898 2.95835 10.0445L15.6014 18.0151C15.9419 18.2298 16.2225 18.5273 16.4169 18.8798C16.6114 19.2323 16.7133 19.6282 16.7133 20.0308C16.7132 21.3465 15.6465 22.413 14.3308 22.413H14.3308Z"
          fill="url(#paint9_radial_1512_15767)"
        />
        <path
          d="M14.3308 22.413H5.77564C3.7773 22.413 2.15735 20.7931 2.15735 18.7947V8.59247C2.15734 8.88245 2.2308 9.1677 2.37087 9.42161C2.51094 9.67552 2.71306 9.8898 2.95835 10.0445L15.6014 18.0151C15.9419 18.2298 16.2225 18.5273 16.4169 18.8798C16.6114 19.2323 16.7133 19.6282 16.7133 20.0308C16.7132 21.3465 15.6465 22.413 14.3308 22.413H14.3308Z"
          fill="url(#paint10_linear_1512_15767)"
        />
        <path
          d="M2.88151 11.412H8.38132C9.42053 11.412 10.2628 12.2543 10.2628 13.2935V18.7933C10.2628 19.8325 9.42053 20.6748 8.38132 20.6748H2.88151C1.8423 20.6748 1 19.8325 1 18.7933V13.2935C1 12.2543 1.8423 11.412 2.88151 11.412Z"
          fill="url(#paint11_radial_1512_15767)"
        />
        <path
          d="M2.88151 11.412H8.38132C9.42053 11.412 10.2628 12.2543 10.2628 13.2935V18.7933C10.2628 19.8325 9.42053 20.6748 8.38132 20.6748H2.88151C1.8423 20.6748 1 19.8325 1 18.7933V13.2935C1 12.2543 1.8423 11.412 2.88151 11.412Z"
          fill="url(#paint12_radial_1512_15767)"
        />
        <path
          d="M5.60765 18.7065C4.84162 18.7065 4.21294 18.4668 3.72132 17.9877C3.22965 17.5085 2.98376 16.8832 2.98376 16.1117C2.98376 15.297 3.23328 14.6382 3.73232 14.1349C4.23147 13.6319 4.88488 13.3804 5.69283 13.3804C6.45628 13.3804 7.07759 13.6211 7.55686 14.1027C8.03869 14.5842 8.2796 15.2192 8.2796 16.0074C8.2796 16.8173 8.02992 17.4701 7.53093 17.9661C7.03432 18.4597 6.39326 18.7065 5.60765 18.7065ZM5.62981 17.6894C6.04725 17.6894 6.3833 17.5468 6.6378 17.2617C6.89229 16.9767 7.0195 16.58 7.0195 16.0721C7.0195 15.5426 6.89592 15.1306 6.64899 14.8358C6.40187 14.5411 6.07199 14.3938 5.65949 14.3938C5.23452 14.3938 4.89229 14.5459 4.63297 14.8502C4.3735 15.1521 4.24386 15.5522 4.24386 16.0505C4.24386 16.5562 4.37354 16.9563 4.63297 17.2509C4.89229 17.5432 5.22456 17.6894 5.62981 17.6894Z"
          fill="white"
        />
        <path
          d="M5.60563 18.7778C4.84261 18.7778 4.21621 18.5318 3.7264 18.0395C3.2367 17.5473 2.9917 16.9049 2.9917 16.1125C2.9917 15.2756 3.24033 14.5988 3.73755 14.082C4.23473 13.5651 4.88576 13.3066 5.6905 13.3066C6.45094 13.3066 7.06997 13.5541 7.54747 14.0487C8.02748 14.5435 8.26734 15.1958 8.26734 16.0055C8.26734 16.8372 8.01872 17.508 7.52169 18.0174C7.0269 18.5244 6.38823 18.7778 5.60563 18.7778ZM5.62763 17.7332C6.04361 17.7332 6.37842 17.5866 6.63188 17.2939C6.88545 17.0009 7.01208 16.5936 7.01208 16.0718C7.01208 15.5279 6.88907 15.1047 6.64303 14.8019C6.39683 14.4992 6.06835 14.3478 5.65731 14.3478C5.23385 14.3478 4.89297 14.504 4.63454 14.8167C4.37618 15.1267 4.24697 15.5378 4.24697 16.0496C4.24697 16.569 4.37618 16.98 4.63458 17.2827C4.89297 17.583 5.22404 17.7332 5.62763 17.7332Z"
          fill="white"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_1512_15767"
          x1="4.46727"
          y1="11.0444"
          x2="16.5917"
          y2="3.52417"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#20A7FA" />
          <stop offset="0.4" stopColor="#3BD5FF" />
          <stop offset="1" stopColor="#C4B0FF" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_1512_15767"
          x1="8.64014"
          y1="13.6085"
          x2="15.3898"
          y2="2.80106"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#165AD9" />
          <stop offset="0.501" stopColor="#1880E5" />
          <stop offset="1" stopColor="#8587FF" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_1512_15767"
          x1="13.5633"
          y1="13.7555"
          x2="6.06912"
          y2="7.64957"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.237" stopColor="#448AFF" stopOpacity="0" />
          <stop offset="0.792" stopColor="#0032B1" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient
          id="paint3_linear_1512_15767"
          x1="12.6092"
          y1="16.1071"
          x2="24.4523"
          y2="8.52782"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1A43A6" />
          <stop offset="0.492" stopColor="#2052CB" />
          <stop offset="1" stopColor="#5F20CB" />
        </linearGradient>
        <linearGradient
          id="paint4_linear_1512_15767"
          x1="15.9525"
          y1="15.6538"
          x2="8.75585"
          y2="9.42689"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0045B9" stopOpacity="0" />
          <stop offset="0.67" stopColor="#0D1F69" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient
          id="paint5_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(12.5797 2.04376) rotate(-90) scale(15.6326 16.9198)"
        >
          <stop offset="0.568" stopColor="#275FF0" stopOpacity="0" />
          <stop offset="0.992" stopColor="#002177" />
        </radialGradient>
        <linearGradient
          id="paint6_linear_1512_15767"
          x1="22.998"
          y1="15.4315"
          x2="12.4928"
          y2="15.4315"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#4DC4FF" />
          <stop offset="0.196" stopColor="#0FAFFF" />
        </linearGradient>
        <radialGradient
          id="paint7_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(14.9453 20.0431) rotate(-45) scale(6.69934)"
        >
          <stop offset="0.259" stopColor="#0060D1" stopOpacity="0.4" />
          <stop offset="0.908" stopColor="#0383F1" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="paint8_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(4.83908 25.0006) rotate(-52.6577) scale(22.7411 20.5637)"
        >
          <stop offset="0.732" stopColor="#F4A7F7" stopOpacity="0" />
          <stop offset="1" stopColor="#F4A7F7" stopOpacity="0.501961" />
        </radialGradient>
        <radialGradient
          id="paint9_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(9.43539 14.0357) rotate(123.339) scale(11.9987 31.1381)"
        >
          <stop stopColor="#49DEFF" />
          <stop offset="0.724" stopColor="#29C3FF" />
        </radialGradient>
        <linearGradient
          id="paint10_linear_1512_15767"
          x1="0.686179"
          y1="20.0218"
          x2="10.8006"
          y2="20.0149"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.206" stopColor="#6CE0FF" />
          <stop offset="0.535" stopColor="#50D5FF" stopOpacity="0" />
        </linearGradient>
        <radialGradient
          id="paint11_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(0.966983 11.7682) rotate(46.924) scale(12.1932)"
        >
          <stop offset="0.039" stopColor="#0091FF" />
          <stop offset="0.919" stopColor="#183DAD" />
        </radialGradient>
        <radialGradient
          id="paint12_radial_1512_15767"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(5.63142 17.053) rotate(90) scale(6.48398 7.47904)"
        >
          <stop offset="0.558" stopColor="#0FA5F7" stopOpacity="0" />
          <stop offset="1" stopColor="#74C6FF" stopOpacity="0.501961" />
        </radialGradient>
        <clipPath id="clip0_1512_15767">
          <rect width="22" height="20.8286" fill="white" transform="translate(1 1.58563)" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function OutlookCalendar({ size = 24 }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2.18176 7.63642L11.6084 6.58901C11.8686 6.56009 12.1313 6.56009 12.3915 6.58901L21.8181 7.63642V18.2728C21.8181 20.2309 20.2307 21.8182 18.2727 21.8182H5.72722C3.76912 21.8182 2.18176 20.2309 2.18176 18.2728V7.63642Z"
        fill="url(#paint0_linear_1512_16909)"
      />
      <path
        d="M2.18176 5.72728C2.18176 3.76917 3.76911 2.18182 5.72722 2.18182H18.2727C20.2307 2.18182 21.8181 3.76917 21.8181 5.72728V7.63637H2.18176V5.72728Z"
        fill="url(#paint1_linear_1512_16909)"
      />
      <g filter="url(#filter0_dd_1512_16909)">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M7.36364 10.3636C6.61052 10.3636 6 10.9741 6 11.7273C6 12.4804 6.61052 13.0909 7.36364 13.0909C8.11676 13.0909 8.72727 12.4804 8.72727 11.7273C8.72727 10.9741 8.11676 10.3636 7.36364 10.3636ZM7.36364 14.7273C6.61052 14.7273 6 15.3378 6 16.0909C6 16.8441 6.61052 17.4546 7.36364 17.4546C8.11676 17.4546 8.72727 16.8441 8.72727 16.0909C8.72727 15.3378 8.11676 14.7273 7.36364 14.7273ZM10.6364 11.7273C10.6364 10.9741 11.2468 10.3636 12 10.3636C12.7532 10.3636 13.3636 10.9741 13.3636 11.7273C13.3636 12.4804 12.7532 13.0909 12 13.0909C11.2468 13.0909 10.6364 12.4804 10.6364 11.7273ZM12 14.7273C11.2468 14.7273 10.6364 15.3378 10.6364 16.0909C10.6364 16.8441 11.2468 17.4546 12 17.4546C12.7532 17.4546 13.3636 16.8441 13.3636 16.0909C13.3636 15.3378 12.7532 14.7273 12 14.7273ZM15.2727 11.7273C15.2727 10.9741 15.8832 10.3636 16.6364 10.3636C17.3895 10.3636 18 10.9741 18 11.7273C18 12.4804 17.3895 13.0909 16.6364 13.0909C15.8832 13.0909 15.2727 12.4804 15.2727 11.7273Z"
          fill="url(#paint2_linear_1512_16909)"
        />
      </g>
      <defs>
        <filter
          id="filter0_dd_1512_16909"
          x="5.27273"
          y="10"
          width="13.4545"
          height="8.54543"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.363636" />
          <feGaussianBlur stdDeviation="0.363636" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.0156863 0 0 0 0 0.286275 0 0 0 0 0.811765 0 0 0 0.32 0"
          />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1512_16909" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.0727273" />
          <feGaussianBlur stdDeviation="0.0363636" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.0156863 0 0 0 0 0.286275 0 0 0 0 0.811765 0 0 0 0.24 0"
          />
          <feBlend
            mode="normal"
            in2="effect1_dropShadow_1512_16909"
            result="effect2_dropShadow_1512_16909"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect2_dropShadow_1512_16909"
            result="shape"
          />
        </filter>
        <linearGradient
          id="paint0_linear_1512_16909"
          x1="11.9999"
          y1="21.8182"
          x2="11.9999"
          y2="9.09096"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0091EB" />
          <stop offset="1" stopColor="#3DCBFF" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_1512_16909"
          x1="11.2986"
          y1="-0.272722"
          x2="22.5329"
          y2="14.1714"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0078D4" />
          <stop offset="1" stopColor="#0068C6" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_1512_16909"
          x1="12"
          y1="10.3636"
          x2="12"
          y2="17.4546"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#EBFBFF" />
          <stop offset="1" stopColor="#BDF2FF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Excel({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_568_6180-${uid})`}>
        <path
          d="M3.36292 8.02765C3.36292 6.50879 4.59406 5.27765 6.11257 5.27765H21.6925V21.1665C21.6925 22.179 20.8718 23 19.8595 23H7.02849C5.00415 23 3.36292 21.3584 3.36292 19.3336V8.02765Z"
          fill={`url(#paint0_radial_568_6180-${uid})`}
        />
        <path
          d="M3.36292 8.02765C3.36292 6.50879 4.59406 5.27765 6.11257 5.27765H21.6925V21.1665C21.6925 22.179 20.8718 23 19.8595 23H7.02849C5.00415 23 3.36292 21.3584 3.36292 19.3336V8.02765Z"
          fill={`url(#paint1_radial_568_6180-${uid})`}
        />
        <path
          d="M3.36292 11.0836C3.36292 9.56453 4.59406 8.33356 6.11257 8.33356H14.3607C13.3483 8.33356 12.5276 9.15443 12.5276 10.1669V13.8336C12.5276 14.8459 11.7071 15.6669 10.6946 15.6669H7.02901C5.00449 15.6669 3.36343 17.3085 3.36343 19.3336V11.0836H3.36292Z"
          fill={`url(#paint2_linear_568_6180-${uid})`}
        />
        <path
          d="M3.36292 11.0836C3.36292 9.56453 4.59406 8.33356 6.11257 8.33356H14.3607C13.3483 8.33356 12.5276 9.15443 12.5276 10.1669V13.8336C12.5276 14.8459 11.7071 15.6669 10.6946 15.6669H7.02901C5.00449 15.6669 3.36343 17.3085 3.36343 19.3336V11.0836H3.36292Z"
          fill={`url(#paint3_linear_568_6180-${uid})`}
        />
        <path
          d="M3.36292 4.66644C3.36292 2.64158 5.00415 1 7.02849 1H14.3603V8.33356H7.02849C5.00415 8.33356 3.36292 9.97514 3.36292 12V4.66644Z"
          fill={`url(#paint4_linear_568_6180-${uid})`}
        />
        <path
          d="M3.36292 4.66644C3.36292 2.64158 5.00415 1 7.02849 1H14.3603V8.33356H7.02849C5.00415 8.33356 3.36292 9.97514 3.36292 12V4.66644Z"
          fill={`url(#paint5_radial_568_6180-${uid})`}
        />
        <path
          d="M3.36292 4.66644C3.36292 2.64158 5.00415 1 7.02849 1H14.3603V8.33356H7.02849C5.00415 8.33356 3.36292 9.97514 3.36292 12V4.66644Z"
          fill={`url(#paint6_linear_568_6180-${uid})`}
        />
        <path
          d="M14.3603 1H19.8589C20.8712 1 21.6919 1.8207 21.6919 2.83305V6.50052C21.6919 7.51286 20.8712 8.33356 19.8589 8.33356H14.3603C13.3479 8.33356 12.5272 7.51286 12.5272 6.50052V2.83305C12.5272 1.8207 13.3479 1 14.3603 1Z"
          fill={`url(#paint7_radial_568_6180-${uid})`}
        />
        <path
          d="M2.29366 11.3888H8.0977C9.19444 11.3888 10.0835 12.2779 10.0835 13.3745V19.1807C10.0835 20.2775 9.19444 21.1664 8.0977 21.1664H2.29366C1.19709 21.1664 0.307983 20.2775 0.307983 19.1807V13.3745C0.307983 12.2779 1.19709 11.3888 2.29366 11.3888Z"
          fill={`url(#paint8_radial_568_6180-${uid})`}
        />
        <path
          d="M2.29366 11.3888H8.0977C9.19444 11.3888 10.0835 12.2779 10.0835 13.3745V19.1807C10.0835 20.2775 9.19444 21.1664 8.0977 21.1664H2.29366C1.19709 21.1664 0.307983 20.2775 0.307983 19.1807V13.3745C0.307983 12.2779 1.19709 11.3888 2.29366 11.3888Z"
          fill={`url(#paint9_radial_568_6180-${uid})`}
        />
        <path
          d="M7.76509 19.0713H6.25809L5.31209 17.2905C5.27823 17.2281 5.25228 17.1788 5.23423 17.1423C5.21876 17.1035 5.20157 17.0592 5.18353 17.0098H5.16823C5.14485 17.0724 5.12285 17.1229 5.10223 17.1616C5.08143 17.2008 5.05685 17.2487 5.02832 17.306L4.04709 19.0708H2.62585L4.33137 16.2733L2.7429 13.4836H4.23014L5.07095 15.0735C5.10481 15.1385 5.13351 15.1957 5.15671 15.245C5.18267 15.2916 5.20862 15.3475 5.23457 15.4126H5.25004C5.28614 15.3375 5.31467 15.2775 5.33581 15.2335C5.35918 15.1895 5.39046 15.1311 5.42914 15.0585L6.30123 13.4845H7.71851L6.10667 16.2316L7.76543 19.0716L7.76509 19.0713Z"
          fill="white"
        />
      </g>
      <defs>
        <radialGradient
          id={`paint0_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(-17.3117 -18.2172 -14.1295 13.4332 21.7459 24.399)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.06" stopColor="#379539" />
          <stop offset="0.42" stopColor="#297C2D" />
          <stop offset="0.7" stopColor="#15561C" />
        </radialGradient>
        <radialGradient
          id={`paint1_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(-7.31932 -7.07807 -5.47509 5.66427 8.90706 11.7233)"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#073B10" stopOpacity="0.698039" />
          <stop offset="0.99" stopColor="#084A13" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`paint2_linear_568_6180-${uid}`}
          x1="3.36293"
          y1="13.8335"
          x2="11.785"
          y2="13.8335"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#52D17C" />
          <stop offset="0.33" stopColor="#4AA647" />
        </linearGradient>
        <linearGradient
          id={`paint3_linear_568_6180-${uid}`}
          x1="8.86161"
          y1="8.33348"
          x2="8.86161"
          y2="15.9741"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#29852F" stopOpacity="0.301961" />
          <stop offset="0.5" stopColor="#4AA647" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`paint4_linear_568_6180-${uid}`}
          x1="3.84957"
          y1="10.0103"
          x2="14.0118"
          y2="1.19624"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#66D052" />
          <stop offset="1" stopColor="#85E972" />
        </linearGradient>
        <radialGradient
          id={`paint5_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(14.0832 5.53677) rotate(-180) scale(5.51266 11.667)"
        >
          <stop offset="0.29" stopColor="#4EB43B" />
          <stop offset="1" stopColor="#72CC61" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`paint6_linear_568_6180-${uid}`}
          x1="8.32085"
          y1="6.5"
          x2="3.36293"
          y2="6.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.18" stopColor="#C0E075" stopOpacity="0" />
          <stop offset="1" stopColor="#D1EB95" />
        </linearGradient>
        <radialGradient
          id={`paint7_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(-10.3333 -8.36178 8.33691 -10.3063 22.9823 9.4523)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.44" stopColor="#79E96D" />
          <stop offset="1" stopColor="#D0EB76" />
        </radialGradient>
        <radialGradient
          id={`paint8_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(9.77365 9.77706 27.8332 -27.8371 0.595195 11.4413)"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#20A85E" />
          <stop offset="0.94" stopColor="#09442A" />
        </radialGradient>
        <radialGradient
          id={`paint9_radial_568_6180-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(5.30732 17.256) rotate(90) scale(6.84499 7.88396)"
        >
          <stop offset="0.58" stopColor="#33A662" stopOpacity="0" />
          <stop offset="0.97" stopColor="#98F0B0" stopOpacity="0.301961" />
        </radialGradient>
        <clipPath id={`clip0_568_6180-${uid}`}>
          <rect width="21.384" height="22" fill="white" transform="translate(0.307983 1)" />
        </clipPath>
      </defs>
    </svg>
  )
}

export function Word({ size = 24 }: IconProps) {
  const uid = useIconId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath={`url(#clip0_568_7894-${uid})`}>
        <path
          d="M3.36108 17.555L11.9166 7.11108L21.6944 13.9005V20.8611C21.6944 22.0405 20.735 23 19.5555 23H7.02775C5.00497 23 3.36108 21.3561 3.36108 19.3333V17.555Z"
          fill={`url(#paint0_radial_568_7894-${uid})`}
        />
        <path
          d="M3.36108 10.1911C3.36108 8.66947 4.58942 7.44114 6.11108 7.44114H18.5716L21.6944 5.88892V13.5278C21.6944 14.7072 20.735 15.6667 19.5555 15.6667H7.02775C5.00497 15.6667 3.36108 17.3106 3.36108 19.3334V10.1911Z"
          fill={`url(#paint1_linear_568_7894-${uid})`}
        />
        <path
          d="M3.36108 10.1911C3.36108 8.66947 4.58942 7.44114 6.11108 7.44114H18.5716L21.6944 5.88892V13.5278C21.6944 14.7072 20.735 15.6667 19.5555 15.6667H7.02775C5.00497 15.6667 3.36108 17.3106 3.36108 19.3334V10.1911Z"
          fill={`url(#paint2_radial_568_7894-${uid})`}
          fillOpacity="0.6"
        />
        <path
          d="M3.36108 10.1911C3.36108 8.66947 4.58942 7.44114 6.11108 7.44114H18.5716L21.6944 5.88892V13.5278C21.6944 14.7072 20.735 15.6667 19.5555 15.6667H7.02775C5.00497 15.6667 3.36108 17.3106 3.36108 19.3334V10.1911Z"
          fill={`url(#paint3_radial_568_7894-${uid})`}
          fillOpacity="0.1"
        />
        <path
          d="M3.36108 4.66667C3.36108 2.64389 5.00497 1 7.02775 1H19.5555C20.735 1 21.6944 1.95944 21.6944 3.13889V6.19444C21.6944 7.37389 20.735 8.33333 19.5555 8.33333H7.02775C5.00497 8.33333 3.36108 9.97722 3.36108 12V4.66667Z"
          fill={`url(#paint4_linear_568_7894-${uid})`}
        />
        <path
          d="M3.36108 4.66667C3.36108 2.64389 5.00497 1 7.02775 1H19.5555C20.735 1 21.6944 1.95944 21.6944 3.13889V6.19444C21.6944 7.37389 20.735 8.33333 19.5555 8.33333H7.02775C5.00497 8.33333 3.36108 9.97722 3.36108 12V4.66667Z"
          fill={`url(#paint5_radial_568_7894-${uid})`}
          fillOpacity="0.8"
        />
        <path
          d="M8.09721 11.3889H2.29165C1.19475 11.3889 0.305542 12.2781 0.305542 13.375V19.1806C0.305542 20.2775 1.19475 21.1667 2.29165 21.1667H8.09721C9.19411 21.1667 10.0833 20.2775 10.0833 19.1806V13.375C10.0833 12.2781 9.19411 11.3889 8.09721 11.3889Z"
          fill={`url(#paint6_radial_568_7894-${uid})`}
        />
        <path
          d="M8.09721 11.3889H2.29165C1.19475 11.3889 0.305542 12.2781 0.305542 13.375V19.1806C0.305542 20.2775 1.19475 21.1667 2.29165 21.1667H8.09721C9.19411 21.1667 10.0833 20.2775 10.0833 19.1806V13.375C10.0833 12.2781 9.19411 11.3889 8.09721 11.3889Z"
          fill={`url(#paint7_radial_568_7894-${uid})`}
          fillOpacity="0.65"
        />
        <path
          d="M8.54947 13.485L7.34558 19.0705H5.90947L5.20058 15.7217L4.45503 19.0767H3.00058L1.84558 13.4911H3.03114L3.74614 17.1761L4.45503 13.4911H5.90947L6.64891 17.1761L7.34558 13.4911H8.54947V13.485Z"
          fill="white"
        />
      </g>
      <defs>
        <radialGradient
          id={`paint0_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(22.3756 22.8558) scale(29.0706 12.3139)"
        >
          <stop offset="0.18" stopColor="#1657F4" />
          <stop offset="0.57" stopColor="#0036C4" />
        </radialGradient>
        <linearGradient
          id={`paint1_linear_568_7894-${uid}`}
          x1="3.36108"
          y1="12.6111"
          x2="17.3983"
          y2="12.6111"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#66C0FF" />
          <stop offset="0.26" stopColor="#0094F0" />
        </linearGradient>
        <radialGradient
          id={`paint2_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(20.1694 9.6021) rotate(133.55) scale(17.9422 44.1956)"
        >
          <stop offset="0.14" stopColor="#D471FF" />
          <stop offset="0.83" stopColor="#509DF5" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`paint3_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(19.7554 13.5271) rotate(90) scale(11.3789 62.1194)"
        >
          <stop offset="0.28" stopColor="#4F006F" stopOpacity="0" />
          <stop offset="1" stopColor="#4F006F" />
        </radialGradient>
        <linearGradient
          id={`paint4_linear_568_7894-${uid}`}
          x1="3.36108"
          y1="6.36556"
          x2="21.6944"
          y2="6.67111"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#9DEAFF" />
          <stop offset="0.2" stopColor="#3BD5FF" />
        </linearGradient>
        <radialGradient
          id={`paint5_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(21.0889 -0.865625) rotate(166.85) scale(18.0217 43.1689)"
        >
          <stop offset="0.06" stopColor="#E4A7FE" />
          <stop offset="0.54" stopColor="#E4A7FE" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id={`paint6_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(0.1982 10.0878) rotate(45) scale(13.8294)"
        >
          <stop offset="0.08" stopColor="#367AF2" />
          <stop offset="0.87" stopColor="#001A8F" />
        </radialGradient>
        <radialGradient
          id={`paint7_radial_568_7894-${uid}`}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(6.92681 17.2262) rotate(90) scale(6.84444 7.80389)"
        >
          <stop offset="0.59" stopColor="#2763E5" stopOpacity="0" />
          <stop offset="0.97" stopColor="#58AAFE" />
        </radialGradient>
        <clipPath id={`clip0_568_7894-${uid}`}>
          <rect width="21.3889" height="22" fill="white" transform="translate(0.305542 1)" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * @review - 2026-08-10
 * Lo `style` dei due path della "pagina" arrivava dall'export Inkscape come
 * stringa CSS grezza: in JSX `style` vuole un oggetto, quindi il primo path
 * (che qualcuno aveva iniziato a convertire a mano) non compilava proprio e il
 * secondo sarebbe esploso a runtime ("style prop expects a mapping"). Le
 * proprietà sono le stesse dell'originale, solo in camelCase, ed essendo
 * identiche fra i due path stanno in una costante unica a livello di modulo
 * invece di essere ricreate a ogni render.
 * Il cast a CSSProperties serve perché `shapePadding`, `solidColor` e
 * `solidOpacity` sono proprietà SVG 2 che csstype non conosce ancora.
 * Stesso trattamento per il path del testo "PDF" (`letter-spacing` e
 * `word-spacing` -> camelCase): lì è caduto solo
 * `-inkscape-font-specification`, che è metadato dell'editor senza effetto sul
 * rendering e che React rifiuterebbe comunque (chiave non camelCase e non
 * custom property, quindi warning a ogni render).
 */
const PDF_PAGE_STYLE = {
  lineHeight: "normal",
  fontVariantLigatures: "normal",
  fontVariantPosition: "normal",
  fontVariantCaps: "normal",
  fontVariantNumeric: "normal",
  fontVariantAlternates: "normal",
  fontFeatureSettings: "normal",
  textIndent: 0,
  textAlign: "start",
  textDecorationLine: "none",
  textDecorationStyle: "solid",
  textDecorationColor: "#000000",
  textTransform: "none",
  textOrientation: "mixed",
  whiteSpace: "normal",
  shapePadding: 0,
  isolation: "auto",
  mixBlendMode: "normal",
  solidColor: "#000000",
  solidOpacity: 1,
} as CSSProperties

export function Pdf({ size = 24 }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 75.320129 92.604164"
    >
      <g transform="translate(53.548057 -183.975276) scale(1.4843)">
        <path
          fill="#ff2116"
          d="M-29.632812 123.94727c-3.551967 0-6.44336 2.89347-6.44336 6.44531v49.49804c0 3.55185 2.891393 6.44532 6.44336 6.44532H8.2167969c3.5519661 0 6.4433591-2.89335 6.4433591-6.44532v-40.70117s.101353-1.19181-.416015-2.35156c-.484969-1.08711-1.275391-1.84375-1.275391-1.84375a1.0584391 1.0584391 0 0 0-.0059-.008l-9.3906254-9.21094a1.0584391 1.0584391 0 0 0-.015625-.0156s-.8017392-.76344-1.9902344-1.27344c-1.39939552-.6005-2.8417968-.53711-2.8417968-.53711l.021484-.002z"
          color="#000"
          fontFamily="ibm-plex-sans"
          overflow="visible"
          paintOrder="markers fill stroke"
          style={PDF_PAGE_STYLE}
        />
        <path
          fill="#f5f5f5"
          d="M-29.632812 126.06445h28.3789058a1.0584391 1.0584391 0 0 0 .021484 0s1.13480448.011 1.96484378.36719c.79889772.34282 1.36536982.86176 1.36914062.86524.0000125.00001.00391.004.00391.004l9.3671868 9.18945s.564354.59582.837891 1.20899c.220779.49491.234375 1.40039.234375 1.40039a1.0584391 1.0584391 0 0 0-.002.0449v40.74609c0 2.41592-1.910258 4.32813-4.3261717 4.32813H-29.632812c-2.415914 0-4.326172-1.91209-4.326172-4.32813v-49.49804c0-2.41603 1.910258-4.32813 4.326172-4.32813z"
          color="#000"
          fontFamily="sans-serif"
          overflow="visible"
          paintOrder="markers fill stroke"
          style={PDF_PAGE_STYLE}
        />
        <path
          fill="#ff2116"
          d="M-23.40766 161.09299c-1.45669-1.45669.11934-3.45839 4.39648-5.58397l2.69124-1.33743 1.04845-2.29399c.57665-1.26169 1.43729-3.32036 1.91254-4.5748l.8641-2.28082-.59546-1.68793c-.73217-2.07547-.99326-5.19438-.52872-6.31588.62923-1.51909 2.69029-1.36323 3.50626.26515.63727 1.27176.57212 3.57488-.18329 6.47946l-.6193 2.38125.5455.92604c.30003.50932 1.1764 1.71867 1.9475 2.68743l1.44924 1.80272 1.8033728-.23533c5.72900399-.74758 7.6912472.523 7.6912472 2.34476 0 2.29921-4.4984914 2.48899-8.2760865-.16423-.8499666-.59698-1.4336605-1.19001-1.4336605-1.19001s-2.3665326.48178-3.531704.79583c-1.202707.32417-1.80274.52719-3.564509 1.12186 0 0-.61814.89767-1.02094 1.55026-1.49858 2.4279-3.24833 4.43998-4.49793 5.1723-1.3991.81993-2.86584.87582-3.60433.13733zm2.28605-.81668c.81883-.50607 2.47616-2.46625 3.62341-4.28553l.46449-.73658-2.11497 1.06339c-3.26655 1.64239-4.76093 3.19033-3.98386 4.12664.43653.52598.95874.48237 2.01093-.16792zm21.21809-5.95578c.80089-.56097.68463-1.69142-.22082-2.1472-.70466-.35471-1.2726074-.42759-3.1031574-.40057-1.1249.0767-2.9337647.3034-3.2403347.37237 0 0 .993716.68678 1.434896.93922.58731.33544 2.0145161.95811 3.0565161 1.27706 1.02785.31461 1.6224.28144 2.0729-.0409zm-8.53152-3.54594c-.4847-.50952-1.30889-1.57296-1.83152-2.3632-.68353-.89643-1.02629-1.52887-1.02629-1.52887s-.4996 1.60694-.90948 2.57394l-1.27876 3.16076-.37075.71695s1.971043-.64627 2.97389-.90822c1.0621668-.27744 3.21787-.70134 3.21787-.70134zm-2.74938-11.02573c.12363-1.0375.1761-2.07346-.15724-2.59587-.9246-1.01077-2.04057-.16787-1.85154 2.23517.0636.8084.26443 2.19033.53292 3.04209l.48817 1.54863.34358-1.16638c.18897-.64151.47882-2.02015.64411-3.06364z"
        />
        <path
          fill="#2c2c2c"
          d="M-20.930423 167.83862h2.364986q1.133514 0 1.840213.2169.706698.20991 1.189489.9446.482795.72769.482795 1.75625 0 .94459-.391832 1.6233-.391833.67871-1.056548.97958-.65772.30087-2.02913.30087h-.818651v3.72941h-1.581322zm1.581322 1.22447v3.33058h.783664q1.049552 0 1.44838-.39184.405826-.39183.405826-1.27345 0-.65772-.265887-1.06355-.265884-.41282-.587747-.50378-.314866-.098-1.000572-.098zm5.50664-1.22447h2.148082q1.560333 0 2.4909318.55276.9375993.55276 1.4133973 1.6443.482791 1.09153.482791 2.42096 0 1.3994-.4338151 2.49793-.4268149 1.09153-1.3154348 1.76324-.8816233.67172-2.5189212.67172h-2.267031zm1.581326 1.26645v7.018h.657715q1.378411 0 2.001144-.9516.6227329-.95858.6227329-2.5539 0-3.5125-2.6238769-3.5125zm6.4722254-1.26645h5.30372941v1.26645H-4.2075842v2.85478h2.9807225v1.26646h-2.9807225v4.16322h-1.5813254z"
          fontFamily="ibm-plex-sans"
          letterSpacing="0"
          wordSpacing="4.26000023"
          style={{ lineHeight: "125%" }}
        />
      </g>
    </svg>
  )
}

export function Apple({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M15.9595 6.12988C16.1089 6.12988 16.3413 6.14648 16.6567 6.17969C16.9777 6.20736 17.3402 6.28483 17.7441 6.41211C18.1536 6.53939 18.5687 6.74691 18.9893 7.03467C19.4098 7.32243 19.7972 7.72363 20.1514 8.23828C20.1237 8.26042 19.9909 8.35726 19.7529 8.52881C19.5205 8.69482 19.2576 8.94108 18.9644 9.26758C18.6766 9.59408 18.422 10.0063 18.2007 10.5044C17.9793 11.0024 17.8687 11.5918 17.8687 12.2725C17.8687 12.8978 17.96 13.4484 18.1426 13.9243C18.3307 14.3947 18.5632 14.7987 18.8398 15.1362C19.1165 15.4683 19.3932 15.7394 19.6699 15.9497C19.9521 16.1545 20.1901 16.3066 20.3838 16.4062C20.5775 16.5059 20.6826 16.5584 20.6992 16.564C20.6992 16.5861 20.6466 16.7438 20.5415 17.0371C20.4419 17.3304 20.2869 17.7012 20.0767 18.1494C19.8664 18.5977 19.5924 19.0708 19.2549 19.5688C18.9505 20.0005 18.6351 20.4155 18.3086 20.814C17.9876 21.2179 17.6335 21.5472 17.2461 21.8018C16.8643 22.0563 16.4354 22.1836 15.9595 22.1836C15.5942 22.1836 15.2843 22.1393 15.0298 22.0508C14.7752 21.9678 14.5317 21.8682 14.2993 21.752C14.0669 21.6413 13.8096 21.5444 13.5273 21.4614C13.2451 21.3784 12.8965 21.3369 12.4814 21.3369C12.0775 21.3369 11.7261 21.3784 11.4272 21.4614C11.134 21.5444 10.8628 21.6413 10.6138 21.752C10.3647 21.8682 10.1102 21.9678 9.8501 22.0508C9.59001 22.1393 9.29671 22.1836 8.97021 22.1836C8.52751 22.1836 8.12354 22.0618 7.7583 21.8184C7.39307 21.5804 7.04167 21.2594 6.7041 20.8555C6.37207 20.4515 6.02897 20.0033 5.6748 19.5107C5.2653 18.9297 4.89176 18.2573 4.5542 17.4937C4.22217 16.7244 3.95654 15.9137 3.75732 15.0615C3.55811 14.2038 3.4585 13.346 3.4585 12.4883C3.4585 11.459 3.61068 10.5487 3.91504 9.75732C4.2194 8.96598 4.62614 8.30192 5.13525 7.76514C5.64437 7.22835 6.21436 6.82161 6.84521 6.54492C7.47607 6.26823 8.12077 6.12988 8.7793 6.12988C9.24414 6.12988 9.68132 6.21289 10.0908 6.37891C10.5059 6.53939 10.8905 6.69987 11.2446 6.86035C11.6043 7.02083 11.9308 7.10107 12.2241 7.10107C12.5008 7.10107 12.8273 7.02083 13.2036 6.86035C13.5854 6.69987 14.006 6.53939 14.4653 6.37891C14.9246 6.21289 15.4227 6.12988 15.9595 6.12988ZM15.2041 4.39502C14.8499 4.82666 14.4017 5.18636 13.8594 5.47412C13.3226 5.75635 12.8135 5.89746 12.332 5.89746C12.2324 5.89746 12.1383 5.88916 12.0498 5.87256C12.0443 5.84489 12.036 5.79508 12.0249 5.72314C12.0138 5.64567 12.0083 5.5682 12.0083 5.49072C12.0083 4.94287 12.1245 4.41439 12.3569 3.90527C12.5949 3.39062 12.866 2.96175 13.1704 2.61865C13.5522 2.16488 14.0337 1.78857 14.6147 1.48975C15.1958 1.18538 15.752 1.02214 16.2832 1C16.3109 1.12728 16.3247 1.26839 16.3247 1.42334C16.3247 1.97119 16.2196 2.50521 16.0093 3.02539C15.8045 3.54004 15.5361 3.99658 15.2041 4.39502Z"
        fill="#3C3C3C"
      />
    </svg>
  )
}

export function PrivateServer({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clip-rule="evenodd"
        d="M21.1013 4H2.8977C2.36766 4 1.93152 4.43615 1.93152 4.96618V10.1138C1.93152 10.6438 2.36766 11.08 2.8977 11.08H21.1022C21.3685 11.08 21.61 10.9716 21.7858 10.7966L21.7841 10.7949C21.9591 10.6191 22.0684 10.3784 22.0684 10.113L22.0675 4.9662C22.0675 4.43617 21.6322 4 21.1013 4ZM21.1013 12.92H2.8977C2.36766 12.92 1.93152 13.3562 1.93152 13.8862V19.0338C1.93152 19.5639 2.36766 20 2.8977 20H21.1022C21.3685 20 21.61 19.8916 21.7858 19.7166L21.7841 19.7149C21.9591 19.54 22.0684 19.2984 22.0684 19.033L22.0675 13.8862C22.0675 13.3562 21.6322 12.92 21.1013 12.92ZM5.79281 15.28C6.44405 15.28 6.97236 15.8084 6.97236 16.4596C6.97236 17.1117 6.44403 17.6391 5.79281 17.6391C5.1416 17.6391 4.61327 17.1108 4.61327 16.4596C4.61327 15.8083 5.1416 15.28 5.79281 15.28ZM5.79281 6.36001C6.44405 6.36001 6.97236 6.88834 6.97236 7.53956C6.97236 8.19079 6.44403 8.7191 5.79281 8.7191C5.1416 8.7191 4.61327 8.19077 4.61327 7.53956C4.61327 6.88832 5.1416 6.36001 5.79281 6.36001Z"
        fill="#3C3C3C"
      />
    </svg>
  )
}

export function Lock({ size = 24, color = "#f20050" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 27 27"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 13C0 5.8203 5.8203 0 13 0C20.1797 0 26 5.8203 26 13C26 20.1797 20.1797 26 13 26C5.8203 26 0 20.1797 0 13Z"
        fill={color}
      />
      <path
        d="M13 0.5C19.9036 0.5 25.5 6.09644 25.5 13C25.5 19.9036 19.9036 25.5 13 25.5C6.09644 25.5 0.5 19.9036 0.5 13C0.5 6.09644 6.09644 0.5 13 0.5Z"
        stroke="#3C3C3C"
        strokeOpacity="0.08"
        style={{ mixBlendMode: "multiply" }}
      />
      <path
        d="M10.0663 19.4157C9.57301 19.4157 9.19713 19.2814 8.9386 19.0126C8.68347 18.7439 8.55591 18.3459 8.55591 17.8186V13.0375C8.55591 12.5137 8.68347 12.1174 8.9386 11.8487C9.19713 11.5799 9.57301 11.4456 10.0663 11.4456H16.3322C16.822 11.4456 17.1945 11.5799 17.4496 11.8487C17.7082 12.1174 17.8374 12.5137 17.8374 13.0375V17.8186C17.8374 18.3459 17.7082 18.7439 17.4496 19.0126C17.1945 19.2814 16.822 19.4157 16.3322 19.4157H10.0663ZM9.79072 11.9762V9.9301C9.79072 9.14431 9.9455 8.48098 10.2551 7.94011C10.568 7.39584 10.9813 6.98253 11.495 6.70019C12.012 6.41785 12.5784 6.27668 13.1941 6.27668C13.6601 6.27668 14.0973 6.35662 14.5055 6.5165C14.9171 6.67298 15.2794 6.9077 15.5923 7.22065C15.9087 7.53021 16.157 7.9129 16.3373 8.36872C16.5176 8.82115 16.6077 9.34161 16.6077 9.9301V11.9762H15.3933V9.83826C15.3933 9.33481 15.2947 8.90449 15.0974 8.54731C14.9001 8.19014 14.6347 7.9163 14.3014 7.7258C13.9714 7.53531 13.6023 7.44006 13.1941 7.44006C12.7893 7.44006 12.4202 7.53531 12.0869 7.7258C11.7569 7.9163 11.495 8.19014 11.3011 8.54731C11.1072 8.90449 11.0102 9.33481 11.0102 9.83826V11.9762H9.79072Z"
        fill="#F7F7F7"
      />
    </svg>
  )
}

export function Check({ size = 24, color = "#f20050" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 27 27"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 13C0 5.8203 5.8203 0 13 0C20.1797 0 26 5.8203 26 13C26 20.1797 20.1797 26 13 26C5.8203 26 0 20.1797 0 13Z"
        fill={color}
      />
      <path
        d="M13 0.5C19.9036 0.5 25.5 6.09644 25.5 13C25.5 19.9036 19.9036 25.5 13 25.5C6.09644 25.5 0.5 19.9036 0.5 13C0.5 6.09644 6.09644 0.5 13 0.5Z"
        stroke="#3C3C3C"
        strokeOpacity="0.08"
        style={{ mixBlendMode: "multiply" }}
      />
      <path
        d="M11.8317 18.9157C11.4712 18.9157 11.1684 18.7694 10.9235 18.4769L7.5303 14.354C7.42484 14.2349 7.35001 14.1193 7.30579 14.007C7.26497 13.8914 7.24455 13.774 7.24455 13.655C7.24455 13.3794 7.3347 13.1532 7.51499 12.9763C7.69868 12.7994 7.93 12.711 8.20893 12.711C8.52189 12.711 8.78212 12.8385 8.98962 13.0937L11.8062 16.5838L17.3476 7.84316C17.4632 7.65947 17.5857 7.53021 17.715 7.45537C17.8476 7.38053 18.0075 7.34311 18.1946 7.34311C18.4735 7.34311 18.7032 7.43156 18.8834 7.60845C19.0637 7.78193 19.1539 8.00474 19.1539 8.27688C19.1539 8.37893 19.1369 8.48438 19.1029 8.59324C19.0688 8.70209 19.0127 8.81435 18.9345 8.93L12.7502 18.4411C12.6447 18.601 12.5138 18.7201 12.3573 18.7983C12.2042 18.8766 12.029 18.9157 11.8317 18.9157Z"
        fill="#F7F7F7"
      />
    </svg>
  )
}

// ================================================= \\
// =================== HEADER ====================== \\
// ================================================= \\

export function PersonalAccess({ size = 24, active = true, color }: IconProps) {
  const fillColor = color ? color : active ? "#f20050" : "#3c3c3c"
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 10.667C0 9.56242 0.89543 8.66699 2 8.66699H4.66667C5.77124 8.66699 6.66667 9.56242 6.66667 10.667V13.3337C6.66667 14.4382 5.77124 15.3337 4.66667 15.3337H2C0.895429 15.3337 0 14.4382 0 13.3337V10.667Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 2C8.6665 0.895431 9.56193 0 10.6665 0H13.3332C14.4377 0 15.3332 0.895431 15.3332 2V4.70703C15.3332 5.8116 14.4377 6.70703 13.3332 6.70703H10.6665C9.56193 6.70703 8.6665 5.8116 8.6665 4.70703V2Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 10.707C8.6665 9.60246 9.56193 8.70703 10.6665 8.70703H13.3332C14.4377 8.70703 15.3332 9.60246 15.3332 10.707V22C15.3332 23.1046 14.4377 24 13.3332 24H10.6665C9.56193 24 8.6665 23.1046 8.6665 22V10.707Z"
        fill={fillColor}
      />
      <path
        d="M17.3335 10.667C17.3335 9.56242 18.2289 8.66699 19.3335 8.66699H22.0002C23.1047 8.66699 24.0002 9.56242 24.0002 10.667V13.3337C24.0002 14.4382 23.1047 15.3337 22.0002 15.3337H19.3335C18.2289 15.3337 17.3335 14.4382 17.3335 13.3337V10.667Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function CompanyAccess({ size = 24, active = true }: IconProps) {
  const fillColor = active ? "#f20050" : "#3c3c3c"
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 10.667C0 9.56242 0.89543 8.66699 2 8.66699H4.66667C5.77124 8.66699 6.66667 9.56242 6.66667 10.667V22C6.66667 23.1046 5.77124 24 4.66667 24H2C0.895429 24 0 23.1046 0 22V10.667Z"
        fill={fillColor}
      />
      <path
        d="M17.3335 10.667C17.3335 9.56242 18.2289 8.66699 19.3335 8.66699H22.0002C23.1047 8.66699 24.0002 9.56242 24.0002 10.667V22C24.0002 23.1046 23.1047 24 22.0002 24H19.3335C18.2289 24 17.3335 23.1046 17.3335 22V10.667Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 2C8.6665 0.895431 9.56193 0 10.6665 0H13.3332C14.4377 0 15.3332 0.89543 15.3332 2V13.334C15.3332 14.4386 14.4377 15.334 13.3332 15.334H10.6665C9.56193 15.334 8.6665 14.4386 8.6665 13.334V2Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function WorkSelection({ size = 24, active = true }: IconProps) {
  const fillColor = active ? "#f20050" : "#3c3c3c"
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 2C0 0.895429 0.89543 0 2 0H13.3333C14.4379 0 15.3333 0.89543 15.3333 2V4.66667C15.3333 5.77124 14.4379 6.66667 13.3333 6.66667H2C0.895429 6.66667 0 5.77124 0 4.66667V2Z"
        fill={fillColor}
      />
      <path
        d="M0 10.6667C0 9.5621 0.89543 8.66667 2 8.66667H13.3333C14.4379 8.66667 15.3333 9.5621 15.3333 10.6667V13.3333C15.3333 14.4379 14.4379 15.3333 13.3333 15.3333H2C0.895429 15.3333 0 14.4379 0 13.3333V10.6667Z"
        fill={fillColor}
      />
      <path
        d="M0 19.3333C0 18.2288 0.89543 17.3333 2 17.3333H13.3333C14.4379 17.3333 15.3333 18.2288 15.3333 19.3333V22C15.3333 23.1046 14.4379 24 13.3333 24H2C0.895429 24 0 23.1046 0 22V19.3333Z"
        fill={fillColor}
      />
      <path
        d="M17.3333 2C17.3333 0.895429 18.2288 0 19.3333 0H22C23.1046 0 24 0.89543 24 2V4.66667C24 5.77124 23.1046 6.66667 22 6.66667H19.3333C18.2288 6.66667 17.3333 5.77124 17.3333 4.66667V2Z"
        fill={fillColor}
      />
      <path
        d="M17.3333 10.6667C17.3333 9.5621 18.2288 8.66667 19.3333 8.66667H22C23.1046 8.66667 24 9.5621 24 10.6667V13.3333C24 14.4379 23.1046 15.3333 22 15.3333H19.3333C18.2288 15.3333 17.3333 14.4379 17.3333 13.3333V10.6667Z"
        fill={fillColor}
      />
      <path
        d="M17.3333 19.3333C17.3333 18.2288 18.2288 17.3333 19.3333 17.3333H22C23.1046 17.3333 24 18.2288 24 19.3333V22C24 23.1046 23.1046 24 22 24H19.3333C18.2288 24 17.3333 23.1046 17.3333 22V19.3333Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function ResourceManager({ size = 24, active = true }: IconProps) {
  const fillColor = active ? "#f20050" : "#3c3c3c"
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 2C0 0.895429 0.89543 0 2 0H4.66667C5.77124 0 6.66667 0.89543 6.66667 2V4.66667C6.66667 5.77124 5.77124 6.66667 4.66667 6.66667H2C0.895429 6.66667 0 5.77124 0 4.66667V2Z"
        fill={fillColor}
      />
      <path
        d="M0 10.6667C0 9.56209 0.89543 8.66667 2 8.66667H4.66667C5.77124 8.66667 6.66667 9.5621 6.66667 10.6667V13.3333C6.66667 14.4379 5.77124 15.3333 4.66667 15.3333H2C0.895429 15.3333 0 14.4379 0 13.3333V10.6667Z"
        fill={fillColor}
      />
      <path
        d="M8.66667 2C8.66667 0.895429 9.5621 0 10.6667 0H13.3333C14.4379 0 15.3333 0.89543 15.3333 2V4.66667C15.3333 5.77124 14.4379 6.66667 13.3333 6.66667H10.6667C9.5621 6.66667 8.66667 5.77124 8.66667 4.66667V2Z"
        fill={fillColor}
      />
      <path
        d="M8.66667 10.6667C8.66667 9.5621 9.5621 8.66667 10.6667 8.66667H13.3333C14.4379 8.66667 15.3333 9.5621 15.3333 10.6667V13.3333C15.3333 14.4379 14.4379 15.3333 13.3333 15.3333H10.6667C9.5621 15.3333 8.66667 14.4379 8.66667 13.3333V10.6667Z"
        fill={fillColor}
      />
      <path
        d="M8.66667 19.3333C8.66667 18.2288 9.5621 17.3333 10.6667 17.3333H13.3333C14.4379 17.3333 15.3333 18.2288 15.3333 19.3333V22C15.3333 23.1046 14.4379 24 13.3333 24H10.6667C9.5621 24 8.66667 23.1046 8.66667 22V19.3333Z"
        fill={fillColor}
      />
      <path
        d="M17.3333 2C17.3333 0.89543 18.2288 0 19.3333 0H22C23.1046 0 24 0.895431 24 2V22C24 23.1046 23.1046 24 22 24H19.3333C18.2288 24 17.3333 23.1046 17.3333 22V2Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function Project({ size = 24, active = true }: IconProps) {
  const fillColor = active ? "#f20050" : "#3c3c3c"
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 2C0 0.89543 0.89543 0 2 0H4.66667C5.77124 0 6.66667 0.895431 6.66667 2V22C6.66667 23.1046 5.77124 24 4.66667 24H2C0.895429 24 0 23.1046 0 22V2Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 2C8.6665 0.895429 9.56193 0 10.6665 0H22.0002C23.1047 0 24.0002 0.89543 24.0002 2V13.3333C24.0002 14.4379 23.1047 15.3333 22.0002 15.3333H10.6665C9.56194 15.3333 8.6665 14.4379 8.6665 13.3333V2Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 19.3333C8.6665 18.2288 9.56193 17.3333 10.6665 17.3333H22.0002C23.1047 17.3333 24.0002 18.2288 24.0002 19.3333V22C24.0002 23.1046 23.1047 24 22.0002 24H10.6665C9.56194 24 8.6665 23.1046 8.6665 22V19.3333Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function Team({ size = 24, active = true, color = "#f20050" }: IconProps) {
  const fillColor = !color ? (active ? "#f20050" : "#3c3c3c") : color
  return (
    <svg
      width={size}
      height={size}
      className="p-0 m-0 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 10.667C0 9.56242 0.89543 8.66699 2 8.66699H4.66667C5.77124 8.66699 6.66667 9.56242 6.66667 10.667V13.3337C6.66667 14.4382 5.77124 15.3337 4.66667 15.3337H2C0.895429 15.3337 0 14.4382 0 13.3337V10.667Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 2C8.6665 0.895429 9.56193 0 10.6665 0H13.3332C14.4377 0 15.3332 0.89543 15.3332 2V4.66667C15.3332 5.77124 14.4377 6.66667 13.3332 6.66667H10.6665C9.56193 6.66667 8.6665 5.77124 8.6665 4.66667V2Z"
        fill={fillColor}
      />
      <path
        d="M8.6665 19.333C8.6665 18.2284 9.56193 17.333 10.6665 17.333H13.3332C14.4377 17.333 15.3332 18.2284 15.3332 19.333V21.9997C15.3332 23.1042 14.4377 23.9997 13.3332 23.9997H10.6665C9.56193 23.9997 8.6665 23.1042 8.6665 21.9997V19.333Z"
        fill={fillColor}
      />
      <path
        d="M17.3335 10.667C17.3335 9.56242 18.2289 8.66699 19.3335 8.66699H22.0002C23.1047 8.66699 24.0002 9.56242 24.0002 10.667V13.3337C24.0002 14.4382 23.1047 15.3337 22.0002 15.3337H19.3335C18.2289 15.3337 17.3335 14.4382 17.3335 13.3337V10.667Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function Profile({ size = 40, active = true, className }: IconProps) {
  const fillColor = active ? "#f20050" : "#878787"
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="20" fill={fillColor} />
      <path
        d="M8 18.667C8 17.5624 8.89543 16.667 10 16.667H12.6667C13.7712 16.667 14.6667 17.5624 14.6667 18.667V21.3337C14.6667 22.4382 13.7712 23.3337 12.6667 23.3337H10C8.89543 23.3337 8 22.4382 8 21.3337V18.667Z"
        fill="#FDFDFD"
      />
      <path
        d="M16.6665 10C16.6665 8.89543 17.5619 8 18.6665 8H21.3332C22.4377 8 23.3332 8.89543 23.3332 10V12.707C23.3332 13.8116 22.4377 14.707 21.3332 14.707H18.6665C17.5619 14.707 16.6665 13.8116 16.6665 12.707V10Z"
        fill="#FDFDFD"
      />
      <path
        d="M16.6665 18.707C16.6665 17.6025 17.5619 16.707 18.6665 16.707H21.3332C22.4377 16.707 23.3332 17.6025 23.3332 18.707V30C23.3332 31.1046 22.4377 32 21.3332 32H18.6665C17.5619 32 16.6665 31.1046 16.6665 30V18.707Z"
        fill="#FDFDFD"
      />
      <path
        d="M25.3335 18.667C25.3335 17.5624 26.2289 16.667 27.3335 16.667H30.0002C31.1047 16.667 32.0002 17.5624 32.0002 18.667V21.3337C32.0002 22.4382 31.1047 23.3337 30.0002 23.3337H27.3335C26.2289 23.3337 25.3335 22.4382 25.3335 21.3337V18.667Z"
        fill="#FDFDFD"
      />
    </svg>
  )
}

export function ProfileSecondary({ size = 40, active = true, className }: IconProps) {
  const fillColor = active ? "#f20050" : "#878787"
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 18.667C8 17.5624 8.89543 16.667 10 16.667H12.6667C13.7712 16.667 14.6667 17.5624 14.6667 18.667V21.3337C14.6667 22.4382 13.7712 23.3337 12.6667 23.3337H10C8.89543 23.3337 8 22.4382 8 21.3337V18.667Z"
        fill={fillColor}
      />
      <path
        d="M16.6665 10C16.6665 8.89543 17.5619 8 18.6665 8H21.3332C22.4377 8 23.3332 8.89543 23.3332 10V12.707C23.3332 13.8116 22.4377 14.707 21.3332 14.707H18.6665C17.5619 14.707 16.6665 13.8116 16.6665 12.707V10Z"
        fill={fillColor}
      />
      <path
        d="M16.6665 18.707C16.6665 17.6025 17.5619 16.707 18.6665 16.707H21.3332C22.4377 16.707 23.3332 17.6025 23.3332 18.707V30C23.3332 31.1046 22.4377 32 21.3332 32H18.6665C17.5619 32 16.6665 31.1046 16.6665 30V18.707Z"
        fill={fillColor}
      />
      <path
        d="M25.3335 18.667C25.3335 17.5624 26.2289 16.667 27.3335 16.667H30.0002C31.1047 16.667 32.0002 17.5624 32.0002 18.667V21.3337C32.0002 22.4382 31.1047 23.3337 30.0002 23.3337H27.3335C26.2289 23.3337 25.3335 22.4382 25.3335 21.3337V18.667Z"
        fill={fillColor}
      />
    </svg>
  )
}

export function Company({ size = 40 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="20" fill="#878787" />
      <path
        d="M8 14.332C8 13.2275 8.89543 12.332 10 12.332H12.6667C13.7712 12.332 14.6667 13.2275 14.6667 14.332V25.665C14.6667 26.7696 13.7712 27.665 12.6667 27.665H10C8.89543 27.665 8 26.7696 8 25.665V14.332Z"
        fill="#F7F7F7"
      />
      <path
        d="M25.3335 14.332C25.3335 13.2275 26.2289 12.332 27.3335 12.332H30.0002C31.1047 12.332 32.0002 13.2275 32.0002 14.332V25.665C32.0002 26.7696 31.1047 27.665 30.0002 27.665H27.3335C26.2289 27.665 25.3335 26.7696 25.3335 25.665V14.332Z"
        fill="#F7F7F7"
      />
      <path
        d="M16.6253 14.332C16.6253 13.2275 17.5208 12.332 18.6253 12.332H21.292C22.3966 12.332 23.292 13.2275 23.292 14.332V25.666C23.292 26.7706 22.3966 27.666 21.292 27.666H18.6253C17.5208 27.666 16.6253 26.7706 16.6253 25.666V14.332Z"
        fill="#F7F7F7"
      />
    </svg>
  )
}

export function Work({ size = 40 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="20" fill="#878787" />
      <path
        d="M16.6667 10C16.6667 8.89543 17.5621 8 18.6667 8H30C31.1046 8 32 8.89543 32 10V12.6667C32 13.7712 31.1046 14.6667 30 14.6667H18.6667C17.5621 14.6667 16.6667 13.7712 16.6667 12.6667V10Z"
        fill="#F7F7F7"
      />
      <path
        d="M8 18.6667C8 17.5621 8.89543 16.6667 10 16.6667H21.3333C22.4379 16.6667 23.3333 17.5621 23.3333 18.6667V21.3333C23.3333 22.4379 22.4379 23.3333 21.3333 23.3333H10C8.89543 23.3333 8 22.4379 8 21.3333V18.6667Z"
        fill="#F7F7F7"
      />
      <path
        d="M8 27.3333C8 26.2288 8.89543 25.3333 10 25.3333H21.3333C22.4379 25.3333 23.3333 26.2288 23.3333 27.3333V30C23.3333 31.1046 22.4379 32 21.3333 32H10C8.89543 32 8 31.1046 8 30V27.3333Z"
        fill="#F7F7F7"
      />
      <path
        d="M25.3333 18.6667C25.3333 17.5621 26.2288 16.6667 27.3333 16.6667H30C31.1046 16.6667 32 17.5621 32 18.6667V21.3333C32 22.4379 31.1046 23.3333 30 23.3333H27.3333C26.2288 23.3333 25.3333 22.4379 25.3333 21.3333V18.6667Z"
        fill="#F7F7F7"
      />
      <path
        d="M25.3333 27.3333C25.3333 26.2288 26.2288 25.3333 27.3333 25.3333H30C31.1046 25.3333 32 26.2288 32 27.3333V30C32 31.1046 31.1046 32 30 32H27.3333C26.2288 32 25.3333 31.1046 25.3333 30V27.3333Z"
        fill="#F7F7F7"
      />
    </svg>
  )
}

export function Menu() {
  return (
    <svg width="16" height="24" viewBox="0 0 16 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2 24.0002C0.89543 24.0002 0 23.1047 0 22.0002V19.3335C0 18.2289 0.89543 17.3335 2 17.3335H13.333C14.4376 17.3335 15.333 18.2289 15.333 19.3335V22.0002C15.333 23.1047 14.4376 24.0002 13.333 24.0002H2Z"
        fill="#3C3C3C"
      />
      <path
        d="M2 6.66667C0.89543 6.66667 0 5.77124 0 4.66667V2C0 0.895429 0.89543 0 2 0H13.333C14.4376 0 15.333 0.895431 15.333 2V4.66667C15.333 5.77124 14.4376 6.66667 13.333 6.66667H2Z"
        fill="#3C3C3C"
      />
      <path
        d="M2 15.3748C0.895431 15.3748 0 14.4794 0 13.3748V10.7082C0 9.6036 0.89543 8.70817 2 8.70817H13.334C14.4386 8.70817 15.334 9.6036 15.334 10.7082V13.3748C15.334 14.4794 14.4386 15.3748 13.334 15.3748H2Z"
        fill="#3C3C3C"
      />
    </svg>
  )
}

// ================================================= \\
// =================== SIDEBAR ===================== \\
// ================================================= \\

export function CloseIcon({ size = 24, color = "#3C3C3C" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" rx="10" fill={color} />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="9.5"
        stroke={color}
        strokeOpacity="0.1"
        style={{ mixBlendMode: "multiply" }}
      />
      <path
        d="M16 17.7935L12.1954 21.6087C11.9549 21.8478 11.6488 21.9674 11.2771 21.9674C10.9053 21.9674 10.5992 21.8478 10.3587 21.6087C10.1196 21.3696 10 21.0652 10 20.6957C10 20.3261 10.1196 20.0217 10.3587 19.7826L14.1739 15.9674L10.3587 12.1955C10.1196 11.9549 10 11.6488 10 11.2771C10 10.9053 10.1196 10.5992 10.3587 10.3587C10.5978 10.1196 10.9022 10 11.2717 10C11.6413 10 11.9457 10.1196 12.1848 10.3587L16 14.1739L19.7719 10.3587C20.0125 10.1196 20.3186 10 20.6903 10C21.062 10 21.3682 10.1196 21.6087 10.3587C21.8696 10.6196 22 10.9293 22 11.288C22 11.6467 21.8696 11.9457 21.6087 12.1848L17.7935 15.9674L21.6087 19.772C21.8478 20.0125 21.9674 20.3186 21.9674 20.6903C21.9674 21.0621 21.8478 21.3682 21.6087 21.6087C21.3478 21.8696 21.038 22 20.6793 22C20.3207 22 20.0217 21.8696 19.7826 21.6087L16 17.7935Z"
        fill="#FDFDFD"
      />
    </svg>
  )
}

/**
 * @deprecated use `Chevron` instead.
 */
export function ChevronRight({ size = 24, className, color = "#3C3C3C" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5.19568 2.31503L5.19568 21.685C5.19568 23.7301 7.66857 24.7668 9.13875 23.3381L19.1048 13.6531C20.0376 12.7466 20.0376 11.2534 19.1048 10.3469L9.13874 0.661929C7.66857 -0.766793 5.19568 0.269947 5.19568 2.31503Z"
        fill={color}
      />
    </svg>
  )
}

export function Chevron({
  size = 16,
  className,
  direction = IconDirection.r,
  color = "#3C3C3C",
  ignoreWarnings,
}: IconProps) {
  const warnUser = () => {
    warn({
      id: "cmvatynws00032v6qn4204xem",
      detail: "L'icona `Chevron` accetta come direzione solo `l`, `t`, `r` o `b`.",
      ignoreWarnings,
    })
  }

  let rotation
  switch (direction) {
    case IconDirection.tl:
      warnUser
      break
    case IconDirection.tr:
      warnUser
      break
    case IconDirection.bl:
      warnUser
      break
    case IconDirection.br:
      warnUser
      break

    case IconDirection.t:
      rotation = 180
      break
    case IconDirection.r:
      rotation = 270
      break
    case IconDirection.b:
      rotation = 0
      break
    case IconDirection.l:
      rotation = 90
      break

    case IconDirection.center:
      warnUser
      break

    default:
      warnUser
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path
        d="M2.89429 8.09521C1.64718 8.09541 1.02314 9.60297 1.90503 10.4849L7.00953 15.5903C7.55626 16.1371 8.44326 16.1371 8.99 15.5903L14.0955 10.4849C14.977 9.60287 14.3524 8.09522 13.1052 8.09522L2.89429 8.09521Z"
        fill={color}
      />
    </svg>
  )
}

export function Folder({ size = 24, className, color = "#3C3C3C" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0.720703 2.83333C0.720703 1.82081 1.54151 1 2.55404 1H12.9432C13.9557 1 14.7766 1.82081 14.7766 2.83333V5.27778C14.7766 6.2903 13.9557 7.11111 12.9432 7.11111H2.55404C1.54152 7.11111 0.720703 6.2903 0.720703 5.27778V2.83333Z"
        fill={color}
      />
      <path
        d="M0.720703 10.7778C0.720703 9.76525 1.54151 8.94445 2.55404 8.94445H20.8874C21.8999 8.94445 22.7207 9.76526 22.7207 10.7778V21.1667C22.7207 22.1792 21.8999 23 20.8874 23H2.55404C1.54151 23 0.720703 22.1792 0.720703 21.1667V10.7778Z"
        fill={color}
      />
    </svg>
  )
}
