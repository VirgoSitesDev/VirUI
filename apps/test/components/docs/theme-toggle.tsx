"use client"

import { useTheme } from "next-themes"

import { ThemeSwitcher } from "@/components/kibo-ui/theme-switcher"

type Theme = "light" | "dark" | "system"

/**
 * Lo switcher di kibo-ui è un componente controllato e basta: non sa niente di
 * dove il tema venga conservato. Qui lo si lega a next-themes.
 *
 * Fino al mount `theme` è undefined (il valore vero sta in localStorage, che
 * sul server non esiste): lo switcher però non si disegna finché non è montato,
 * quindi non c'è un frame con l'icona sbagliata.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()

  return (
    <ThemeSwitcher
      className={className}
      defaultValue="system"
      onChange={setTheme}
      value={(theme as Theme) ?? "dark"}
    />
  )
}
