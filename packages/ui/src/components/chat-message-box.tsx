/**
 * @copyright © 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

"use client";

import { memo, useDeferredValue, useEffect, useRef, useState } from "react";
import type { Components } from "react-markdown";
import { MessageAskingIcon, Stop } from "@virgositesdev/icons/icon";
/**
 * @review - 2026-07-30
 * `Direction` (sent/received) e `MessageContent` vivono nel file unico dei
 * tipi. `Direction` è diventata `MessageDirection`: il nome era già preso
 * dall'enum a 8 punti delle icone e le due non potevano stare nello stesso file.
 */
import { MessageDirection, type MessageContent, type PreviewFile } from "../lib/types";
import { ScrollBox } from "./scroll-box";
import { ShimmerText } from "./shimmer-text";
import { Button } from "./button";
import { DRAG_MESSAGE_FILE, Draggable } from "./dnd";
import { providerIcon, SidebarItem } from "./sidebarItem";
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'

const sanitizeSchema = {
    ...defaultSchema,
    attributes: {
        ...defaultSchema.attributes,
        code: [...(defaultSchema.attributes?.code ?? []), 'className'],
        span: [...(defaultSchema.attributes?.span ?? []), 'className'],
    },
}

function CodeRenderer({ children, className }: { children?: React.ReactNode; className?: string }) {
    if (!className) {
        return <code className="bg-virgo-gray-100 px-1 py-0.5 rounded text-sm text-virgo font-mono">{children}</code>
    }
    return (
        <pre className="rounded-md my-3 p-3 overflow-x-auto text-sm font-mono bg-virgo-gray-100">
            <code className={className}>{children}</code>
        </pre>
    )
}

/**
 * @review - 2026-07-15
 * Mappa dei componenti Markdown estratta a livello di modulo: prima era un
 * object literal ricreato a OGNI render di ogni riga, costringendo ReactMarkdown
 * a trattare i `components` come nuovi. Essendo statica, la definiamo una volta
 * sola e la condividiamo tra tutte le righe (nessuna dipendenza dal render).
 */
const markdownComponents: Components = {
    ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>,
    hr: () => <hr className="my-4 border-virgo-gray-100" />,
    table: ({ children }) => (
        <div className="overflow-x-auto my-3">
            <table className="w-full border-separate border-spacing-0 text-sm">{children}</table>
        </div>
    ),
    th: ({ children }) => <th className="bg-virgo text-virgo-gray-140 border-virgo border-t border-r border-b first:border-l first:rounded-tl-[12px] last:rounded-tr-[12px] px-3 py-1 bg-muted font-semibold text-left">{children}</th>,
    td: ({ children }) => <td className="border-virgo border-r border-b first:border-l px-3 py-1 [tr:last-child_>_&:first-child]:rounded-bl-[12px] [tr:last-child_>_&:last-child]:rounded-br-[12px]">{children}</td>,
    tr: ({ children }) => <tr className="">{children}</tr>,
    p: ({ children }) => <p className="my-2 leading-relaxed">{children}</p>,
    h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-2">{children}</h1>,
    h2: ({ children }) => <h2 className="text-xl font-bold mt-5 mb-2">{children}</h2>,
    h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-1">{children}</h3>,
    h4: ({ children }) => <h4 className="text-base font-semibold mt-3 mb-1">{children}</h4>,
    blockquote: ({ children }) => (
        <blockquote className="border-l-4 border-virgo pl-4 my-3 text-muted-foreground italic">
            {children}
        </blockquote>
    ),
    code: CodeRenderer,
    a: ({ href, children }) => (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-virgo underline underline-offset-2 hover:opacity-80">
            {children}
        </a>
    ),
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    thead: ({ children }) => <thead className="bg-muted/50">{children}</thead>,
    tbody: ({ children }) => <tbody>{children}</tbody>,
    input: ({ type, checked }) => {
        if (type === 'checkbox') {
            return (
                <input
                    type="checkbox"
                    checked={checked}
                    readOnly
                    className="mr-1 accent-virgo"
                />
            )
        }
        return <input type={type} />
    },
}

/**
 * @review - 2026-07-15
 * Lazy-load del syntax-highlight. `rehypeHighlight` è la voce più costosa del
 * render Markdown (nel profiling un singolo messaggio con blocco codice/tabella
 * pesava ~78ms): applicarlo su TUTTA la cronologia al mount della chat blocca
 * il main thread proprio mentre parte lo slide di pagina → animazione a scatti.
 *
 * Rimandiamo quindi la prima applicazione a dopo l'idle: al primo paint il
 * Markdown viene renderizzato SENZA highlight (veloce), poi — a thread libero —
 * un flag globale si accende e tutte le righe ri-renderizzano con l'highlight.
 * Il flag è a livello di modulo con un set di listener così l'upgrade avviene
 * una volta sola e in un colpo per l'intera lista, fuori dal frame critico.
 */
