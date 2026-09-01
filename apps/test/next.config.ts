import path from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// Su GitHub Pages il sito vive sotto /<repo>, in locale sotto /. Il workflow
// passa NEXT_PUBLIC_BASE_PATH; senza variabile il dev server resta alla root.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Le pagine di documentazione sono file .mdx sotto content/, caricati dalle
  // route dinamiche: l'estensione va comunque dichiarata perché la pipeline MDX
  // si attivi anche sugli import.
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // Export statico: Pages serve solo file, niente server Next.
  output: "export",
  basePath,
  // Ogni route diventa una cartella con index.html, così i link senza
  // estensione funzionano anche senza rewrite lato server.
  trailingSlash: true,
  // L'ottimizzazione immagini richiede il runtime Next, assente su Pages.
  images: { unoptimized: true },
};

/**
 * Con Turbopack i plugin remark/rehype si passano per nome (stringa): le
 * funzioni JS non attraversano il confine con Rust.
 */
const withMDX = createMDX({
  options: {
    // Il plugin locale riempie il `code` di <Preview>/<Variants> col JSX
    // scritto nel sorgente, così lo snippet non va tenuto allineato a mano.
    //
    // Path ASSOLUTO, non "./lib/...": il loader di @next/mdx risolve la
    // stringa con require.resolve dal proprio file, che sta nello store pnpm —
    // un path relativo lo cercherebbe lì dentro e non lo troverebbe.
    remarkPlugins: [
      "remark-gfm",
      path.join(process.cwd(), "lib", "remark-preview-source.mjs"),
    ],
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
