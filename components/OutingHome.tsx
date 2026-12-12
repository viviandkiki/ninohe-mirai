import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight, MapPin, Palette, Search, Store, Users } from "lucide-react";
import { getRange, overlaps, TOKYO_TIME_ZONE, type PeriodFilter } from "@/lib/event-dates";
import { EVENT_AREAS, events } from "@/lib/events";

const dateLinks: { value: PeriodFilter; label: string }[] = [
  { value: "today", label: "今日" },
  { value: "tomorrow", label: "明日" },
  { value: "week", label: "今週" },
  { value: "weekend", label: "今週末" },
  { value: "month", label: "今月" },
  { value: "nextMonth", label: "来月" },
];

const outings = [
  {
    name: "二戸駅・なにゃーと周辺",
    description: "駅前の催しや、なにゃーとの市を探す",
    href: "/events?area=石切所#event-search",
    photo: "/images/ninohe-station-west.jpg",
    photoTitle: "二戸駅西口",
    author: "Mister0124",
    attribution: "https://commons.wikimedia.org/wiki/File:Ninohe_Station_West_Exit,_Iwate_Pref.jpg",
    license: "4.0",
  },
  {
    name: "九戸城跡を歩く",
    description: "城跡の見どころと散策案内",
    href: "https://www.city.ninohe.lg.jp/info/335",
    photo: "/images/kunohe-castle.jpg",
    photoTitle: "九戸城の堀",
    author: "Satoshin",
    attribution: "https://commons.wikimedia.org/wiki/File:Kunohejou001.jpg",
    license: "3.0",
  },
];

const themes = [
  { label: "朝市・市日", category: "朝市・市日", icon: Store },
  { label: "親子でおでかけ", category: "子ども・家族", icon: Users },
  { label: "文化・芸術", category: "文化・芸術", icon: Palette },
];

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric", day: "numeric", weekday: "short", timeZone: TOKYO_TIME_ZONE,
});