let highlightReady = false;
const highlightListeners = new Set<() => void>();

function scheduleHighlight() {
    if (highlightReady) return;
    const run = () => {
        highlightReady = true;
        highlightListeners.forEach((l) => l());
    };
    if (typeof requestIdleCallback === "function") {
        requestIdleCallback(run, { timeout: 500 });
    } else {
        setTimeout(run, 200);
    }
}

function useHighlightReady(): boolean {
    const [ready, setReady] = useState(highlightReady);
    useEffect(() => {
        if (highlightReady) {
            setReady(true);
            return;
        }
        const listener = () => setReady(true);
        highlightListeners.add(listener);
        scheduleHighlight();
        return () => { highlightListeners.delete(listener); };
    }, []);
    return ready;
}

export interface ChatMessageBoxProps {
    messages?: {
        contents?: MessageContent,
        direction: MessageDirection,
        isAsking?: boolean,
        /**
         * @review - 2026-08-10
         * Documenti allegati alla riga: i file che l'agente ha generato o
         * inviato in quel messaggio. Vengono disegnati IN FONDO al messaggio
         * con la stessa riga della sidebar (icona + titolo) e sono
         * trascinabili in preview. Vedi MessageFiles.
         */
        files?: PreviewFile[]
    }[]
    className?: string
    /**
     * @review - 2026-08-10
     * Interruzione della risposta in corso. Passato solo mentre l'agente sta
     * scrivendo: la sua presenza è ciò che fa comparire il bottone "Ferma"
     * accanto al testo in streaming (vedi StopControl). Qui non si decide
     * quando si può fermare — lo sa il chiamante, che possiede lo stato dello
     * stream.
     */
    onStop?: () => void
    /**
     * @review - 2026-08-05
     * Scritta di avanzamento mostrata SOTTO l'ultimo messaggio mentre l'agente
     * lavora. Vive nel flusso dei messaggi (non sopra, non fissa in fondo): è
     * la coda della conversazione, quindi scorre con essa e resta nel punto in
     * cui comparirà la risposta. Il chiamante la passa solo quando c'è
     * qualcosa da dire — qui non si decide quando mostrarla.
     */
    status?: string
}

/**
 * @review - 2026-08-05
 * Riga di stato: testo con shimmer, senza bolla e senza icona, allineato alle
 * bolle ricevute. Non è un messaggio — non ha direzione né persistenza, sparisce
 * a fine risposta — quindi non passa da MessageRow e non entra in `messages`,
 * dove avrebbe sporcato lo skeleton e la memoization delle righe.
 *
 * @review - 2026-08-06
 * Il testo (shimmer, semibold, puntini animati) è ShimmerText: la stessa
 * scritta serve identica nella card delle domande del ChatInput.
 */
function StatusRow({ status }: { status: string }) {
    return (
        <div className="flex flex-row w-full h-fit items-center justify-start px-[12px] py-[10px]">
            <ShimmerText className="text-[16px]/[16px] text-left">{status}</ShimmerText>
        </div>
    );
}

/**
 * @review - 2026-08-10
 * Bottone che ferma la generazione, accanto al testo in streaming.
 *
 * La collocazione richiesta è "prova a stare al centro verticale dello schermo,
 * ma senza uscire dall'altezza del testo che si sta generando", ed è esattamente
 * ciò che descrive `position: sticky`: l'elemento tiene un offset fisso rispetto
 * al riquadro di scorrimento finché può, e viene TRATTENUTO dai bordi del
 * proprio blocco contenitore — qui la riga del messaggio, alta quanto la bolla.
 * Su una risposta lunga il bottone resta quindi a metà schermo mentre il testo
 * le scorre attorno; su una corta si ferma al suo bordo invece di staccarsene.
 *
 * L'offset si MISURA e non è scritto come `50vh` perché `top` di uno sticky è
 * relativo al bordo alto del riquadro di scorrimento, non a quello della
 * finestra: sopra la chat ci sono l'header del guscio e le spaziature del
 * layout, e un `50vh` secco piazzerebbe il bottone quella distanza più in
 * basso del centro. Si misura quindi dove comincia il riquadro (e quanto è alto
 * il bottone, per centrarlo su sé stesso) e si sottrae.
 *
 * Il riquadro si trova risalendo il DOM fino al primo antenato che scorre,
 * invece di farselo passare: chi renderizza una riga di messaggio non deve
 * sapere in che contenitore finirà, e ScrollBox non espone un ref.
 *
 * Le rimisure sono legate ai due eventi che possono spostare il riquadro —
 * cambia la finestra, cambia la geometria del riquadro o del bottone stesso —
 * e non allo scorrimento: scorrendo, il riquadro non si muove.
 */
