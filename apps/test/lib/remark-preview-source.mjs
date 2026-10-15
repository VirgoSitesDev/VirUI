/**
 * Riempie da solo l'attributo `code` di <Preview> e <Variants> con il JSX che
 * sta scritto dentro il tag, ritagliato dal sorgente .mdx.
 *
 * Perché non ricostruirlo dai `children` a runtime: lì il JSX non esiste più.
 * `{<Modify />}` è già un oggetto elemento, `columns={3}` un numero, e commenti,
 * a capo e ordine degli attributi sono persi. Si potrebbe serializzare un JSX
 * *plausibile*, ma su una documentazione uno snippet che non è quello vero è
 * peggio del doppio scritto a mano - che infatti aveva già iniziato a divergere
 * (il `code` diceva `<Modify color="#3C3C3C" />`, il render `<Modify />`).
 *
 * Qui invece la fonte è il file stesso: ciò che si legge nel blocco è
 * letteralmente ciò che è stato scritto, e non può divergere per costruzione.
 *
 * Un `code` scritto a mano ha comunque la precedenza: serve quando lo snippet
 * da mostrare non coincide col render (un esempio abbreviato, un `onClick` che
 * nell'anteprima non avrebbe senso).
 */

const TARGETS = new Set(["Preview", "Variants"])

/**
 * Toglie l'indentazione comune, così lo snippet non eredita quella dell'MDX.
 *
 * La prima riga si esclude dal calcolo: il ritaglio parte dalla colonna del
 * primo figlio, quindi arriva già senza rientro e falserebbe il minimo - con
 * lei dentro lo shift sarebbe 0 e le righe interne resterebbero rientrate.
 */
function dedent(text) {
  const [first, ...rest] = text.split("\n")
  const indents = rest
    .filter((line) => line.trim())
    .map((line) => line.match(/^[ \t]*/)[0].length)
  const shift = indents.length ? Math.min(...indents) : 0

  return [first, ...rest.map((line) => line.slice(shift))].join("\n").trim()
}

export default function remarkPreviewSource() {
  return (tree, file) => {
    const source = String(file.value)
    const lines = source.split("\n")

    const visit = (node) => {
      for (const child of node.children ?? []) {
        if (
          (child.type === "mdxJsxFlowElement" ||
            child.type === "mdxJsxTextElement") &&
          TARGETS.has(child.name)
        ) {
          inject(child)
        }
        visit(child)
      }
    }

    const inject = (node) => {
      const written = node.attributes?.some(
        (attribute) => attribute.name === "code"
      )
      if (written || !node.children?.length) return

      // Dal primo all'ultimo figlio: si esclude così la riga del tag di
      // apertura (con le sue prop) e quella di chiusura, che nello snippet
      // sarebbero rumore - interessa cosa c'è dentro l'anteprima.
      const start = node.children[0].position?.start
      const end = node.children[node.children.length - 1].position?.end
      if (!start || !end) return

      const slice = lines
        .slice(start.line - 1, end.line)
        .join("\n")
        .slice(start.column - 1)

      const code = dedent(slice)
      if (!code) return

      node.attributes.push({
        type: "mdxJsxAttribute",
        name: "code",
        value: code,
      })
    }

    visit(tree)
  }
}
