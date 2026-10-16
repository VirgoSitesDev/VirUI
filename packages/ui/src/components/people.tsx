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

import { useEffect, useRef, useState } from "react"
import { firstChild } from "../lib/utils"
import { createWarnings } from "@virgositesdev/design-rules"
import { Chevron } from "@virgositesdev/icons/icon"
import { IconDirection } from "@virgositesdev/icons/types"

/** Nomi legati una volta sola: le chiamate sotto prendono solo codice e dettaglio. Uno per componente. */
const warn = createWarnings("Person")
const warnTeam = createWarnings("Team")

export interface PersonProps {
  name?: string
  contact?: string
  image?: React.ReactNode
  ignoreWarnings?: boolean
}

/**
 * Component that represents a person.
 * @param name string - The name of the person.
 * @param contact string? - The contact (e.g. phone number, email, etc.).
 * @param image React.ReactNode - The image of the user (e.g. the profile picture)
 * @param ignoreWarnings boolean
 * @returns React.ReactNode
 *
 * @example <Person name="Mario" contact="mario@vir.go" image="/users/mario/propic.png" />
 */
export function Person({ name, contact, image, ignoreWarnings }: PersonProps) {
  if (image == undefined) {
    warn({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "No `image` parameter was passed to the component.",
    })
    image =
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZenC5TjFKCX0cKXO4DsSaS0ORCE8--iJTSZTwxcCARw&s=10"
  }
  if (image !== undefined && typeof image !== "string") {
    const tag = firstChild(image)
    if (tag !== "img" && tag !== "Image") {
      warn({
        ignoreWarnings,
        id: "cmvatynws00032v6qn4204xem",
        detail: "`image` must be a URL string or a single <img> element.",
      })
    }
  }
  if (name == undefined) {
    warn({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail:
        "No `name` tag was passed. This component is meant to be used with a `name` parameter.",
    })
    name = "Silvio Berlusconi"
    contact = "silvio@salviamogliagnelli.it"
  }

  return (
    <div className="flex flex-row w-full min-w-[386px] h-fit items-center gap-[12px] py-[12px] pl-[12px] pr-[20px] rounded-[20px] bg-virgo-gray-100 inset-ring-1 inset-ring-virgo-gray/[10%]">
      <div className="overflow-hidden flex shrink-0 flex-row items-center justify-center w-[42px] h-[42px] rounded-[8px] *:select-none">
        {typeof image === "string" ? <img src={image} /> : image}
      </div>
      <div className="flex min-w-0 flex-1 flex-col h-fit justify-center gap-[4px] p-0">
        <span className="truncate font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray select-none">
          {name}
        </span>
        <span className="truncate font-ibm-plex-sans font-regular text-[14px] text-virgo-gray/[60%] select-none">
          {contact}
        </span>
      </div>
    </div>
  )
}

export interface TeamProps {
  name?: string
  image?: React.ReactNode
  color?: string
  roles?: Array<{ name?: string; members?: Array<PersonProps> }>
  expanded?: boolean
  setExpanded?: () => void
  compressed?: boolean
  defaultOpen?: boolean
  transitionMs?: number
  ignoreWarnings?: boolean
}

/**
 * Component that represents a team: a collapsible card with a header (image,
 * color strip, name, chevron) and a list of roles with their members.
 * @param name string - The name of the team.
 * @param image React.ReactNode - The image of the team (e.g. the logo).
 * @param color string - The accent color of the strip next to the image.
 * @param roles Array - The roles of the team, each with its members.
 * @param defaultOpen boolean? - Whether the card starts open.
 * @param expanded boolean? - Controls the card from the outside; when passed, the card becomes fully controlled and always reflects this value instead of its internal state.
 * @param setExpanded () => void? - Called on toggle when controlled, so the caller can flip the `expanded` value it's passing in.
 * @param compressed boolean? - Sets the component in a compressed state. Useful for drag and drop.
 * @param transitionMs number? - Duration in milliseconds of the open/close animation.
 * @param ignoreWarnings boolean?
 * @returns React.ReactNode
 *
 * @example <Team name="Dipreisti" image="..." color="#f20050" roles={[{ name: "Sindaco", members: [...] }]} />
 */