function scrollParent(node: HTMLElement | null): HTMLElement | null {
    for (let element = node?.parentElement ?? null; element; element = element.parentElement) {
        const overflowY = getComputedStyle(element).overflowY;
        if (overflowY === "auto" || overflowY === "scroll") return element;
    }
    return null;
}

function StopControl({ onStop }: { onStop: () => void }) {
    const ref = useRef<HTMLDivElement>(null);
    const [top, setTop] = useState(0);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const scroller = scrollParent(element);

        const measure = () => {
            const height = element.getBoundingClientRect().height;
            const scrollerTop = scroller?.getBoundingClientRect().top ?? 0;
            setTop(window.innerHeight / 2 - scrollerTop - height / 2);
        };
        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(element);
        if (scroller) observer.observe(scroller);
        window.addEventListener("resize", measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);

    return (
        /* `self-start`: il bottone tiene la propria altezza invece di allungarsi
           quanto la bolla — è lo sticky a decidere dove sta dentro la riga. */
        <div ref={ref} className="sticky self-start shrink-0 w-fit h-fit" style={{ top }}>
            <Button variant="ghost" textSide="left" startIcon={<Stop />} className="w-max" onClick={onStop}>Ferma</Button>
        </div>
    );
}

/**
 * @review - 2026-08-10
 * Documenti in fondo a un messaggio. La riga è la STESSA della sidebar
 * (SidebarItem: icona per tipo/provider e titolo) perché è lo stesso oggetto
 * visto in due posti, e un file riconosciuto in sidebar deve essere
 * riconoscibile in chat senza doverlo rileggere.
 *
 * È trascinabile in preview come le righe della sidebar, ma con id e categoria
 * propri (`msgfile:` / `DRAG_MESSAGE_FILE`): il perché delle due cose sta sulla
 * costante in components/dnd.tsx.
 *
 * `max-w-[85%]` come le bolle: allineata alla larghezza del messaggio a cui
 * appartiene, invece di attraversare tutta la colonna.
 */
function MessageFiles({ files, direction }: { files: PreviewFile[]; direction: MessageDirection }) {
    return (
        <div className={`flex flex-col w-full max-w-[85%] h-fit gap-[4px] p-0 ${direction === MessageDirection.received ? "items-start" : "items-end"}`}>
            {files.map((file) => (
                <Draggable key={file.id} id={`msgfile:${file.id}`} type={DRAG_MESSAGE_FILE} className="w-full">
                    <SidebarItem provider={providerIcon(file.provider)} title={file.title} mimeType={file.mimeType} />
                </Draggable>
            ))}
        </div>
    );
}

/**
 * @review - 2026-07-15
 * Riga messaggio memoizzata. Prima ChatMessageBox mappava i messaggi inline:
 * a ogni render del componente Chat (keystroke nell'input, stream, ecc.) TUTTE
 * le righe ri-renderizzavano ri-parsando il Markdown da capo (nel profiling due
 * commit da ~150ms ciascuno subito dopo il mount). Estraendo la riga in un
 * `memo`, con props primitive (text/direction/isAsking), lo shallow-compare fa
 * bail-out delle righe invariate: durante lo streaming si ri-renderizza solo
 * l'ultima riga, non l'intera cronologia.
 *
 * NB: `attachment` è un ReactNode — se il chiamante passasse un nodo nuovo a
 * ogni render la memo si romperebbe su quella riga; nel flusso attuale
 * (ChatMessageBox costruito in blocks/chat.tsx) l'attachment non viene mai
 * valorizzato, quindi le props restano stabili.
 */
/**
 * @review - 2026-08-10
 * `files` e `onStop` in più. `files` rompe però lo shallow-compare della memo:
 * è un array ricostruito a ogni render dal chiamante (che lo ricava dalle tool
 * part del messaggio), quindi con il confronto di default OGNI riga con un
 * documento allegato avrebbe ri-parsato il proprio Markdown a ogni delta dello
 * streaming — cioè esattamente ciò che la memo esiste per evitare. Il
 * confronto esplicito qui sotto guarda gli ID dei file invece dell'identità
 * dell'array; il resto delle prop resta un confronto per riferimento come prima.
 */
