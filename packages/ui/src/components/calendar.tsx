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

import { useState } from "react"
import { Button } from "./button"
import { Chevron } from "@virgositesdev/icons/icon"
import { IconDirection } from "@virgositesdev/icons/types"
import { capitalize } from "../lib/utils"
import { createWarnings } from "@virgositesdev/design-rules"

const warn = createWarnings("Calendar")

export interface CalendarProps {
  date?: Date
  selectedDate?: Date | [Date, Date] | null
  onSelectedChange?: (value: Date | [Date, Date]) => void
  suggestedDates?: Array<{ label?: string; date: Date }>
  isDeadline?: boolean
  isRange?: boolean
  ignoreWarnings?: boolean
}

export function Calendar({
  date = new Date(),
  selectedDate,
  onSelectedChange,
  suggestedDates,
  isDeadline = false,
  isRange = false,
  ignoreWarnings = false,
}: CalendarProps) {
  if (!isRange && Array.isArray(selectedDate) && selectedDate != undefined) {
    selectedDate = selectedDate[0]
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail:
        "Passing two selected dates while `isRange = false` makes no sense. Only the first date will be used.",
      ignoreWarnings,
    })
  }

  if (isRange && suggestedDates) {
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "Suggested dates have been designed for single date selection, not for ranges.",
      ignoreWarnings,
    })
  }

  const DAYS_LABELS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"]

  // CONTROLLABLE
  const [selectedDateState, setSelectedDate] = useState<Date | [Date, Date] | undefined>(
    selectedDate ?? undefined,
  )
  // Compared by day values, so an inline `new Date()` in the parent doesn't reset the state on every render
  const selectedKey =
    selectedDate == undefined ? "" : [selectedDate].flat().map(startOfDay).join(",")
  const [prevSelectedKey, setPrevSelectedKey] = useState(selectedKey)
  if (selectedKey !== prevSelectedKey) {
    setPrevSelectedKey(selectedKey)
    setSelectedDate(selectedDate ?? undefined)
  }

  const selected = selectedDateState
  const [viewDate, setViewDate] = useState(date)
  // INTERNAL
  const [hoveredDate, setHoveredDate] = useState<Date | undefined>(undefined)

  const handleSelect = (clicked: Date) => {
    let next: Date | [Date, Date]
    // In range mode a single stored date is waiting for the second click
    if (isRange && selected instanceof Date) {
      const [first, second] = [selected, clicked].sort((a, b) => a.getTime() - b.getTime())
      next = [first, second]
    } else {
      next = clicked
    }
    setSelectedDate(next)
    onSelectedChange?.(next)
  }

  const MONTH_ARRAY = getMonthArray({
    month: viewDate.getMonth(),
    year: viewDate.getFullYear(),
    selected,
    hovered: isRange ? hoveredDate : undefined,
    isDeadline,
  })
  const suggestions = getSuggestionsArray({ suggestions: suggestedDates, ignoreWarnings })

  return (
    <div className="[--cal-gap:16px] flex flex-col w-full h-fit gap-[20px] p-[16px] rounded-[20px] bg-virgo-gray-100 inset-ring-1 inset-ring-virgo-gray/[10%]">
      {/* CALENDARIO */}
      <div className="flex flex-col w-full h-fit gap-[20px] p-0">
        {/* HEADER */}
        <div className="flex flex-row w-full h-fit items-center justify-between px-[4px] pt-[4px] pb-0">
          <div className="flex flex-row items-center gap-[4px] p-0">
            <Button
              variant="icon-square"
              className="p-[6px] rounded-[4px]"
              onClick={() =>
                setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
              }
            >
              <Chevron direction={IconDirection.l} color="#fdfdfd" size={8} />
            </Button>
            {viewDate.getFullYear() + viewDate.getMonth() / 100 >
              new Date().getFullYear() + new Date().getMonth() / 100 && (
              <button
                onClick={() => setViewDate(new Date())}
                className="flex flex-row w-fit h-fit items-center gap-[4px] px-[7px] py-[4px] rounded-[4px] bg-virgo inset-ring-1 inset-ring-virgo-gray/[10%] font-ibm-plex-sans font-semibold text-[9px] text-virgo-gray-100 cursor-pointer"
              >
                <Chevron direction={IconDirection.l} color="#fdfdfd" size={8} />
                oggi
              </button>
            )}
          </div>
          <span className="font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray">
            {capitalize(MONTH_ARRAY.monthLabel)} {MONTH_ARRAY.fullYear}
          </span>
          <div className="flex flex-row items-center gap-[4px] p-0">
            {viewDate.getFullYear() + viewDate.getMonth() / 100 <
              new Date().getFullYear() + new Date().getMonth() / 100 && (
              <button
                onClick={() => setViewDate(new Date())}
                className="flex flex-row w-fit h-fit items-center gap-[4px] px-[7px] py-[4px] rounded-[4px] bg-virgo inset-ring-1 inset-ring-virgo-gray/[10%] font-ibm-plex-sans font-semibold text-[9px] text-virgo-gray-100 cursor-pointer"
              >
                oggi
                <Chevron direction={IconDirection.r} color="#fdfdfd" size={8} />
              </button>
            )}
            <Button
              variant="icon-square"
              className="p-[6px] rounded-[4px]"
              onClick={() =>
                setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
              }
            >
              <Chevron direction={IconDirection.r} color="#fdfdfd" size={8} />
            </Button>
          </div>
        </div>
        {/* DAYS */}
        <div className="flex flex-col w-full h-fit">
          {/* LABELS */}
          <div className="grid grid-cols-7 w-full h-fit gap-x-(--cal-gap) p-0">
            {DAYS_LABELS.map((day, index) => (
              <span
                key={index}
                className="flex flex-row items-center justify-center h-[18px] font-ibm-plex-sans font-regular text-[12px] text-virgo-gray/[40%]"
              >
                {day}
              </span>
            ))}
          </div>
          {/* CONTENT */}
          <div
            className="flex flex-col w-full h-fit gap-(--cal-gap) px-0 pt-[8px] pb-0"
            onMouseLeave={() => setHoveredDate(undefined)}
          >
            {/* ROWS */}
            {MONTH_ARRAY.weeks.map((week, index) => (
              <div key={index} className="grid grid-cols-7 w-full h-fit gap-x-(--cal-gap) p-0">
                {/* CELL */}
                {week.map((day) => {
                  const hasBand = day.isHighlighted || day.isRangeStart || day.isRangeEnd
                  const isFirstCol = day.weekday === 0
                  const isLastCol = day.weekday === 6

                  // Band reaches half a gap into the neighbour, except at range ends (center) and row edges (flush)
                  const left = day.isRangeStart
                    ? "before:left-1/2"
                    : isFirstCol
                      ? "before:left-0 before:rounded-l-[6px]"
                      : "before:-left-[calc(var(--cal-gap)/2)]"
                  const right = day.isRangeEnd
                    ? "before:right-1/2"
                    : isLastCol
                      ? "before:right-0 before:rounded-r-[6px]"
                      : "before:-right-[calc(var(--cal-gap)/2)]"

                  return (
                    <div
                      key={day.fullDate.toISOString()}
                      className={`relative h-[36px] ${
                        hasBand
                          ? `before:content-[''] before:absolute before:inset-y-0 before:bg-[#F4DFEC] ${left} ${right}`
                          : ""
                      }`}
                    >
                      <div
                        onClick={() => handleSelect(day.fullDate)}
                        onMouseEnter={() => setHoveredDate(day.fullDate)}
                        className={`relative flex flex-row size-[36px] mx-auto items-center justify-center ${day.isSelected ? "bg-virgo text-virgo-gray-100" : ""} rounded-[6px]  ${day.isCurrentMonth && !day.isSelected ? "hover:bg-virgo-gray-200 cursor-pointer" : day.isSelected ? "cursor-pointer" : "cursor-default"} `}
                      >
                        <span
                          className={`select-none font-ibm-plex-sans font-regular text-[14px] ${day.isToday ? "underline" : ""} ${day.isSelected ? "text-virgo-gray-100" : day.isCurrentMonth ? (day.isToday ? "text-virgo" : "text-virgo-gray") : "text-virgo-gray/[40%]"}`}
                        >
                          {day.day}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* SUGGERITI */}
      {suggestedDates && (
        <div className="flex flex-col w-full h-fit gap-[8px]">
          {suggestions.map((row, index) => (
            <div key={index} className="flex flex-row flex-wrap w-full h-fit gap-[8px]">
              {row.map((date, index) => (
                <button
                  key={index}
                  className="flex flex-row flex-1 min-w-[30%] h-fit items-center justify-center px-[20px] py-[12px] rounded-[12px] bg-virgo-gray-200 inset-ring-1 inset-ring-virgo-gray/[10%] font-ibm-plex-sans font-semibold text-[15px] text-virgo-gray cursor-pointer"
                  onClick={() => {
                    handleSelect(date.date)
                    setViewDate(date.date)
                  }}
                >
                  {date.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

type CalendarMonth = {
  monthLabel: string
  fullYear: number
  weeks: CalendarDay[][]
}

type CalendarDay = {
  day: number
  weekday: number
  isToday: boolean
  isSelected: boolean
  isHighlighted: boolean
  isCurrentMonth: boolean
  fullDate: Date
  isRangeStart: boolean
  isRangeEnd: boolean
}

// Midnight timestamp, so dates are compared by day and not by time
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/**
 * Returns the month label, the full year and the array of weeks Mon -> Sun
 * @param month number
 * @param year number
 * @param today Date - default `new Date()`
 * @param locale string - default `it-IT`
 * @returns `{monthLabel: string, fullYear: string, weeks: Array<Array<{day: number, weekDay: number, isToday: boolean, isCurrentMonth: boolean}>>}`
 */
function getMonthArray({
  month,
  year,
  today = new Date(),
  locale = "it-IT",
  selected,
  isDeadline = false,
  hovered,
}: {
  month: number
  year: number
  today?: Date
  locale?: string
  selected?: Date | [Date, Date]
  isDeadline?: boolean
  hovered?: Date
}): CalendarMonth {
  // In React January is `0`, not `1` so this nonesense math deals with that
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Total cells, rounded to the next multiple of 7
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7

  // Selected can be none, one or two dates
  const selectedTimes = (
    selected === undefined ? [] : Array.isArray(selected) ? selected : [selected]
  ).map(startOfDay)

  // Hovered day is previewed as the second date, only while the first one is waiting for it
  const previewTime =
    hovered !== undefined && selectedTimes.length === 1 ? startOfDay(hovered) : undefined

  // Real range, or the preview range between the selected date and the hovered one
  const rangeTimes =
    selectedTimes.length === 2
      ? selectedTimes
      : previewTime !== undefined
        ? [selectedTimes[0], previewTime]
        : undefined

  // Used to display the background on ranges
  const rangeStart = rangeTimes ? Math.min(...rangeTimes) : undefined
  const rangeEnd = rangeTimes ? Math.max(...rangeTimes) : undefined

  // Highlighted range: between the two selected dates, or between today and the selected one if deadline
  let range: [number, number] | undefined
  if (rangeTimes) {
    range = [rangeTimes[0], rangeTimes[1]]
  } else if (isDeadline && selectedTimes.length === 1) {
    range = [startOfDay(today), selectedTimes[0]]
  }

  const cells: CalendarDay[] = Array.from({ length: totalCells }, (_, i) => {
    const date = new Date(year, month, 1 - offset + i)
    const time = date.getTime()
    return {
      day: date.getDate(),
      weekday: i % 7,
      isToday:
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate(),
      isSelected: selectedTimes.includes(time) || time === previewTime,
      // Bounds excluded
      isHighlighted: range !== undefined && time > Math.min(...range) && time < Math.max(...range),
      isCurrentMonth: date.getMonth() === month,
      fullDate: date,
      isRangeStart: rangeStart !== undefined && rangeStart !== rangeEnd && time === rangeStart,
      isRangeEnd: rangeStart !== undefined && rangeStart !== rangeEnd && time === rangeEnd,
    }
  })

  const weeks: CalendarDay[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }

  const firstOfMonth = new Date(year, month, 1)

  return {
    monthLabel: firstOfMonth.toLocaleDateString(locale, { month: "long" }),
    fullYear: firstOfMonth.getFullYear(),
    weeks,
  }
}

/**
 * Returns the balanced matrix of suggestions ready to be used
 * @param suggestions Array<{ label?: string; date: Date }>
 * @param ignoreWarnings boolean
 * @returns Array<Array<{ label?: string; date: Date }>>
 */
function getSuggestionsArray({
  suggestions,
  ignoreWarnings,
}: {
  suggestions?: Array<{ label?: string; date: Date }>
  ignoreWarnings: boolean
}): Array<Array<{ label?: string; date: Date }>> {
  if (suggestions == undefined) {
    return []
  }
  // Warn if the suggestion array is higher than 7: design rule
  if (suggestions.length > 7) {
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "The component is meant to be passed a maximum of 7 suggestions",
      ignoreWarnings,
    })
  }

  // Warn if the suggestion array is even: by design rule it is meant to be an odd number
  if (suggestions.length % 2 == 0) {
    warn({
      id: "cmvapec5d00022v6q5ja8ue2c",
      detail: "The component is meant to only be passed an odd number of suggestions",
      ignoreWarnings,
    })
  }

  const rows: Array<Array<{ label?: string; date: Date }>> = []

  const lineCount = (suggestions.length / 3).roundUp()
  const initialValues = (suggestions.length / lineCount).truncate()
  const rest = suggestions.length % lineCount

  let index = 0
  for (let i = 0; i < lineCount; i++) {
    // The last `rest` rows get one extra item
    const size = initialValues + (i >= lineCount - rest ? 1 : 0)
    rows.push(suggestions.slice(index, index + size))
    index += size
  }

  return rows
}
