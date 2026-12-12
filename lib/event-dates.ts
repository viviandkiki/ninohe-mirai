import type { NinoheEvent } from "@/lib/events";

export const EVENT_PERIODS = ["all", "today", "tomorrow", "week", "weekend", "month", "nextMonth", "30days"] as const;
export type PeriodFilter = (typeof EVENT_PERIODS)[number];

export const TOKYO_TIME_ZONE = "Asia/Tokyo";
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const DATE_KEY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TOKYO_TIME_ZONE,
});
export function getTokyoDateParts(date: Date) {
  const parts = DATE_KEY_FORMATTER.formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

export function startOfTokyoDay(date: Date) {
  const { year, month, day } = getTokyoDateParts(date);
  return new Date(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T00:00:00+09:00`);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_IN_MILLISECONDS);
}

export function endOfDay(date: Date) {
  return new Date(date.getTime() + DAY_IN_MILLISECONDS - 1);
}

function getTokyoWeekday(date: Date) {
  const { year, month, day } = getTokyoDateParts(date);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function getRange(period: PeriodFilter, now: Date) {
  const today = startOfTokyoDay(now);
  if (period === "month" || period === "nextMonth") {
    const { year, month } = getTokyoDateParts(today);
    const monthOffset = period === "nextMonth" ? 1 : 0;
    const lastDay = new Date(Date.UTC(year, month + monthOffset, 0));
    const firstDay = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
    return { start: monthOffset ? startOfTokyoDay(firstDay) : today, end: endOfDay(startOfTokyoDay(lastDay)) };
  }

  if (period === "all") return { start: today, end: new Date("9999-12-31T23:59:59+09:00") };
  if (period === "today") return { start: today, end: endOfDay(today) };
  if (period === "tomorrow") {
    const tomorrow = addDays(today, 1);
    return { start: tomorrow, end: endOfDay(tomorrow) };
  }
  if (period === "30days") return { start: today, end: endOfDay(addDays(today, 29)) };

  const sunday = addDays(today, (7 - getTokyoWeekday(today)) % 7);
  if (period === "week") return { start: today, end: endOfDay(sunday) };
  return { start: new Date(Math.max(today.getTime(), addDays(sunday, -1).getTime())), end: endOfDay(sunday) };
}

export function overlaps(event: NinoheEvent, start: Date, end: Date) {
  const first = Math.max(Date.parse(event.start), start.getTime());
  const last = Math.min(Date.parse(event.end), end.getTime());
  if (first > last) return false;
  if (!event.closedDates?.length) return true;

  const closed = new Set(event.closedDates);
  let day = startOfTokyoDay(new Date(first));
  while (day.getTime() <= last) {
    if (!closed.has(DATE_KEY_FORMATTER.format(day))) return true;
    day = addDays(day, 1);
  }
  return false;
}
