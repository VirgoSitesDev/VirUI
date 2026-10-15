/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

"use client"

import {
  DragOverlay,
  useDraggable,
  useDroppable,
  useDragOperation,
  useDragDropMonitor,
} from "@dnd-kit/react"
import React, { createContext, useContext, useRef, useState, useCallback } from "react"

const OverlayRegistry = createContext<{ current: Map<string, React.ReactNode> } | null>(null)

/**
 * @review - 2026-08-10
 * Le due CATEGORIE di trascinabili dell'app, scritte una volta sola perché le
 * dichiara chi trascina (`type` su Draggable) e le legge chi riceve (`accept`
 * su Droppable), in file diversi:
 * - `DRAG_REFERENCE`: una riga della sidebar, già collegata al lavoro o alla
 *   conversazione ("genfile:" / "permfile:");
 * - `DRAG_PROVIDER_FILE`: un file dell'albero della gestione risorse
 *   ("provfile:"), che vive ancora sullo storage esterno.
 * Il prefisso dell'id resta e continua a dire COSA fare del drop; la categoria
 * dice soltanto DOVE il drop può atterrare.
 */
export const DRAG_REFERENCE = "reference"
export const DRAG_PROVIDER_FILE = "provider-file"
/**
 * @review - 2026-08-10
 * `DRAG_MESSAGE_FILE`: un documento allegato a un messaggio della chat
 * ("msgfile:"), la riga che compare in fondo alla risposta quando l'agente
 * genera o invia un file.
 *
 * E' una categoria a sé e non un `DRAG_REFERENCE`, per due motivi:
 * - l'id di un draggable deve essere UNICO nella pagina, e lo stesso file è
 *   quasi sempre anche una riga della sidebar (`genfile:<id>`): due Draggable
 *   con lo stesso id si sovrascriverebbero nel registro dell'overlay, e
 *   trascinare l'uno finirebbe per muovere l'altro;
 * - le zone della sidebar (promozione a permanente, cestino dello
 *   scollegamento) accettano i soli riferimenti: da qui non c'è nulla da
 *   promuovere né da scollegare, e con questa categoria non si accendono
 *   nemmeno. L'unico bersaglio è la preview, che accetta tutto.
 */
export const DRAG_MESSAGE_FILE = "message-file"

/**
 * Registro condiviso fra `Draggable` e `DnDOverlay`: ogni `Draggable` montato ci
 * registra il proprio contenuto sotto il suo id, e `DnDOverlay` lo rilegge per
 * disegnare l'anteprima che segue il puntatore durante il trascinamento.
 *
 * @param children React.ReactNode - sottoalbero in cui vivono `Draggable`/`Droppable`/`DnDOverlay`
 * @returns `React.ReactNode`
 */
export function DnDOverlayProvider({ children }: { children: React.ReactNode }) {
  const registry = useRef(new Map<string, React.ReactNode>())
  return <OverlayRegistry.Provider value={registry}>{children}</OverlayRegistry.Provider>
}

/**
 * @review - 2026-07-15
 * True mentre un drag è in corso (qualsiasi Draggable): `source` di
 * useDragOperation è valorizzato tra onDragStart e onDragEnd. Serve alla
 * pagina chat per mostrare la preview durante il trascinamento anche quando
 * è vuota, così resta un bersaglio su cui rilasciare i file.
 * @returns boolean
 */
export function useIsDragging(): boolean {
  const { source } = useDragOperation()
  return source != null
}

/**
 * Anteprima trascinata: va montata una volta sola dentro `DnDOverlayProvider`
 * (di solito accanto a `DragDropProvider`). Disegna il contenuto registrato dal
 * `Draggable` attivo, ricentrato sul punto esatto in cui è stato afferrato.
 * @returns `React.ReactNode`
 */
export function DnDOverlay() {
  const { source } = useDragOperation()
  const registry = useContext(OverlayRegistry)
  const activeId = source?.id as string | undefined
  const grabRef = useRef<{ x: number; y: number } | null>(null)
  const [correction, setCorrection] = useState({ x: 0, y: 0 })

  useDragDropMonitor({
    onDragStart({ operation, nativeEvent }) {
      const el = operation.source?.element
      if (el && nativeEvent instanceof PointerEvent) {
        const rect = el.getBoundingClientRect()
        grabRef.current = {
          x: nativeEvent.clientX - rect.left,
          y: nativeEvent.clientY - rect.top,
        }
        setCorrection({ x: 0, y: 0 })
      }
    },
  })

  // Callback ref: si attiva quando l'overlay è montato e ha dimensioni reali
  /**
   * @review - 2026-09-22
   * `[activeId]` come dipendenza: al cambiare dell'elemento trascinato la
   * callback ref deve ricalcolare la correzione sulla NUOVA misura. Con `[]`
   * la funzione era l'istanza del primo render e rileggeva una `activeId`
   * stantia - il centraggio sull'overlay restava quello del primo drag.
   */
  const contentRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (activeId && node && grabRef.current) {
        const { width, height } = node.getBoundingClientRect()
        setCorrection({
          x: grabRef.current.x - width / 2,
          y: grabRef.current.y - height / 2,
        })
      }
    },
    [activeId],
  )

  return (
    <DragOverlay>
      {activeId ? (
        <div
          ref={contentRef}
          style={{
            transform: `translate(${correction.x}px, ${correction.y}px)`,
            width: "max-content",
          }}
        >
          {registry?.current.get(activeId)}
        </div>
      ) : null}
    </DragOverlay>
  )
}

