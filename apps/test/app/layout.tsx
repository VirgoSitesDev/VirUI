import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { getNavigation } from "@/lib/registry";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { DocsBreadcrumbs } from "@/components/docs/breadcrumbs";
import { ThemeToggle } from "@/components/docs/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * Il sans del design system è ibm-plex-sans, caricato da Typekit dentro
 * `@virgositesdev/ui/stylesheets/global.css`: da next/font arriva solo il mono.
 */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Design System",
    template: "%s · Design System",
  },
  description:
    "Documentazione di @virgositesdev/ui e @virgositesdev/icons.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nav = await getNavigation();

  return (
    // suppressHydrationWarning: next-themes scrive la classe del tema
    // sull'<html> prima dell'idratazione, quindi server e client differiscono
    // proprio lì — è previsto, e riguarda solo questo elemento.
    <html
      lang="en"
      className={`${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <TooltipProvider>
            <SidebarProvider>
              <AppSidebar nav={nav} />
              <SidebarInset>
                {/* L'header resta agganciato in cima allo scroll della pagina:
                    le pagine dei componenti sono lunghe e le briciole dicono
                    dove si è. Lo sfondo è opaco per non farci scorrere sotto
                    il codice. */}
                <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur">
                  <SidebarTrigger className="-ml-1" />
                  <Separator
                    orientation="vertical"
                    className="mr-2 data-[orientation=vertical]:h-4"
                  />
                  <DocsBreadcrumbs nav={nav} />
                  <ThemeToggle className="ml-auto" />
                </header>
                {children}
              </SidebarInset>
            </SidebarProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
