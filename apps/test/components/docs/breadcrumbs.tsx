"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import type { NavItem } from "@/lib/registry"
import { titleize } from "@/lib/text"

/**
 * Le briciole si ricavano dallo stesso albero della sidebar, cercando il ramo
 * che porta alla pagina corrente: così i nomi sono quelli veri delle voci
 * (`Chat Message Box`, `CustomSendIcon`) e non una traduzione approssimata
 * dell'URL, e i livelli intermedi senza pagina (`ui`) restano testo, non link.
 */
function trailTo(items: NavItem[], pathname: string): NavItem[] | null {
  for (const item of items) {
    if (item.href === pathname) return [item]
    const rest = item.items ? trailTo(item.items, pathname) : null
    if (rest) return [item, ...rest]
  }
  return null
}

export function DocsBreadcrumbs({ nav }: { nav: NavItem[] }) {
  const pathname = usePathname()

  // Rete di sicurezza per le pagine fuori dalla navigazione (la home, una
  // route aggiunta e non ancora elencata): meglio l'URL a pezzi che il vuoto.
  const trail: NavItem[] =
    trailTo(nav, pathname) ??
    pathname
      .split("/")
      .filter(Boolean)
      .map((segment) => ({ title: titleize(segment) }))

  if (!trail.length) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1

          return (
            <React.Fragment key={`${item.title}-${index}`}>
              <BreadcrumbItem className={isLast ? undefined : "hidden md:block"}>
                {isLast ? (
                  <BreadcrumbPage>{item.title}</BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink href={item.href}>{item.title}</BreadcrumbLink>
                ) : (
                  item.title
                )}
              </BreadcrumbItem>
              {isLast ? null : (
                <BreadcrumbSeparator className="hidden md:block" />
              )}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
