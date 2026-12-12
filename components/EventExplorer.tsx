"use client";

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  Ticket,
} from "lucide-react";
import GoogleEventMap from "@/components/GoogleEventMap";
import Link from "next/link";
import { endOfDay, getRange, getTokyoDateParts, overlaps, startOfTokyoDay, TOKYO_TIME_ZONE, type PeriodFilter } from "@/lib/event-dates";
import {
  EVENT_AREAS,
  EVENT_CATEGORIES,
  EVENT_CATEGORY_STYLES,
  eventGoogleMapsUrl,
  type NinoheEvent,
} from "@/lib/events";

type ViewMode = "map" | "calendar" | "list";
type FeaturedPeriod = "today" | "tomorrow" | "week";

export interface EventExplorerProps {
  events: NinoheEvent[];
  googleMapsApiKey?: string;
  nowIso: string;
  initialFilters: {
    view: ViewMode;
    query: string;
    category: string;
    area: string;
    period: PeriodFilter;
  };
}

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "all", label: "今後すべて" },
  { value: "today", label: "今日" },
  { value: "tomorrow", label: "明日" },
  { value: "week", label: "今週" },
  { value: "weekend", label: "今週末" },
  { value: "month", label: "今月" },
  { value: "nextMonth", label: "来月" },
  { value: "30days", label: "30日以内" },
];

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
const MONTH_FORMATTER = new Intl.DateTimeFormat("ja-JP", { month: "short", timeZone: TOKYO_TIME_ZONE });
const DAY_FORMATTER = new Intl.DateTimeFormat("ja-JP", { day: "numeric", timeZone: TOKYO_TIME_ZONE });
const FEATURED_DATE_FORMATTER = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  timeZone: TOKYO_TIME_ZONE,
});
const FEATURED_PERIODS = [
  { value: "today", label: "今日" },
  { value: "tomorrow", label: "明日" },
  { value: "week", label: "今週" },
] as const;

function formatVerified(date: string) {
  const [year, month, day] = date.split("-");
  return `${year}年${Number(month)}月${Number(day)}日確認`;
}

