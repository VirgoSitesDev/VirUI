"use client";

import { useEffect } from "react";
import { Animated } from "./animated";
import { useAnimatedState, useTransitionName } from "../lib/transition";

export interface NotificationProps {
    title: string
    icon?: React.ReactNode
    duration?: number
    action?: React.ReactNode
}

const DEFAULT_DURATION = 3000;

/**
 * `client component` Notification component.
 * @param title string - Title visualized on the notification
 * @param icon React.ReactNode - Default `null` - Icon to be visualized on at the start of the icon
 * @param duration number - Default `3000ms` - Duration for the notification in ms.
 * @param action React.ReactNode - Default `null` - Action buttons at the end of the notification.
 * @example
 *  <Notification
 *      title="New message"
 *      icon={<MessageIcon />}
 *      duration={5000}
 *      action={
 *          <>
 *              <Button variant="primary">Go to chat</Button>
 *              <Button variant="secondary">Ok</Button>
 *          </>
 *      }
 *  />
 */
export function Notification({ title, icon, duration = DEFAULT_DURATION, action }: NotificationProps) {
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
         */
        <Animated
            name={name}
            kind="slide-up"
            role="status"
            className="group relative overflow-hidden flex flex-row w-full h-fit items-center p-[4px] bg-virgo-gray-100 rounded-[20px]"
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
             */}
            <div
                key={duration}
                aria-hidden="true"
                onAnimationEnd={() => setVisible(false)}
                className="notification-progress absolute inset-0 bg-virgo group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
                style={{ "--notification-duration": `${duration}ms` } as React.CSSProperties}
            ></div>
            {/* CONTENT */}
            <div className="relative flex flex-row w-full h-full gap-[14px] items-center pl-[16px] pr-[8px] py-[8px] rounded-[16px] bg-virgo-gray-100">
                {icon &&
                    icon
                }

                <span className="text-nowrap font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray">{title}</span>

                {action &&
                    <div className="flex flex-row items-center gap-[14px] pl-[20px] ml-auto">
                        {action}
                    </div>
                }
            </div>
        </Animated>
    )
}