interface MessageRowProps {
    text?: string
    direction: MessageDirection
    isAsking?: boolean
    attachment?: React.ReactNode
    files?: PreviewFile[]
    onStop?: () => void
}

function sameFiles(a?: PreviewFile[], b?: PreviewFile[]): boolean {
    if (a === b) return true;
    if (!a || !b || a.length !== b.length) return false;
    return a.every((file, index) => file.id === b[index]?.id && file.title === b[index]?.title);
}

const MessageRow = memo(function MessageRow({ text, direction, isAsking, attachment, files, onStop }: MessageRowProps) {
    const highlightReady = useHighlightReady();
    return (
        <div className={`flex flex-col ${direction === MessageDirection.received ? `items-start` : `items-end`} w-full h-fit gap-[4px] p-0 justify-start`}>
            {attachment &&
                <div className={`flex flex-row w-fit h-fit items-center justify-items-start gap-[10px] px-[12px] py-[10px] rounded-[12px] ${direction === MessageDirection.received ? `` : `bg-virgo-gray-140 inset-ring-1 inset-ring-virgo-gray/4`}`}>
                    {attachment}
                </div>
            }
            {/**
              * @review - 2026-08-10
              * La bolla è passata dentro una riga flex, per farle stare accanto
              * il bottone "Ferma". `items-stretch` non allunga niente (il
              * bottone è `self-start`, la bolla è `h-fit`) ma rende la riga
              * alta quanto la bolla: è il blocco entro cui lo sticky del
              * bottone viene trattenuto, cioè "l'altezza del testo generato".
              */}
            {(text || isAsking) &&
                <div className={`flex flex-row w-full h-fit items-stretch gap-[8px] ${direction === MessageDirection.received ? `justify-start` : `justify-end`}`}>
                    <div className={`flex flex-row h-fit w-fit max-w-[85%] min-w-0 items-center justify-items-start gap-[10px] px-[12px] py-[10px] rounded-[12px] ${direction === MessageDirection.received ? `${isAsking ? `inset-ring-virgo inset-ring-1 bg-white-accent` : ``}` : `bg-virgo-gray-140 inset-ring-1 inset-ring-virgo-gray/4`}`}>
                        {isAsking && <MessageAskingIcon />}
                        <span className="min-w-0 w-full h-fit text-[16px]/[16px] text-virgo-gray text-left font-ibm-plex-sans">
                            <ReactMarkdown
                                components={markdownComponents}
                                rehypePlugins={highlightReady ? [rehypeHighlight, [rehypeSanitize, sanitizeSchema]] : [[rehypeSanitize, sanitizeSchema]]}
                                remarkPlugins={[remarkGfm]}
                            >
                                {text || (isAsking ? "Ho una domanda per te" : "")}
                            </ReactMarkdown>
                        </span>
                    </div>
                    {onStop && <StopControl onStop={onStop} />}
                </div>
            }
            {files && files.length > 0 && <MessageFiles files={files} direction={direction} />}
        </div>
    )
}, (prev, next) =>
    prev.text === next.text &&
    prev.direction === next.direction &&
    prev.isAsking === next.isAsking &&
    prev.attachment === next.attachment &&
    prev.onStop === next.onStop &&
    sameFiles(prev.files, next.files)
)

/**
 * @review - 2026-07-15
 * Skeleton delle bolle mostrato al primo paint della chat (vedi
 * ChatMessageBox): riproduce lato/dimensione approssimativa di ogni messaggio
 * a partire dai dati grezzi (direzione + lunghezza del testo), SENZA parsare
 * il Markdown. È volutamente cheap così lo slide di pagina parte fluido mentre
 * il contenuto pesante viene renderizzato dopo, a bassa priorità. Le altezze
 * stimate limitano il salto di layout allo swap skeleton → contenuto.
 */
function MessageListSkeleton({ messages }: { messages: NonNullable<ChatMessageBoxProps["messages"]> }) {
    return (
        <>
            {messages.map((message, index) => {
                const received = message.direction === MessageDirection.received;
                const len = message.contents?.text?.length ?? (message.isAsking ? 22 : 24);
                const rows = Math.min(6, Math.max(1, Math.ceil(len / 42)));
                const width = rows > 1 ? "85%" : `${Math.min(85, Math.max(18, Math.round(len * 0.9)))}%`;
                const height = rows * 20 + 18;
                return (
                    <div key={index} className={`flex flex-col ${received ? "items-start" : "items-end"} w-full h-fit p-0`}>
                        <div
                            className="rounded-[12px] bg-virgo-gray-100 animate-pulse max-w-[85%]"
                            style={{ width, height }}
                        />
                    </div>
                );
            })}
        </>
    );
}

