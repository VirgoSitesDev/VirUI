import { defineConfig } from 'tsup'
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
})