"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { NavItem } from "@/lib/registry"
import { ChevronRightIcon } from "lucide-react"

/**
 * L'albero arriva da `lib/registry.ts`, che lo costruisce leggendo i sorgenti
 * dei pacchetti: qui non c'è nessuna lista di componenti da tenere aggiornata.
 */
export function AppSidebar({
  nav,
  ...props
}: { nav: NavItem[] } & React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  return (
    <Sidebar {...props}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => (
                <NavTree key={item.title} item={item} pathname={pathname} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}

/** Vero se la voce, o una qualsiasi delle sue discendenti, è la pagina corrente. */
function containsActive(item: NavItem, pathname: string): boolean {
  if (item.href && item.href === pathname) return true
  return (item.items ?? []).some((child) => containsActive(child, pathname))
}

/**
 * Un solo componente per foglie e rami a qualsiasi profondità: al primo livello
 * la voce è un `SidebarMenuButton`, sotto un `SidebarMenuSubButton`, così
 * `ui > components > Button` resta rientrato correttamente.
 */
function NavTree({
  item,
  pathname,
  depth = 0,
}: {
  item: NavItem
  pathname: string
  depth?: number
}) {
  const isActive = item.href === pathname
  const activeInBranch = containsActive(item, pathname)
  // Controllato: `defaultOpen` cambierebbe a ogni navigazione client-side
  // (pathname cambia dopo l'init) e Base UI avverte di uncontrolled->cambio.
  const [open, setOpen] = React.useState(activeInBranch)

  // Auto-espandi quando la navigazione entra in questo ramo.
  // Non collassare in automatico all'uscita: rispetta il toggle manuale.
  React.useEffect(() => {
    if (activeInBranch) setOpen(true)
  }, [activeInBranch])

  if (!item.items) {
    const link = (
      <Link href={item.href ?? "#"}>
        {/* Voce senza .mdx: resta navigabile (la pagina dice dove scriverlo)
            ma smorzata, così dalla sidebar si vede cosa manca. */}
        <span className={item.documented === false ? "opacity-50" : undefined}>
          {item.title}
        </span>
      </Link>
    )
    return depth === 0 ? (
      <SidebarMenuItem>
        <SidebarMenuButton isActive={isActive} render={link} />
      </SidebarMenuItem>
    ) : (
      <SidebarMenuSubItem>
        <SidebarMenuSubButton isActive={isActive} render={link} />
      </SidebarMenuSubItem>
    )
  }

  const Item = depth === 0 ? SidebarMenuItem : SidebarMenuSubItem

  return (
    <Item>
      <Collapsible
        className="group/collapsible [&[data-open]>button>svg:first-child]:rotate-90"
        open={open}
        onOpenChange={setOpen}
      >
        <SidebarMenuButton render={<CollapsibleTrigger />}>
          <ChevronRightIcon className="transition-transform" />
          <span>{item.title}</span>
        </SidebarMenuButton>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items.length ? (
              item.items.map((child) => (
                <NavTree
                  key={child.title}
                  item={child}
                  pathname={pathname}
                  depth={depth + 1}
                />
              ))
            ) : (
              <SidebarMenuSubItem>
                <span className="flex h-7 items-center px-2 text-xs text-muted-foreground">
                  Nothing here yet
                </span>
              </SidebarMenuSubItem>
            )}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </Item>
  )
}
