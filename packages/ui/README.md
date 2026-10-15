# @packages/ui

## shadcn/ui e Kibo UI in questo package

<!--
  @review - 2026-08-03
  Nota di setup: components.json è JSON puro e non accetta commenti, quindi la
  spiegazione della configurazione vive qui.
-->

`npx shadcn@latest init` **non funziona** qui e non deve essere eseguito: il CLI
cerca un framework (next.config, vite.config...) e questo è un package di libreria,
non un'app. Il blocco è solo in `init`; `shadcn add` invece funziona benissimo
con un `components.json` scritto a mano - che è quello che c'è in questa
cartella.

### Come aggiungere un componente

Da **`packages/ui`** (non dalla root, non da `apps/wezy`):

```bash
npx shadcn@latest add @kibo-ui/<nome>   # componente Kibo UI
npx shadcn@latest add <nome>            # primitiva shadcn/ui
```

Il namespace `@kibo-ui` è dichiarato in `components.json` -> `registries` e punta
a `https://www.kibo-ui.com/r/{name}.json`.

### Cosa aspettarsi

- le primitive shadcn finiscono in `src/components/ui/`, i componenti Kibo in
  `src/components/kibo-ui/<nome>/index.tsx`;
- gli import vengono riscritti sull'alias `@packages/ui/*`, **mai** su `@/*`:
  `apps/wezy` mappa già `@/*` sulla propria root e ha un suo `lib/utils.ts`,
  quindi `@/lib/utils` dentro questo package risolverebbe sul file sbagliato;
- l'alias è risolto da `paths` in `tsconfig.json` (dentro il package) e
  dall'`exports` map di `package.json` (fuori, dall'app): le due mappature vanno
  tenute allineate, cartella `kibo-ui/` compresa;
- il CLI installa le dipendenze del componente ma **non sempre** quelle delle
  sue `registryDependencies` (es. `class-variance-authority` per `button` è
  stato aggiunto a mano): dopo un `add`, `pnpm check-types` è il controllo che
  lo rivela;
- `src/components/ui/button.tsx` è la primitiva shadcn richiesta dai componenti
  del registry, **non** il bottone del design system, che resta
  `src/components/button.tsx`.

### Temi

Kibo supporta solo la variante "CSS variables" di shadcn. I token semantici
(`--background`, `--muted-foreground`, `--border`...) sono definiti in
`src/stylesheets/global.css` e rimappati sulla palette virgo: un componente
scaricato eredita i nostri colori senza modifiche al suo codice. Il file spiega
anche le due omissioni volute (`--color-destructive` e la scala `--radius-*`).

I file generati dal registry si trattano come codice di terze parti: se vanno
toccati, la modifica va marcata con un blocco `@review` così un re-install si
diffa a colpo d'occhio.
