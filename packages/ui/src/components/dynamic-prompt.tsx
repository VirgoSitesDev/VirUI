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

/**
 * @module DynamicPrompt
 * @description Sequential dynamic prompt: presents one question at a time,
 * collects the answers and submits them as a batch once the group is closed.
 * Questions may arrive streamed from the parent (one per render).
 */

"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { UIMessage } from "ai"
import { cl } from "../lib/utils"
import { Button } from "./button"
import { CustomSendIcon } from "@virgositesdev/icons/icon"
import { ShimmerText } from "./shimmer-text"
import type { MultiQuestionState, SuggestedAnswers } from "../lib/types"

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Pattern matching virtual-keyboard devices (they need the dedicated send button). */
const MOBILE_USER_AGENT_PATTERN = /Android|iPhone|iPad|iPod/

/** Non-printable group-signature separator (avoids collisions with `|` inside texts). */
const SIGNATURE_SEPARATOR = "\u0000"

/** Fade-out gradient above the prompt. */
const FADE_GRADIENT =
  "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 1) 100%)"

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

/**
 * Props for {@link DynamicPrompt}.
 */
export interface DynamicPromptProps {
  /** Streamed question group. When `null`, the static fallback is used. */
  questionGroup?: MultiQuestionState | null
  /** Static fallback: single question (non-streaming compatibility). */
  fallbackQuestion?: string
  /** Static fallback placeholder. */
  fallbackPlaceholder?: string
  /** Static fallback suggested answers. */
  fallbackSuggestions?: SuggestedAnswers
  /** Active tool name (shows the "cancel and exit" button). */
  toolName?: string
  /** Extra classes on the container. */
  className?: string
  /** Current textarea text (parent-controlled). */
  value?: string
  /** Notifies textarea changes. */
  onChange?: (value: string) => void
  /** Empty submit (no active question): e.g. free-form message. */
  onSubmit?: (e: React.FormEvent) => void
  /** Batched submit of the collected answers, one per line. */
  onSelectAnswer?: (answer: string) => void
  /** Disables the mobile send button. */
  isBusy?: boolean
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Detects virtual-keyboard devices.
 *
 * @returns `true` on Android/iOS.
 */
function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(MOBILE_USER_AGENT_PATTERN.test(navigator.userAgent))
  }, [])

  return isMobile
}

// ---------------------------------------------------------------------------
// Tool-output helpers
// ---------------------------------------------------------------------------

/** Message part with an already-available tool output. */
type CompletedToolPart = Extract<UIMessage["parts"][number], { type: string }> & {
  state: "output-available"
  output?: unknown
}

/**
 * Type guard for a part with an available output.
 *
 * @param part - Message part to inspect.
 * @returns `true` when the part has `state === "output-available"`.
 */
function isCompletedPart(part: UIMessage["parts"][number]): part is CompletedToolPart {
  return "state" in part && part.state === "output-available"
}

/**
 * Reads a tool output by name, both in typed (`tool-<name>`)
 * and dynamic (`dynamic-tool` + `toolName`) form.
 *
 * @param part - Message part to inspect.
 * @param toolName - Name of the tool to look for.
 * @returns The tool output, or `null` when missing or not ready.
 */
function getCompletedToolOutput(
  part: UIMessage["parts"][number],
  toolName: string,
): unknown | null {
  const isTarget =
    part.type === `tool-${toolName}` ||
    (part.type === "dynamic-tool" && (part as { toolName?: string }).toolName === toolName)
  if (!isTarget || !isCompletedPart(part)) return null
  return part.output ?? null
}

/**
 * Derives the question group from the message thread.
 *
 * Scans from the newest message back to the first user message:
 * `askQuestionTool` outputs are the progressive source (one question
 * at a time, in formulation order), while `presentQuestionsTool`
 * declares the group as closed and acts as a full-list fallback.
 *
 * @param messages - Full conversation thread.
 * @returns The current-turn question group, or `null`.
 */
