import { defineConfig } from 'tsup'
import { cp } from 'node:fs/promises'
import { glob } from 'glob'

export default defineConfig({
  entry: glob.sync('src/**/*.{ts,tsx}', {
    ignore: ['**/*.test.*', '**/*.stories.*'],
  }),
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'next'],
  outDir: 'dist',
  // tsup compila solo .ts/.tsx: i fogli di stile (src/stylesheets/*.css) vanno
  // copiati a mano, altrimenti l'export "./stylesheets/*" -> "./dist/stylesheets/*"
  // del package.json punta a file che nel tarball non esistono e l'app consumer
  // non riesce nemmeno a fare `@import "@virgositesdev/ui/stylesheets/global.css"`.
  onSuccess: () => cp('src/stylesheets', 'dist/stylesheets', { recursive: true }),
})