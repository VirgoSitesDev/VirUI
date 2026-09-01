"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/**
 * Il tema vive su una classe `dark` sull'<html>, che è quello che si aspettano
 * sia il blocco `.dark` di globals.css sia il `@custom-variant dark` di
 * Tailwind. Lo scuro è il default: senza niente in localStorage si parte da lì,
 * `system` resta una scelta esplicita nello switcher.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
      enableSystem
    >
      {children}
    </NextThemesProvider>
  )
}