export function usePromptGroup(messages: UIMessage[]): MultiQuestionState | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i]
    if (!message) continue
    if (message.role === "user") return null

    const collected: MultiQuestionState["questions"] = []
    let isClosed = false

    for (const part of message.parts ?? []) {
      const asked = getCompletedToolOutput(part, "askQuestionTool") as
        MultiQuestionState["questions"][number] | null
      if (asked?.question) {
        collected.push({
          question: asked.question,
          placeholder: asked.placeholder,
          suggestedAnswers: asked.suggestedAnswers,
        })
        continue
      }

      const presented = getCompletedToolOutput(part, "presentQuestionsTool") as {
        questions?: MultiQuestionState["questions"]
      } | null
      if (presented) {
        isClosed = true
        if (collected.length === 0 && presented.questions?.length) {
          collected.push(...presented.questions)
        }
      }
    }

    if (collected.length > 0) return { questions: collected, complete: isClosed }
  }
  return null
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Single-question dynamic prompt with a streaming queue.
 *
 * The parent passes one question at a time (one re-render per LLM arrival);
 * the component queues them internally, presents them in sequence and submits
 * the collected answers once the group closes.
 *
 * @param props - {@link DynamicPromptProps}.
 * @returns The prompt with active question, suggestions and textarea.
 */
