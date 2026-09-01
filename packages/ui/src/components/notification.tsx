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

import { useEffect } from "react";
import { Animated } from "./animated";
import { useAnimatedState, useTransitionName } from "../lib/transition";
import { cl } from "../lib/utils";

export interface NotificationProps {
    title: string
    icon?: React.ReactNode
    /**
     * Quanto vive la notifica, in ms. Allo scadere se ne va da sola: è la
     * strada normale, e non serve fare niente perché succeda.
     *
     * `0` la rende PERMANENTE: la barra non parte, non c'è nessun conto alla
     * rovescia, e resta in scena finché qualcuno non chiama `dismiss` — dallo
     * store con il suo id, o da un bottone in `action`. Serve a quello che non
     * può sparire mentre non guardi: un errore da leggere, un'operazione che
     * chiede una risposta.
     */
    duration?: number
    /**
     * Bottoni in coda alla notifica.
     *
     * Come funzione riceve `dismiss`, che chiude QUESTA notifica PRIMA che il
     * tempo scada — è una scorciatoia, non l'unico modo di finire: con una
     * durata normale la notifica se ne va comunque da sé, e il bottone "Ok"
     * serve solo a chi non ha voglia di aspettare. Con `duration: 0`, invece,
     * è l'unica uscita.
     *
     * Resta accettato anche un nodo, che è il caso comune (un "Vai alla chat"
     * naviga e basta) e non deve pagare la sintassi in più.
     */
    action?: React.ReactNode | ((dismiss: () => void) => React.ReactNode)
    /**
     * Chiamata quando la notifica ha finito — la barra è arrivata in fondo, o
     * un bottone di `action` l'ha chiusa prima. È il passaggio di consegne:
     * la notifica dice che ha finito, e chi la possiede la toglie dal proprio
     * stato (vedi lib/notifications.ts). Senza, l'app non aveva modo di
     * saperlo e si ritrovava nodi montati che non disegnavano più niente.
     *
     * Se assente, la notifica si smonta da sé come prima. Non è un residuo:
     * tiene in piedi l'uso standalone — una `<Notification />` da sola in una
     * pagina o in un catalogo di componenti — e con esso la promessa che chi
     * la usa la monta e basta.
     */
    onEnd?: () => void
}

const DEFAULT_DURATION = 3000;

/**
 * `client component` A single notification: the box that slides in from the
 * top, fills its progress bar and slides back out.
 *
 * You normally DON'T write this in your JSX. Mount `<NotificationProvider />`
 * once in the app shell and call `notify()` (lib/notifications.ts): the
 * provider mounts a `Notification` for every item, gives it the `key` and the
 * `onEnd` that removes it, and owns the position, the stacking and the live
 * region — none of which this component knows about. It is a `w-full` box,
 * so on its own it fills whatever it is put into.
 *
 * Writing it directly is still supported for the standalone cases (a demo
 * page, a component catalogue): without `onEnd` it unmounts itself when the
 * bar ends. Note that it enters once, on mount — showing a second one means
 * mounting a new instance, which is exactly what the provider does with the
 * store id as `key`.
 *
 * ── How it ends ──
 * By itself, when the bar reaches the end. That is the normal path and needs
 * nothing: `duration` runs out, the notification leaves. `dismiss` — the
 * argument `action` receives — only closes it EARLIER, for the "Ok" button of
 * someone who does not want to wait; it is not a second lifecycle. The one
 * exception is `duration: 0`, which stops the clock altogether: no bar, no
 * countdown, and `dismiss` becomes the only way out.
 * @param title string - Title visualized on the notification
 * @param icon React.ReactNode - Default `null` - Icon to be visualized on at the start of the icon
 * @param duration number - Default `3000ms` - How long the notification lives, in ms. `0` makes it permanent: no bar, no countdown, it stays until `dismiss`.
 * @param action React.ReactNode | ((dismiss: () => void) => React.ReactNode) - Default `null` - Action buttons at the end of the notification. As a function it receives `dismiss`, which closes this notification early — the only way out when `duration` is `0`.
 * @param onEnd () => void - Default `null` - Called when the notification is done, by the bar or by `dismiss`. Set by `NotificationProvider`; without it the notification unmounts itself.
 * @example
 *  // the normal way: the provider builds this for you
 *  notify({
 *      title: "New message",
 *      icon: <MessageIcon />,
 *      duration: 5000,
 *      action: (dismiss) =>
 *          <>
 *              <Button variant="primary">Go to chat</Button>
 *              <Button variant="secondary" onClick={dismiss}>Ok</Button>
 *          </>,
 *  });
 *
 *  // standalone, outside a provider
 *  <Notification title="New message" icon={<MessageIcon />} duration={5000} />
 */