export interface DraggableProps {
  children: React.ReactNode
  id: string
  className?: string
  /**
   * @review - 2026-08-10
   * CATEGORIA del trascinabile, non il suo id: serve alle zone di rilascio per
   * dichiarare cosa accettano (`accept` su Droppable) invece di scoprirlo
   * leggendo il prefisso dell'id dentro onDrop, cioè quando ormai il drop è
   * avvenuto e rifiutarlo significa farlo sparire nel nulla.
   *
   * Con più zone ANNIDATE - in /resources l'intera sidebar è un bersaglio e
   * dentro ci sta il cestino - è l'unico modo di non farle litigare: due zone
   * che accettano categorie diverse non sono mai candidate per lo stesso
   * trascinamento, e non c'è collisione da arbitrare.
   */
  type?: string
  /**
   * @review - 2026-08-10
   * Dati che viaggiano col trascinamento, letti da chi riceve il drop
   * (`onDrop(id, data)`). Servono all'inserimento OTTIMISTICO dei riferimenti:
   * l'id porta provider e id del file, ma non il nome né il tipo, e senza
   * quelli la riga che compare subito dopo il rilascio non avrebbe niente da
   * scrivere. Sono suggerimenti di sola visualizzazione - il dato vero resta
   * quello che torna dal server.
   */
  data?: Record<string, unknown>
}
/**
 * @review - 2026-06-29
 * touch-action e user-select sono requisiti documentati di @dnd-kit:
 * senza, il PointerSensor non attiva il drag su elementi non-ultimi
 * perché il browser intercetta l'evento per text-selection o scroll.
 *
 * @param children React.ReactNode - contenuto trascinabile, anche renderizzato nell'overlay durante il drag
 * @param id string - id univoco nella pagina, letto da `Droppable.onDrop`
 * @param className string?
 * @param type string? - categoria del trascinabile, vedi `DraggableProps.type` sopra
 * @param data `Record<string, unknown>`? - dati opzionali letti dal drop, vedi `DraggableProps.data` sopra
 * @returns `React.ReactNode`
 */
export function Draggable({ children, id, className, type, data }: DraggableProps) {
  const { ref, isDragging } = useDraggable({ id, type, data })
  const registry = useContext(OverlayRegistry)
  registry?.current.set(id, children)

  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: isDragging ? 0 : undefined, touchAction: "none", userSelect: "none" }}
    >
      {children}
    </div>
  )
}

export interface DroppableProps {
  children: React.ReactNode
  id: string
  className?: string
  targetClassName?: string
  possibleTargetClassName?: string
  /**
   * @review - 2026-08-10
   * Categorie di trascinabili ammesse (il `type` dichiarato su Draggable).
   * Omesso = accetta tutto, come prima.
   *
   * Non è la stessa cosa di ignorare l'id dentro onDrop: una zona che non
   * accetta non diventa nemmeno bersaglio, quindi il rilascio finisce alla
   * zona SOTTO di lei invece di essere inghiottito. E' ciò che rende innocuo
   * l'annidamento in /resources, dove l'intera sidebar è una zona di import e
   * contiene il cestino dello scollegamento.
   *
   * Deve essere un array COSTANTE (o una stringa): @dnd-kit lo confronta in
   * profondità a ogni render, e un valore ricostruito ogni volta va bene solo
   * finché il contenuto non cambia.
   */
  accept?: string | string[]
  onDrop?: (draggableId: string, data?: Record<string, unknown>) => void
}
/**
 * @param children React.ReactNode
 * @param id string - id univoco nella pagina
 * @param className string? - classNames sempre applicate
 * @param targetClassName string? - classNames aggiunte quando il drop atterrerebbe qui (`isDropTarget`)
 * @param possibleTargetClassName string? - classNames aggiunte durante un trascinamento che questa zona accetta ma non sta ancora sorvolando
 * @param accept `string | string[]`? - categorie ammesse (il `type` di `Draggable`), vedi `DroppableProps.accept` sopra. Omesso = accetta tutto
 * @param onDrop `(draggableId: string, data?: Record<string, unknown>) => void`? - chiamata al rilascio di un trascinabile accettato
 * @returns `React.ReactNode`
 *
 * @example
 * <DragDropProvider>
 *   <Draggable id="file-1">
 *     <span>Documento.pdf</span>
 *   </Draggable>
 *
 *   <Droppable
 *     id="trash"
 *     className="p-4 rounded-xl border border-red-300"
 *     targetClassName="bg-red-100"
 *     onDrop={(draggableId) => removeFile(draggableId)}
 *   >
 *     <span>Trascina qui per rimuovere</span>
 *   </Droppable>
 * </DragDropProvider>
 */
export function Droppable({
  children,
  id,
  className,
  targetClassName,
  possibleTargetClassName,
  accept,
  onDrop,
}: DroppableProps) {
  const { isDropTarget, ref } = useDroppable({ id, accept })
  const { source } = useDragOperation()
  /**
   * @review - 2026-08-10
   * "Trascinamento in corso" ai fini dello stile è "trascinamento che POTREI
   * ricevere": una zona che rifiuta la categoria in volo non deve accendersi,
   * altrimenti si offre come bersaglio e poi non succede nulla.
   */
  const accepted =
    accept == null ||
    (typeof accept === "string" ? source?.type === accept : accept.includes(String(source?.type)))
  const isDragging = source != null && accepted

  useDragDropMonitor({
    onDragEnd({ operation }) {
      if (operation.target?.id === id && operation.source?.id != null) {
        onDrop?.(
          String(operation.source.id),
          operation.source.data as Record<string, unknown> | undefined,
        )
      }
    },
  })

  const extraClass = isDropTarget ? targetClassName : isDragging ? possibleTargetClassName : ""

  return (
    <div ref={ref} className={`${className} ${extraClass}`}>
      {children}
    </div>
  )
}