function FeaturedEventCard({ event, onSelect }: { event: NinoheEvent; onSelect: () => void }) {
  const style = EVENT_CATEGORY_STYLES[event.category];

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#e4deee] bg-white p-4 sm:p-5">
      <span className="inline-flex self-start rounded-md px-2.5 py-1 text-xs font-bold" style={{ backgroundColor: style.background, color: style.color }}>
        {event.category}
      </span>
      <h3 className="mt-2 text-lg! font-extrabold leading-snug text-[#25213b]!">
        <Link href={`/events/${event.id}`} className="hover:underline">{event.title}</Link>
      </h3>
      <div className="mt-3 flex flex-col gap-1.5 leading-snug text-[#544b67]">
        <span className="flex items-start gap-2 text-sm">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-[#49388d]" aria-hidden="true" />
          {event.scheduleLabel}
        </span>
        <span className="flex items-start gap-2 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-[#49388d]" aria-hidden="true" />
          {event.venue}
        </span>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-3">
        <button type="button" onClick={onSelect} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-bold text-[#49388d] hover:underline">
          地図で見る <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <Link href={`/events/${event.id}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#49388d] hover:underline">
          詳細を見る
        </Link>
      </div>
    </article>
  );
}

function EventCard({ event, selected, onSelect }: { event: NinoheEvent; selected: boolean; onSelect: () => void }) {
  const style = EVENT_CATEGORY_STYLES[event.category];
  const startDate = new Date(event.start);

  return (
    <article className={`overflow-hidden rounded-2xl border bg-white ${selected ? "border-[#8b77bf]" : "border-[#e4deee]"}`}>
      {event.imageUrl && (
        <div className="relative aspect-[16/8] border-b border-[#eee9f5]">
          <Image src={event.imageUrl} alt={event.imageAlt ?? `${event.title}の案内`} fill sizes="(min-width: 1024px) 480px, 100vw" className="bg-[#f6f4fa] object-contain" />
          {event.imageCredit && <span className="absolute bottom-2 right-2 rounded bg-[#25213b] px-2 py-1 text-xs text-white">{event.imageCredit}</span>}
        </div>
      )}

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid w-14 shrink-0 place-items-center rounded-xl py-2 text-xs font-bold leading-tight" style={{ backgroundColor: style.background, color: style.color }}>
            {MONTH_FORMATTER.format(startDate)}
            <span className="text-lg">{DAY_FORMATTER.format(startDate)}</span>
          </span>
          <div className="min-w-0">
            <span className="text-xs font-bold text-[#544b67]">{event.category} / {event.area}</span>
            <h3 className="mt-1 text-lg! font-extrabold leading-snug text-[#25213b]!">
              <Link href={`/events/${event.id}`} className="hover:underline">{event.title}</Link>
            </h3>
          </div>
        </div>

        <div className="mt-3 grid gap-1.5 text-sm leading-snug text-[#544b67]">
          <span className="flex gap-2"><Clock3 className="mt-0.5 size-4 shrink-0 text-[#49388d]" aria-hidden="true" />{event.scheduleLabel}</span>
          <span className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-[#49388d]" aria-hidden="true" />{event.venue}</span>
        </div>
        <p className="mt-3 leading-relaxed text-[#544b67]">{event.summary}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#544b67]">
          <span className="inline-flex items-center gap-1.5"><Ticket className="size-4" aria-hidden="true" />{event.fee}</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-4" aria-hidden="true" />{event.reservation}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 border-t border-[#eee9f5] px-4 py-1 sm:px-5">
        <Link href={`/events/${event.id}`} className="inline-flex min-h-11 items-center font-bold text-[#49388d] hover:underline">詳細を見る</Link>
        <button type="button" onClick={onSelect} className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[#49388d] hover:underline">地図で見る</button>
        <a href={eventGoogleMapsUrl(event)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[#544b67] hover:underline">
          Googleマップ <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function CalendarView({ events, range, onSelect }: { events: NinoheEvent[]; range: ReturnType<typeof getRange>; onSelect: (id: string) => void }) {
  const initialDate = getTokyoDateParts(range.start);
  const [month, setMonth] = useState(() => new Date(Date.UTC(initialDate.year, initialDate.month - 1, 1)));
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const leadingDays = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const dayCount = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = Array.from({ length: leadingDays + dayCount }, (_, index) => (index < leadingDays ? null : index - leadingDays + 1));

  const changeMonth = (offset: number) => {
    setMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + offset, 1)));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden" aria-label="月間イベントカレンダー">
      <div className="flex items-center justify-between gap-4 px-4 py-4 border-b border-slate-200 bg-slate-50">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          className="touch-target rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="前の月"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <h2 className="text-xl! font-black text-slate-900">{year}年{monthIndex + 1}月</h2>
        <button
          type="button"
          onClick={() => changeMonth(1)}
          className="touch-target rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="次の月"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-200 bg-white">
        {WEEKDAYS.map((day, index) => (
          <div
            key={day}
            className={`py-2 text-center text-sm font-bold ${index === 0 ? "text-[#991b1b]" : index === 6 ? "text-[#1e3a8a]" : "text-slate-600"}`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 bg-slate-200 gap-px">
        {cells.map((day, index) => {
          if (!day) return <div key={`blank-${index}`} className="min-h-24 bg-slate-50" aria-hidden="true" />;
          const dateStart = startOfTokyoDay(new Date(Date.UTC(year, monthIndex, day)));
          const dateEnd = endOfDay(dateStart);
          const dayEvents = dateStart < range.start || dateStart > range.end
            ? []
            : events.filter((event) => overlaps(event, dateStart, dateEnd));
          return (
            <div key={day} className="min-h-24 bg-white p-1.5 sm:p-2">
              <span className="block text-sm font-bold text-slate-700 mb-1">{day}</span>
              <div className="space-y-1">
                {dayEvents.map((event) => {
                  const style = EVENT_CATEGORY_STYLES[event.category];
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSelect(event.id)}
                      className="w-full min-h-8 rounded-md px-1.5 py-1 text-left text-xs font-bold leading-tight cursor-pointer hover:brightness-95 focus-visible:outline-offset-1"
                      style={{ backgroundColor: style.background, color: style.color }}
                      title={event.title}
                    >
                      <span className="hidden sm:block line-clamp-2">{event.title}</span>
                      <span className="sm:hidden block text-center" aria-hidden="true">●</span>
                      <span className="sr-only sm:hidden">{event.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function EventExplorer({ events, googleMapsApiKey, nowIso, initialFilters }: EventExplorerProps) {
  const [view, setView] = useState<ViewMode>(initialFilters.view);
  const [query, setQuery] = useState(initialFilters.query);
  const [category, setCategory] = useState(initialFilters.category);
  const [area, setArea] = useState(initialFilters.area);
  const [period, setPeriod] = useState<PeriodFilter>(initialFilters.period);
  const [featuredPeriod, setFeaturedPeriod] = useState<FeaturedPeriod>("week");
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const range = useMemo(() => getRange(period, now), [now, period]);

  const featuredGroups = useMemo(() => FEATURED_PERIODS.map((option) => {
    const { start, end } = getRange(option.value, now);
    const matches = events.filter((event) => overlaps(event, start, end));
    const dateLabel = startOfTokyoDay(end).getTime() === start.getTime()
      ? FEATURED_DATE_FORMATTER.format(start)
      : `${FEATURED_DATE_FORMATTER.format(start)}〜${FEATURED_DATE_FORMATTER.format(end)}`;
    return { ...option, events: matches, dateLabel };
  }), [events, now]);
  const featured = featuredGroups.find((group) => group.value === featuredPeriod) ?? featuredGroups[2];
  const resetFilters = useCallback(() => {
    setQuery("");
    setCategory("all");
    setArea("all");
    setPeriod("all");
  }, []);
  const handleFeaturedSelect = useCallback((id: string) => {
    resetFilters();
    setPeriod(featuredPeriod);
    setSelectedId(id);
    setView("map");
    window.requestAnimationFrame(() => {
      document.getElementById("event-map")?.focus();
    });
  }, [featuredPeriod, resetFilters]);

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("ja");

    return events.filter((event) => {
      if (category !== "all" && event.category !== category) return false;
      if (area !== "all" && event.area !== area) return false;
      if (!overlaps(event, range.start, range.end)) return false;
      if (!normalizedQuery) return true;
      return [event.title, event.summary, event.venue, event.address, event.organizer]
        .join(" ")
        .toLocaleLowerCase("ja")
        .includes(normalizedQuery);
    });
  }, [area, category, events, range, query]);

  const effectiveSelectedId = filteredEvents.some((event) => event.id === selectedId)
    ? selectedId
    : (filteredEvents[0]?.id ?? null);

  const handleSelect = useCallback((id: string) => setSelectedId(id), []);
  const handleListMapSelect = useCallback((id: string) => {
    setSelectedId(id);
    setView("map");
    window.requestAnimationFrame(() => {
      document.getElementById("event-map")?.focus();
    });
  }, []);
  const handleCalendarSelect = useCallback((id: string) => {
    setSelectedId(id);
    setView("map");
  }, []);

  const hasFilters = Boolean(query || category !== "all" || area !== "all" || period !== "all");
  const latestVerification = events.map((event) => event.verifiedAt).sort().at(-1);

  return (
    <div>
      <section id="upcoming-events" className="mb-10 scroll-mt-24 sm:mb-14" aria-labelledby="featured-events-heading">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4deee] pb-4">
          <h2 id="featured-events-heading" className="text-xl! font-extrabold text-[#25213b]! sm:text-[1.7rem]!">直近のイベント</h2>
          <div role="group" aria-label="直近のイベントの期間" className="flex w-full gap-1 rounded-xl bg-[#eee9f9] p-1 sm:w-auto">
            {featuredGroups.map((group) => (
              <button
                key={group.value}
                type="button"
                aria-pressed={featuredPeriod === group.value}
                onClick={() => setFeaturedPeriod(group.value)}
                className={`inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 font-bold sm:px-3 ${featuredPeriod === group.value ? "bg-[#4b3a91] text-white" : "text-[#544b67] hover:bg-white/85"}`}
              >
                {group.label}
                <span className={`rounded-full px-1.5 text-xs tabular-nums ${featuredPeriod === group.value ? "bg-white/20" : "bg-white"}`}>{group.events.length}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="mb-3 mt-3 font-medium text-[#544b67]" aria-live="polite">{featured.dateLabel} · {featured.events.length}件</p>
        {featured.events.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {featured.events.map((event) => (
              <FeaturedEventCard key={event.id} event={event} onSelect={() => handleFeaturedSelect(event.id)} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#e4deee] bg-white px-4 py-5 text-[#544b67]">
            掲載中のイベントはありません。
            <a href="#event-search" className="ml-2 inline-flex min-h-11 items-center font-bold text-[#49388d] underline underline-offset-4">ほかの日程を探す</a>
          </div>
        )}
      </section>

      <h2 id="event-search" className="mb-4 scroll-mt-24 text-xl! font-extrabold text-[#25213b]! sm:text-[1.7rem]!">イベントを探す</h2>
      <div className="mb-5 rounded-2xl border border-[#e4deee] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.8fr_0.8fr] gap-3">
          <label className="block">
            <span className="block text-sm font-bold text-slate-700 mb-1.5">キーワード</span>
            <span className="relative block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="イベント名・会場で検索"
                className="w-full min-h-12 rounded-xl border border-slate-300 bg-white pl-11 pr-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#4b3a91]"
              />
            </span>
          </label>

          <div>
            <label htmlFor="event-category" className="block text-sm font-bold text-slate-700 mb-1.5">カテゴリ</label>
            <select
              id="event-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 cursor-pointer focus:border-[#4b3a91]"
            >
              <option value="all">すべて</option>
              {EVENT_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="event-area" className="block text-sm font-bold text-slate-700 mb-1.5">地区</label>
            <select
              id="event-area"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              className="w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 cursor-pointer focus:border-[#4b3a91]"
            >
              <option value="all">市内すべて</option>
              {EVENT_AREAS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
          <fieldset>
            <legend className="text-sm font-bold text-slate-700 mb-1.5">日付</legend>
            <div className="flex flex-wrap gap-2">
              {PERIOD_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriod(option.value)}
                  aria-pressed={period === option.value}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-bold cursor-pointer transition-colors ${
                    period === option.value
                      ? "border-[#4b3a91] bg-[#4b3a91] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center justify-between sm:justify-start gap-3">
            <p className="text-sm text-slate-600" aria-live="polite"><strong className="text-slate-900">{filteredEvents.length}</strong>件</p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-11 px-3 text-sm font-bold text-[#4b3a91] underline underline-offset-4 cursor-pointer"
              >
                絞り込みを解除
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex rounded-xl border border-slate-300 bg-white p-1" aria-label="表示方法">
          {([
            { value: "map" as const, label: "地図", icon: MapIcon },
            { value: "calendar" as const, label: "カレンダー", icon: CalendarDays },
            { value: "list" as const, label: "一覧", icon: List },
          ]).map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setView(option.value)}
                aria-pressed={view === option.value}
                className={`min-h-11 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold cursor-pointer transition-colors ${
                  view === option.value ? "bg-[#0f172a] text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          {latestVerification ? formatVerified(latestVerification) : "掲載情報未確認"}
        </p>
      </div>

      {view === "calendar" && <CalendarView key={period} events={filteredEvents} range={range} onSelect={handleCalendarSelect} />}

      {view === "map" && (
        <div id="event-map" tabIndex={-1} role="region" aria-label="地図とイベント一覧" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] rounded-2xl border border-[#e4deee] bg-white overflow-hidden">
          <div className="min-h-[420px] lg:min-h-[680px] lg:sticky lg:top-20">
            <GoogleEventMap
              events={filteredEvents}
              selectedId={effectiveSelectedId}
              onSelect={handleSelect}
              apiKey={googleMapsApiKey}
            />
          </div>
          <div className="border-t lg:border-t-0 lg:border-l border-slate-200 bg-slate-50 p-3 sm:p-4 lg:max-h-[680px] lg:overflow-y-auto">
            <div className="space-y-3">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  selected={event.id === effectiveSelectedId}
                  onSelect={() => setSelectedId(event.id)}
                />
              ))}
            </div>
            {filteredEvents.length === 0 && (
              <div className="py-16 text-center">
                <CalendarDays className="w-9 h-9 mx-auto text-slate-400 mb-3" aria-hidden="true" />
                <p className="font-bold text-slate-700">条件に合うイベントがありません</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 min-h-11 px-4 text-sm font-bold text-[#4b3a91] underline underline-offset-4 cursor-pointer"
                >
                  絞り込みを解除
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {view === "list" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} selected={false} onSelect={() => handleListMapSelect(event.id)} />
          ))}
          {filteredEvents.length === 0 && (
            <p className="rounded-xl border border-[#e4deee] bg-white px-4 py-5 text-[#544b67]">条件に合う掲載イベントはありません。</p>
          )}
        </div>
      )}
    </div>
  );
}