/**
 * @review - 2026-07-15
 * Render differito della cronologia per non far scattare lo slide di pagina.
 * Il parsing Markdown dell'INTERA cronologia al mount era un commit sincrono
 * (~222ms nel profiling) che cadeva sullo stesso frame in cui parte
 * l'animazione → scatti. Ora:
 *
 * - `useDeferredValue(messages)` fa sì che, la prima volta che i messaggi
 *   arrivano, questo componente si renderizzi ancora col valore "stale":
 *   mostriamo lo skeleton (cheap) e lo slide parte liscio. React programma poi
 *   una pass a BASSA priorità, time-sliced e interrompibile dai frame
 *   dell'animazione, in cui il valore si aggiorna e il Markdown viene
 *   effettivamente parsato → swap skeleton → contenuto.
 * - `doneRef` fa da latch: una volta renderizzato il contenuto la prima volta,
 *   gli update successivi (streaming di una nuova risposta) NON rimostrano lo
 *   skeleton — lì basta la memoization di MessageRow (si ri-renderizza solo
 *   l'ultima bolla), quindi renderizziamo i messaggi live.
 *
 * @param messages `ChatMessageBoxProps["messages"]`? - cronologia della conversazione, vedi ogni campo su `ChatMessageBoxProps` sopra
 * @param className string?
 * @param status string? - scritta di avanzamento mostrata sotto l'ultimo messaggio, vedi `ChatMessageBoxProps.status` sopra
 * @param onStop `() => void`? - interruzione della risposta in corso, vedi `ChatMessageBoxProps.onStop` sopra
 * @returns `React.ReactNode`
 */
export function ChatMessageBox({messages, className, status, onStop}: ChatMessageBoxProps) {
    const deferredMessages = useDeferredValue(messages);
    const caughtUp = deferredMessages === messages;
    const doneRef = useRef(false);
    if (caughtUp) doneRef.current = true;
    const showSkeleton = !caughtUp && !doneRef.current && (messages?.length ?? 0) > 0;

    /**
     * @review - 2026-08-10
     * Riga a cui si affianca il "Ferma": l'ULTIMA ricevuta che abbia del testo,
     * ma solo fra quelle DOPO l'ultimo messaggio dell'utente — cioè solo dentro
     * il turno in corso. Non semplicemente l'ultima della lista, perché in coda
     * a un messaggio possono esserci il segnalino "Ho una domanda per te" e la
     * riga dei documenti allegati, e il bottone deve stare dentro l'altezza del
     * TESTO.
     *
     * Il vincolo sul turno è ciò che evita di appiccicare il bottone alla
     * RISPOSTA PRECEDENTE nei secondi in cui l'agente ha preso in carico il
     * prompt ma non ha ancora scritto niente: lì l'ultima riga con del testo è
     * quella del turno prima, che non ha nulla da fermare. Finché non comincia a
     * scrivere il bottone semplicemente non c'è.
     */
    const lastSentIndex = (messages ?? []).reduce(
        (last, message, index) => (message.direction === MessageDirection.sent ? index : last),
        -1,
    );
    const stopIndex = onStop && !showSkeleton
        ? (messages ?? []).reduce(
            (last, message, index) =>
                index > lastSentIndex && message.direction === MessageDirection.received && message.contents?.text
                    ? index
                    : last,
            -1,
        )
        : -1;

    return (
        <ScrollBox direction="horizontal" className={`py-4 ${className}`} hideScrollBar>
            <div className="flex flex-col w-full !gap-[4px] items-start justify-items-start p-0 font-ibm-plex-sans">
                {showSkeleton
                    ? <MessageListSkeleton messages={messages!} />
                    : messages?.map((message, index) => (
                        <MessageRow
                            key={index}
                            text={message.contents?.text}
                            direction={message.direction}
                            isAsking={message.isAsking}
                            attachment={message.contents?.attachment}
                            files={message.files}
                            onStop={index === stopIndex ? onStop : undefined}
                        />
                    ))}
                {/* Sempre in coda, anche sopra lo skeleton: lo stato riguarda
                    la risposta in arrivo, non la cronologia già renderizzata. */}
                {status && <StatusRow status={status} />}
            </div>
        </ScrollBox>
    )
}

/**
 * @deprecated Template esclusivamente di testing
 */
export function TemplateTestingComponent() {
    return (
        <div className="flex flex-row w-[210px] h-[160px] rounded-[6px] bg-[#D9D9D9] items-center justify-center">
            <p>Preview</p>
        </div>
    )
}