export function Notification({ title, icon, duration = DEFAULT_DURATION, action, onEnd }: NotificationProps) {
    /**
     * La notifica gestisce da sé la propria vita: entra dall'alto, riempie la
     * barra, risale ed esce. Chi la usa la monta e basta.
     *
     * ── Il tempo lo tiene il CSS, non JS ────────────────────────────────────
     * Qui non c'è nessun `setTimeout`: a chiudere la notifica è l'`animationend`
     * della barra. Un timer parallelo sarebbe un SECONDO orologio da tenere
     * d'accordo con il primo, e non ci riuscirebbe — parte quando React esegue
     * l'effect, mentre la keyframe parte quando il browser dipinge il nodo la
     * prima volta, che dentro una view transition è qualche frame più tardi.
     * Quello scarto si vedeva come una barra che se ne va prima di essere
     * arrivata in fondo.
     *
     * Con un orologio solo il problema non esiste per costruzione: l'uscita
     * comincia nell'istante in cui la barra è piena, perché è la barra a
     * ordinarla. Ed è anche il motivo per cui la pausa in hover è due classi
     * Tailwind e non uno stato: fermando l'animazione si ferma l'evento che
     * chiude la notifica, quindi si ferma tutto.
     *
     * ── Perché si parte da `false` ──────────────────────────────────────────
     * L'entrata è un'animazione di MONTAGGIO, e il motore (lib/transition.ts)
     * anima la differenza fra due fotografie del DOM. Rendendo la notifica già
     * visibile al primo render non esisterebbe una foto "prima" in cui è
     * assente: comparirebbe e basta. Quindi il primo render non disegna nulla e
     * un effect la accende passando da `animate()` — la foto vecchia è la
     * pagina senza notifica, quella nuova la pagina con, e il browser interpola
     * lo scorrimento dall'alto.
     *
     * ── Perché l'uscita non ha bisogno di niente ───────────────────────────
     * Allo scadere si torna a `null`. Non serve tenere in vita l'elemento per
     * vederlo uscire (il compito che nelle librerie a molla ha AnimatePresence):
     * il browser sta animando la sua fotografia, che esiste anche quando il
     * nodo nel DOM non c'è più.
     */
    const name = useTransitionName("notification");
    const [visible, setVisible] = useAnimatedState(false);

    useEffect(() => {
        setVisible(true);
    }, [setVisible]);

    /**
     * Notifica permanente: l'orologio non parte proprio.
     *
     * Si spegne l'animazione della barra invece di darle una durata enorme,
     * perché l'orologio È l'animazione — finché quella corre, prima o poi
     * arriva l'`animationend` che chiude tutto. Una durata "abbastanza lunga"
     * sarebbe una scadenza travestita da permanenza, e la barra intanto
     * striscerebbe in avanti raccontando un conto alla rovescia che non c'è.
     *
     * Senza la classe la barra resta al suo `scaleX(1)` naturale, cioè piena:
     * è la lettura giusta di "non sta scadendo niente". A zero sembrerebbe una
     * barra rotta, ferma sul punto di partire.
     *
     * Anche le negative finiscono qui: sono comunque un tempo che non esiste,
     * e senza questo ramo l'aritmetica del CSS le taglierebbe a `0ms`, cioè
     * una notifica che lampeggia e sparisce.
     */
    const permanent = duration <= 0;

    /**
     * L'unico punto in cui la notifica finisce, chiamato sia dalla barra che
     * dai bottoni di `action`.
     *
     * Il bivio è su CHI possiede la vita dell'istanza. Con `onEnd` la notifica
     * si limita ad annunciare che ha finito e lascia che sia chi la possiede a
     * toglierla dalla lista (`<NotificationProvider />` chiama `dismiss`): è quello
     * che rende l'uscita e la rimozione dallo stato un gesto solo, animato
     * insieme al riassestamento delle notifiche rimaste.
     *
     * Senza, si smonta da sé come faceva prima. Il fallback non è pigrizia: è
     * ciò che tiene in piedi una `<Notification />` messa in pagina da sola,
     * che altrimenti resterebbe ferma in eterno perché nessuno la chiude.
     */
    const end = () => (onEnd ? onEnd() : setVisible(false));

    if (!visible) return null;

    return (
        /**
         * `slide-up` è entrata E uscita dallo stesso lato: la categoria dice il
         * LATO da cui l'elemento entra ed esce, non il verso del movimento (le
         * keyframe sono `vt-enter-up` / `vt-exit-up` in transitions.css).
         * Dall'alto scende, verso l'alto risale.
         *
         * Il nome arriva da `useTransitionName` e non è una costante: due
         * elementi con lo stesso `view-transition-name` fanno ABORTIRE l'intera
         * transizione, e di notifiche in pagina ce ne può essere più d'una.
         *
         * `group` è quello che permette alla barra di reagire all'hover e al
         * fuoco di TUTTA la notifica, bottoni di `action` compresi, restando una
         * classe: senza, la barra ascolterebbe solo il puntatore sopra di sé.
         *
         * `relative` + `overflow-hidden` sono il contenitore della barra: la
         * barra è sfilata dal flusso (`absolute inset-0`) e riempie tutto il
         * riquadro, quindi non entra nella riga flex e non sposta di un pixel il
         * contenuto mentre avanza. Il ritaglio è quello che le dà i bordi tondi
         * del box senza doverli ridichiarare.
         *
         * Via il `gap-[10px]`: un elemento assoluto non è un flex item, quindi
         * il gap non ha più nessuno da separare. Era lo spazio che teneva il
         * posto alla barra quando stava in riga a larghezza zero, e adesso quel
         * posto è il padding di 4px tutto attorno.
         *
         * @review - 2026-08-31
         * Via il `role="status"`: la live region adesso vive nel contenitore
         * (components/notification-provider.tsx), persistente e vuota, che è
         * l'unica forma che gli screen reader annunciano in modo affidabile — una
         * region che nasce con il testo già dentro non era osservata da
         * nessuno nel momento in cui il testo è comparso. Tenerlo anche qui
         * darebbe live region annidate, cioè l'annuncio doppio o perso.
         */
        <Animated
            name={name}
            kind="slide-up"
            // Esplicito perché il default di <Animated> sta migrando a "css":
            // qui serve la view transition, che anima anche l'USCITA — una
            // notifica che se ne va scorrendo, non che sparisce di colpo.
            engine="view-transition"
            className="group relative overflow-hidden flex flex-row w-full h-full items-center p-[4px] bg-virgo-gray-100 rounded-[20px]"
        >
            {/* PROGRESS BAR */}
            {/**
             * `onAnimationEnd` è l'unico pezzo di JS nel ciclo di vita: la barra
             * arriva in fondo e ordina l'uscita.
             *
             * La pausa è `group-hover` e `group-focus-within`, cioè CSS puro.
             * `focus-within` non è un di più: i bottoni di `action` si
             * raggiungono in Tab, e chi ci arriva da tastiera sta leggendo la
             * notifica esattamente come chi la sopravvola — senza, sparirebbe
             * sotto le dita di chi sta per premerla.
             *
             * `key` sulla durata: se la prop cambia, React rimonta il nodo e
             * l'animazione riparte con il tempo nuovo invece di proseguire con
             * quello vecchio.
             *
             * Permanente, tutto questo non c'è: niente classe, quindi niente
             * animazione, quindi nessun `animationend` da aspettare — la
             * notifica resta finché non la chiude `dismiss`. Cadono con essa
             * anche la pausa in hover, che non avrebbe più niente da fermare,
             * e la variabile della durata, che nessuno leggerebbe.
             */}
            <div
                key={duration}
                aria-hidden="true"
                onAnimationEnd={permanent ? undefined : end}
                className={cl(
                    `absolute inset-0 ${duration != 0 ? "bg-virgo" : "bg-virgo-gray-100"}`,
                    !permanent && "notification-progress group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]",
                )}
                style={permanent ? undefined : { "--notification-duration": `${duration}ms` } as React.CSSProperties}
            ></div>
            {/* CONTENT */}
            <div className="relative flex flex-row w-full h-full gap-[14px] items-center pl-[16px] pr-[8px] py-[8px] rounded-[16px] bg-virgo-gray-100">
                {icon &&
                    icon
                }

                <span className="text-nowrap font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray">{title}</span>

                {/**
                 * @review - 2026-08-31
                 * `action` come funzione va CHIAMATA qui, non renderizzata:
                 * `dismiss` è una cosa che solo la notifica conosce, quindi
                 * l'unico posto in cui i bottoni possono riceverlo è dentro
                 * di lei. È il pezzo che dà finalmente qualcosa da chiamare a
                 * un "Ok".
                 */}
                {action &&
                    <div className="flex flex-row items-center gap-[14px] pl-[20px] ml-auto">
                        {typeof action === "function" ? action(end) : action}
                    </div>
                }
            </div>
        </Animated>
    )
}
