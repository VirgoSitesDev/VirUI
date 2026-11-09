import { defineConfig } from 'tsup'
import { cp } from 'node:fs/promises'
import { glob } from 'glob'

export default defineConfig({
  entry: glob.sync('src/**/*.{ts,tsx}', {
    // `**/*.d.ts` serve per src/vendor: le dichiarazioni di react-day-picker e
    // @date-fns/tz finirebbero altrimenti tra le entry, ma sono solo tipi da
    // risolvere (tsc le copre con skipLibCheck) e il loro codice entra nel
    // bundle di calendar.tsx come import relativi.
    ignore: ['**/*.test.*', '**/*.stories.*', '**/*.d.ts'],
  }),
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  // date-fns resta esterno: è già una dipendenza dichiarata del package e
  // vendorizzare il calendario non deve duplicarla dentro dist/.
  external: ['react', 'react-dom', 'next', 'date-fns', 'date-fns/*'],
  outDir: 'dist',
  // tsup compila solo .ts/.tsx: i fogli di stile (src/stylesheets/*.css) vanno
  // copiati a mano, altrimenti l'export "./stylesheets/*" -> "./dist/stylesheets/*"
  // del package.json punta a file che nel tarball non esistono e l'app consumer
  // non riesce nemmeno a fare `@import "@virgositesdev/ui/stylesheets/global.css"`.
  onSuccess: () => cp('src/stylesheets', 'dist/stylesheets', { recursive: true }),
})