export function DynamicPrompt({
  questionGroup,
  fallbackQuestion,
  fallbackPlaceholder,
  fallbackSuggestions,
  toolName,
  className,
  value = "",
  onChange,
  onSubmit,
  onSelectAnswer,
  isBusy,
}: DynamicPromptProps) {
  const isMobile = useIsMobile()
  const [activeIndex, setActiveIndex] = useState(0)
  const [collectedResponses, setCollectedResponses] = useState<string[]>([])

  const previousSignatureRef = useRef("")
  const submittedSignatureRef = useRef("")
  const onSelectAnswerRef = useRef(onSelectAnswer)

  useEffect(() => {
    onSelectAnswerRef.current = onSelectAnswer
  }, [onSelectAnswer])

  const resolvedGroup = useMemo<MultiQuestionState | null>(() => {
    if (questionGroup) return questionGroup
    if (fallbackQuestion || fallbackPlaceholder) {
      return {
        questions: [
          {
            question: fallbackQuestion ?? "",
            placeholder: fallbackPlaceholder,
            suggestedAnswers: fallbackSuggestions,
          },
        ],
        complete: true,
      }
    }
    return null
  }, [questionGroup, fallbackQuestion, fallbackPlaceholder, fallbackSuggestions])

  const questions = useMemo(() => resolvedGroup?.questions ?? [], [resolvedGroup])
  const questionCount = questions.length
  const isGroupClosed = resolvedGroup?.complete ?? true
  const activeQuestion = questions[activeIndex]

  /** Group signature: changes on every added question or replaced group. */
  const groupSignature = useMemo(
    () => questions.map((entry) => entry.question).join(SIGNATURE_SEPARATOR),
    [questions],
  )

  /**
   * Sequential reset on new groups only. When the signature extends the
   * previous one it is a tail append (streaming) and state is kept;
   * otherwise it starts over from scratch.
   */
  useEffect(() => {
    if (groupSignature === previousSignatureRef.current) return
    const isAppend =
      previousSignatureRef.current !== "" && groupSignature.startsWith(previousSignatureRef.current)
    previousSignatureRef.current = groupSignature
    if (!isAppend) {
      setActiveIndex(0)
      setCollectedResponses([])
      submittedSignatureRef.current = ""
    }
  }, [groupSignature])

  /** Every known question is answered but the group is still open. */
  const isAwaitingNextQuestion = questionCount > 0 && !activeQuestion && !isGroupClosed

  /** Batched submit once the group is closed and everything is answered (runs once). */
  useEffect(() => {
    if (!isGroupClosed || questionCount === 0) return
    if (activeIndex < questionCount) return
    if (submittedSignatureRef.current === groupSignature) return
    submittedSignatureRef.current = groupSignature
    onSelectAnswerRef.current?.(collectedResponses.join("\n\n"))
    setActiveIndex(0)
    setCollectedResponses([])
  }, [isGroupClosed, questionCount, activeIndex, groupSignature, collectedResponses])

  /** Records the answer to the active question and advances. */
  const answerActiveQuestion = useCallback((response: string) => {
    setCollectedResponses((prev) => [...prev, response])
    setActiveIndex((prev) => prev + 1)
  }, [])

  /** Textarea submit: sends free text or the answer to the active question. */
  const handleTextSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault()
      if (questionCount === 0) {
        onSubmit?.(event)
        return
      }
      if (!activeQuestion) return
      const text = value.trim()
      if (!text) return
      answerActiveQuestion(`${activeQuestion.question}: ${text}`)
      onChange?.("")
    },
    [questionCount, activeQuestion, value, answerActiveQuestion, onSubmit, onChange],
  )

  const showCard = Boolean(activeQuestion ?? isAwaitingNextQuestion)

  return (
    <div
      className={cl("relative pb-0 pt-[90px] w-full z-[10] pointer-events-none", className)}
      /* style={{ background: FADE_GRADIENT }} */
    >
      {toolName && (
        <div className="flex flex-row w-full h-fit pb-[12px] gap-[10px] items-end justify-end pointer-events-none">
          <button className="cursor-pointer hover:text-virgo-gray active:text-virgo-gray w-fit h-fit font-ibm-plex-sans font-bold text-[16px] text-virgo underline decoration-[2px] pointer-events-auto">
            Annulla ed esci da {toolName}
          </button>
        </div>
      )}
      <form
        className={
          showCard
            ? `flex flex-col gap-[20px] w-full h-fit px-[12px] pb-[12px] pt-[18px] items-start justify-left rounded-t-[20px] rounded-b-[30px] bg-virgo-gray-140 inset-ring-[1px] inset-ring-virgo font-ibm-plex-sans pointer-events-auto`
            : `pointer-events-auto`
        }
        onSubmit={handleTextSubmit}
      >
        {activeQuestion && (
          <ActiveQuestionBlock
            question={activeQuestion.question}
            suggestions={activeQuestion.suggestedAnswers}
            position={activeIndex}
            total={questionCount}
            showProgress={questionCount > 1}
            isStreaming={!isGroupClosed}
            onPick={(label) => answerActiveQuestion(`${activeQuestion.question}: ${label}`)}
          />
        )}
        {isAwaitingNextQuestion && (
          <div className="flex flex-row w-full h-fit items-center gap-[10px] ps-[10px] pe-0 py-0">
            <ShimmerText className="text-[16px]/[16px] text-left">
              Sto preparando la prossima domanda
            </ShimmerText>
          </div>
        )}
        <div className="flex flex-row items-end p-0 gap-[14px] min-h-[40px] w-full justify-left">
          <textarea
            rows={1}
            placeholder={
              isAwaitingNextQuestion
                ? "Attendi la prossima domanda..."
                : (activeQuestion?.placeholder ?? fallbackPlaceholder ?? "Scrivi...")
            }
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={isAwaitingNextQuestion}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                e.currentTarget.closest("form")?.requestSubmit()
              }
            }}
            className="flex w-full px-[21px] py-[12px] text-[16px]/[18px] bg-white rounded-[20px] inset-ring-1 inset-ring-virgo-gray caret-virgo border-none outline-none resize-none overflow-y-auto max-h-[190px] [field-sizing:content] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-button]:size-0 [&::-webkit-scrollbar-button:hover]:hidden [&::-webkit-scrollbar-button:hover]:size-0 placeholder:truncate placeholder:m-0 disabled:cursor-not-allowed"
          />
          {isMobile && (
            <Button variant="icon" disabled={isBusy} className="h-[40px] w-[40px]">
              <CustomSendIcon size={16} />
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

/**
 * Props for the active-question block.
 */
interface ActiveQuestionBlockProps {
  /** Question text. */
  question: string
  /** Suggested answers (text buttons or React nodes). */
  suggestions?: SuggestedAnswers
  /** Zero-based index of the current question. */
  position: number
  /** Number of questions known so far. */
  total: number
  /** Shows the counter when there is more than one question. */
  showProgress: boolean
  /** Whether the group is still streaming (`+` after the counter). */
  isStreaming: boolean
  /** Text-suggestion selection. */
  onPick: (label: string) => void
}

/**
 * Active question with counter and suggestions.
 *
 * @param props - {@link ActiveQuestionBlockProps}.
 * @returns The question block.
 */
function ActiveQuestionBlock({
  question,
  suggestions,
  position,
  total,
  showProgress,
  isStreaming,
  onPick,
}: ActiveQuestionBlockProps) {
  const hasTextSuggestions = suggestions != null && "textAnswers" in suggestions
  const hasCustomSuggestions = suggestions != null && "ReactAnswer" in suggestions

  return (
    <div
      className={cl(
        "flex w-full h-fit items-start justify-items-start gap-[14px] p-0",
        hasCustomSuggestions ? "flex-row" : "flex-col",
      )}
    >
      <div className="flex flex-row w-full h-fit items-center justify-between gap-[10px] ps-[10px] pe-0 py-0">
        <p className="w-full h-fit text-[16px]/[16px] font-bold text-virgo text-left">{question}</p>
        {showProgress && (
          <QuestionCounter position={position} total={total} isStreaming={isStreaming} />
        )}
      </div>
      {suggestions && (
        <div
          className={cl(
            "flex w-full h-fit gap-[10px] items-center justify-items-start p-0",
            hasTextSuggestions ? "flex-col" : "flex-row justify-around",
          )}
        >
          {hasTextSuggestions &&
            suggestions.textAnswers?.map((label, index) => (
              <button
                key={index}
                type="button"
                onClick={() => onPick(label)}
                className="w-full h-fit items-center justify-items-stretch px-[12px] py-[10px] rounded-[12px] bg-virgo-gray-140 inset-ring-1 inset-ring-virgo-gray/10 hover:bg-virgo-gray-280 cursor-pointer text-left"
              >
                <p className="w-full h-fit text-[16px]/[16px] text-virgo-gray text-left">{label}</p>
              </button>
            ))}
          {hasCustomSuggestions &&
            suggestions.ReactAnswer?.map((node, index) => <div key={index}>{node}</div>)}
        </div>
      )}
    </div>
  )
}

/**
 * Props for the progress counter.
 */
interface QuestionCounterProps {
  /** Current zero-based index. */
  position: number
  /** Known total (grows while streaming). */
  total: number
  /** Shows `+` when more questions may still arrive. */
  isStreaming: boolean
}

/**
 * `position/total` question counter.
 *
 * @param props - {@link QuestionCounterProps}.
 * @returns The counter.
 */
function QuestionCounter({ position, total, isStreaming }: QuestionCounterProps) {
  return (
    <p className="shrink-0 text-[13px] text-virgo-gray/60 font-ibm-plex-sans">
      {position + 1}/{total}
      {isStreaming ? "+" : ""}
    </p>
  )
}

// ---------------------------------------------------------------------------
// Backward compatibility
// ---------------------------------------------------------------------------

/** Legacy component alias (use {@link DynamicPrompt}). */
export const ChatInput = DynamicPrompt

/** Legacy props-type alias (use {@link DynamicPromptProps}). */
export type ChatInputProps = DynamicPromptProps

/** Legacy hook alias (use {@link usePromptGroup}). */
export const useInteractionState = usePromptGroup
