import path from "node:path"
import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // In dev @virgositesdev/icons e @virgositesdev/ui risolvono la condizione
  // "development" delle export -> compilano lo src/ direttamente (Turbopack) e
  // le modifiche si vedono live. In build risolvono dist/, già compilato da tsup.
  transpilePackages: ["@virgositesdev/icons", "@virgositesdev/ui", "@virgositesdev/design-rules"],
  // Le pagine di documentazione sono file .mdx sotto content/, caricati dalle
  // route dinamiche: l'estensione va comunque dichiarata perché la pipeline MDX
  // si attivi anche sugli import.
  pageExtensions: ["ts", "tsx", "md", "mdx"],
}

// next.config.js
module.exports = {
  allowedDevOrigins: ["100.97.200.67"],
}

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
    // stringa con require.resolve dal proprio file, che sta nello store pnpm -
    // un path relativo lo cercherebbe lì dentro e non lo troverebbe.
    remarkPlugins: ["remark-gfm", path.join(process.cwd(), "lib", "remark-preview-source.mjs")],
    rehypePlugins: ["rehype-slug"],
  },
})

export default withMDX(nextConfig)