export function Team({
  name,
  image,
  color,
  roles,
  expanded,
  setExpanded,
  compressed,
  defaultOpen,
  transitionMs = 200,
  ignoreWarnings,
}: TeamProps) {
  if (name == undefined) {
    warnTeam({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "No `name` parameter was passed to the component.",
    })
    name = "Dipreisti"
  }
  if (image == undefined) {
    warnTeam({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "No `image` parameter was passed to the component.",
    })
    image =
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCp-WtRFX2q6thFSJcH7RfMA-A7_6mMwHx8rREKuWIhA&s=10"
  }
  if (image !== undefined && typeof image !== "string") {
    const tag = firstChild(image)
    if (tag !== "img" && tag !== "Image") {
      warnTeam({
        ignoreWarnings,
        id: "cmvatynws00032v6qn4204xem",
        detail: "`image` must be a URL string or a single <img> element.",
      })
    }
  }
  if (color == undefined) {
    warnTeam({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "No `color` parameter was passed to the component.",
    })
    color = "#A9A8FF"
  }
  if (roles == undefined || roles.length === 0) {
    warnTeam({
      ignoreWarnings,
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail:
        "No `roles` parameter was passed. This component is meant to be used with a `roles` list.",
    })
    roles = [
      {
        name: "Sindaco di Fermo e Messiah",
        members: [
          {
            name: "Andrea Dipré",
            contact: "sindaco@comunedifermo.gov.it",
            image:
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPazu2WQqBSA5IF_-deHLXK6foKA2hNIgHh7C4vJvu9Q&s=10",
          },
        ],
      },
      {
        name: "Sudditi",
        members: [
          {
            name: "Tu",
            contact: "coglione1.sudditi@comunedifermo.gov.it",
            image: "https://media1.tenor.com/m/Q1VRv6clTvoAAAAd/you-yes-you.gif",
          },
        ],
      },
    ]
  }
  if (!Number.isFinite(transitionMs) || transitionMs < 0) {
    warnTeam({
      ignoreWarnings,
      id: "cmvatynws00032v6qn4204xem",
      detail: "`transitionMs` must be a non-negative number of milliseconds.",
    })
    transitionMs = 200
  }
  const [openState, setOpenState] = useState(defaultOpen ?? false)
  const innerRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)

  /** Controllato se arriva `expanded` dall'esterno, altrimenti stato interno. */
  const controlled = expanded !== undefined
  const open = controlled ? expanded : openState

  const toggleDropdown = () => {
    if (controlled) {
      if (setExpanded == undefined) {
        warnTeam({
          ignoreWarnings,
          id: "cmvapec5d00022v6q5ja8ue2c",
          detail:
            "Component is controlled (`expanded` was passed) but `setExpanded` is missing: toggle will do nothing.",
        })
        return
      }
      setExpanded()
      return
    }
    setOpenState((prev) => !prev)
  }

  useEffect(() => {
    const el = innerRef.current
    if (el == null) return
    if (!open) {
      setContentHeight(0)
      return
    }
    const update = () => setContentHeight(el.scrollHeight)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, roles])

  return (
    <div
      className={`flex flex-col ${compressed ? "w-fit" : "w-full"} h-fit justify-center ${open ? "gap-[20px]" : "gap-0"} p-[12px] rounded-[20px] bg-virgo-gray-100 inset-ring-1 inset-ring-virgo-gray/[10%] transition-all`}
      style={{ transitionDuration: `${transitionMs}ms` }}
    >
      {/* HEADER */}
      <div
        onClick={toggleDropdown}
        className={`${compressed ? "" : "cursor-pointer"} flex flex-row w-full h-fit items-center gap-[6px] pr-[8px]`}
      >
        <div className="relative size-[42px] flex shrink-0 flex-row gap-[4px]">
          {typeof image === "string" ? (
            <img
              className="h-full w-[27px] object-cover rounded-l-[8px] rounded-r-[3.5px] select-none"
              src={image}
            />
          ) : (
            image
          )}
          <div
            className="h-[42px] w-[12px] shrink-0 rounded-l-[3.5px] rounded-r-[8px] inset-ring-1 inset-ring-virgo-gray/[10%]"
            style={{ backgroundColor: color }}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-row h-fit items-center justify-between gap-[6px] py-[2px] pl-[4px]">
          <span
            className={`${compressed ? "max-w-[160px]" : ""} truncate font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray select-none`}
          >
            {name}
          </span>
          {!compressed && (
            <Chevron
              direction={IconDirection.b}
              className={`shrink-0 transition-transform ${open ? "rotate-0" : "rotate-90"}`}
              style={{ transitionDuration: `${transitionMs}ms` }}
            />
          )}
        </div>
      </div>
      {/* END HEADER */}
      {!compressed && (
        <div
          className="w-full overflow-hidden"
          style={{
            height: contentHeight,
            transition: `height ${transitionMs}ms ease`,
          }}
        >
          <div ref={innerRef} className="flex flex-col gap-[20px] w-full">
            {roles?.map((role, i) => (
              <div key={i} className="flex flex-col w-full h-fit gap-[10px] p-0">
                <span className="w-full h-fit px-[4px] truncate font-ibm-plex-sans font-semibold text-[14px] text-virgo-gray">
                  {role.name}
                </span>
                {role.members?.map((member, j) => (
                  <Person
                    key={j}
                    name={member.name}
                    contact={member.contact}
                    image={member.image}
                    ignoreWarnings={ignoreWarnings}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