export default function OutingHome() {
  const now = new Date();
  const range = getRange("week", now);
  const week = events.filter((event) => overlaps(event, range.start, range.end));
  const upcoming = getRange("all", now);
  const picks = (week.length ? week : events.filter((event) => overlaps(event, upcoming.start, upcoming.end))).slice(0, 4);
  const dateLabel = dateFormatter.format(now);

  return (
    <div className="border-b border-[#e4e0ee] bg-[#f6f4fa] text-[#25213b]">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(315px,1fr)] lg:gap-5">
          <figure className="relative isolate flex min-h-[270px] flex-col justify-end overflow-hidden rounded-[1.6rem] bg-[#28213e] text-white sm:min-h-[398px]">
            <Image
              src="/images/haikei3.jpg"
              alt="木々に囲まれた二戸市の馬淵川"
              fill
              preload
              sizes="(min-width: 1024px) 760px, 100vw"
              className="-z-20 object-cover object-center"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#211a39] via-[#211a39]/65 to-transparent" />
            <div className="px-5 pb-14 pt-16 sm:px-9 sm:pb-16">
              <time dateTime={now.toISOString()} className="mb-3 inline-flex rounded-md bg-[#ffdf94] px-2.5 py-1 text-sm font-extrabold text-[#302241]">{dateLabel}</time>
              <h1 className="text-[clamp(1.85rem,5vw,3.65rem)]! font-black leading-tight tracking-tight text-white!">二戸のおでかけ情報</h1>
              <p className="mt-3 max-w-md leading-relaxed text-white">朝市、まちのお祭り、親子で楽しめる催し。二戸で次のお出かけ先を探そう。</p>
            </div>
            <figcaption className="absolute bottom-3 right-4 rounded bg-[#211a39]/85 px-2 py-1 text-xs">
              馬淵川 / Sengoku40 / <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">CC BY-SA 3.0</a>
            </figcaption>
          </figure>

          <section aria-labelledby="outing-search" className="rounded-[1.6rem] border border-[#e5dff1] bg-white px-4 py-5 sm:p-6">
            <h2 id="outing-search" className="text-2xl! font-extrabold leading-snug text-[#25213b]!">イベントを探す</h2>
            <form action="/events#event-search" method="get" role="search" className="mt-4 flex gap-2">
              <label className="sr-only" htmlFor="outing-keyword">イベント名・会場</label>
              <input id="outing-keyword" name="q" type="search" placeholder="イベント名・会場" className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#c9c2dd] px-3 focus:border-[#51419b]" />
              <button type="submit" aria-label="検索" className="grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-lg bg-[#4b3a91] text-white hover:bg-[#382972]">
                <Search className="size-5" aria-hidden="true" />
              </button>
            </form>

            <h3 className="mt-5 flex items-center gap-2 text-base! font-bold text-[#25213b]!"><CalendarDays className="size-4 text-[#4b3a91]" aria-hidden="true" /> 日付で探す</h3>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {dateLinks.map(({ value, label }) => (
                <Link key={value} href={`/events?date=${value}#event-search`} className="flex min-h-11 items-center justify-center rounded-lg bg-[#eee9f9] px-1 text-sm font-bold text-[#433482] hover:bg-[#e4dcf4]">
                  {label}
                </Link>
              ))}
            </div>

            <h3 className="mt-5 flex items-center gap-2 text-base! font-bold text-[#25213b]!"><MapPin className="size-4 text-[#4b3a91]" aria-hidden="true" /> 地区で探す</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {EVENT_AREAS.map((area) => (
                <Link key={area} href={`/events?area=${area}#event-search`} className="flex min-h-11 items-center rounded-lg border border-[#e4deee] px-2.5 text-sm font-bold text-[#433482] hover:bg-[#f5f0fc]">{area}</Link>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3">
              <Link href="/events?view=map#event-search" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#49388d] hover:underline">
                地図で見る <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/events" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#49388d] hover:underline">
                すべてのイベント <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <section aria-labelledby="outing-week" className="mt-8 sm:mt-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
            <h2 id="outing-week" className="text-2xl! font-extrabold text-[#25213b]!">{week.length ? "今週のイベント" : "これからのイベント"}</h2>
            <Link href="/events" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#49388d] hover:underline">イベント一覧 <ChevronRight className="size-4" aria-hidden="true" /></Link>
          </div>
          {picks.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {picks.map((event) => (
                <article key={event.id} className="min-w-0 rounded-2xl border border-[#e4deee] bg-white">
                  <Link href={`/events/${event.id}`} className="group flex h-full flex-col items-start rounded-2xl px-4 py-4 hover:bg-[#faf8ff]">
                    <span className="mb-2 inline-flex rounded-md bg-[#eee9f9] px-2 py-1 text-xs font-bold text-[#49388d]">{event.category}</span>
                    <h3 className="text-base! font-extrabold leading-snug text-[#25213b]! group-hover:underline">{event.title}</h3>
                    <span className="mt-2 text-sm leading-snug text-[#4f475f]">{event.scheduleLabel}</span>
                    <span className="mt-auto flex items-start gap-1.5 pt-2 text-sm leading-snug text-[#4f475f]"><MapPin className="mt-0.5 size-4 shrink-0 text-[#59449b]" aria-hidden="true" />{event.venue}</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-[#e4deee] bg-white p-4 text-[#4f475f]">現在掲載中の予定はありません。</p>
          )}
        </section>

        <section id="outings" aria-labelledby="outing-ideas" className="mt-9 scroll-mt-24 sm:mt-12">
          <h2 id="outing-ideas" className="mb-3 text-2xl! font-extrabold text-[#25213b]!">二戸をめぐる</h2>
          <nav aria-label="おでかけのテーマ" className="mb-4 flex flex-wrap gap-2">
            {themes.map(({ label, category, icon: Icon }) => (
              <Link key={category} href={`/events?category=${category}#event-search`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#e4deee] bg-white px-3 text-sm font-bold text-[#49388d] hover:bg-[#eee9f9]">
                <Icon className="size-4" aria-hidden="true" /> {label}
              </Link>
            ))}
          </nav>
          <div className="grid gap-4 sm:grid-cols-2">
            {outings.map((outing) => (
              <article key={outing.name} className="overflow-hidden rounded-2xl border border-[#e4deee] bg-white">
                <div className="relative aspect-[2.3/1] bg-[#e8e2f3]">
                  <Image src={outing.photo} alt={outing.photoTitle} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <Link href={outing.href} className="group flex items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-5">
                  <div>
                    <h3 className="text-lg! font-extrabold leading-snug text-[#25213b]! group-hover:underline">{outing.name}</h3>
                    <span className="text-sm text-[#4f475f]">{outing.description}</span>
                  </div>
                  <ArrowUpRight className="size-5 shrink-0 text-[#49388d]" aria-hidden="true" />
                </Link>
                <span className="block px-4 pb-3 text-xs text-[#514b5e] sm:px-5">
                  写真 <a href={outing.attribution} className="underline">{outing.author}</a> / <a href={`https://creativecommons.org/licenses/by-sa/${outing.license}/`} className="underline">CC BY-SA {outing.license}</a>（トリミング表示）
                </span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
