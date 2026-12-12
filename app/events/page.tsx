import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronDown, CircleDot, MapPin } from "lucide-react";
import EventExplorer, { type EventExplorerProps } from "@/components/EventExplorer";
import { EVENT_AREAS, EVENT_CATEGORIES, events } from "@/lib/events";
import { EVENT_PERIODS } from "@/lib/event-dates";

export const metadata: Metadata = {
  title: "二戸イベントカレンダー",
  description: "二戸市内のイベントを日付・カテゴリ・地区から探し、開催場所をGoogleマップで確認できます。",
  alternates: { canonical: "/events" },
};

export const dynamic = "force-dynamic";

const SOURCE_GROUPS = [
  {
    title: "現在収録している一次情報",
    description: "開催日時・会場・申込の要否を公式ページで確認して掲載しています。",
    links: [
      { label: "二戸市観光ツーリズム協会 催事", href: "https://www.ninohe-kanko.com/event" },
      { label: "二戸市公式 イベントカレンダー", href: "https://www.city.ninohe.lg.jp/Info/326" },
    ],
  },
  {
    title: "主催者・会場の発信",
    description: "定期市や小規模マルシェは、主催者と会場の発信を確認して掲載します。",
    links: [
      { label: "なにゃーとよ市の会", href: "https://mix.jpn.org/yoichi" },
      { label: "なにゃーと公式サイト", href: "https://nanyato-sisetu.com/" },
      { label: "二戸青果市場 日曜朝市", href: "https://www.city.ninohe.lg.jp/info/2451" },
    ],
  },
  {
    title: "地域メディア・SNSの発信",
    description: "WalkerplusやXで催しを発見し、公式・主催者情報と照合してから公開します。",
    links: [
      { label: "Walkerplus 岩手県イベント", href: "https://www.walkerplus.com/event_list/ar0203/" },
      { label: "田中舘愛橘記念科学館 公式X", href: "https://x.com/T_Aikitu_sci" },
      { label: "岩手県県北広域振興局 公式X", href: "https://x.com/iwate_kennpoku" },
      { label: "おでかけ二戸イベント情報", href: "https://mix.jpn.org/" },
      { label: "広報にのへ", href: "https://www.city.ninohe.lg.jp/div/jouhou/koho/index.html" },
    ],
  },
];

type EventSearchParams = Record<string, string | string[] | undefined>;

export default async function EventsPage({ searchParams }: { searchParams: Promise<EventSearchParams> }) {
  const params = await searchParams;
  const initialFilters: EventExplorerProps["initialFilters"] = {
    view: params.view === "map" || params.view === "calendar" ? params.view : "list",
    query: typeof params.q === "string" ? params.q.trim().slice(0, 100) : "",
    category: EVENT_CATEGORIES.find((category) => category === params.category) ?? "all",
    area: EVENT_AREAS.find((area) => area === params.area) ?? "all",
    period: EVENT_PERIODS.find((period) => period === params.date) ?? "all",
  };
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const nowIso = new Date().toISOString();
  const structuredData = events.map((event) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.summary,
    startDate: event.start,
    endDate: event.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue,
      address: event.address,
      geo: {
        "@type": "GeoCoordinates",
        latitude: event.latitude,
        longitude: event.longitude,
      },
    },
    organizer: {
      "@type": "Organization",
      name: event.organizer,
    },
    url: event.sourceUrl,
  }));

  return (
    <main className="bg-[#f6f4fa] pb-14 pt-4 sm:pb-20 sm:pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />

        <header className="mb-7 rounded-[1.6rem] border border-[#e4def0] bg-white px-5 py-5 sm:px-8 sm:py-7">
          <nav aria-label="パンくず" className="mb-3 flex gap-2 text-sm text-[#575068]">
            <Link href="/" className="font-bold text-[#49388d] hover:underline">ニノヘミライ</Link>
            <span aria-hidden="true">/</span><span aria-current="page">イベント</span>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[clamp(1.65rem,4vw,2.8rem)]! font-extrabold leading-tight tracking-tight text-[#25213b]!">二戸イベントカレンダー</h1>
              <p className="mt-2 text-[#544b67]">二戸市内の催しを日付や地区から探せます。</p>
            </div>
            <Link href="/events?view=map#event-search" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#4b3a91] px-4 py-2 text-sm font-bold text-white hover:bg-[#382972]">
              <MapPin className="size-4" aria-hidden="true" /> 地図で探す
            </Link>
          </div>
          <nav aria-label="ジャンルから探す" className="mt-4 flex gap-2 overflow-x-auto border-t border-[#eee9f5] pb-1 pt-4 sm:flex-wrap">
            <Link href="/events?date=weekend#event-search" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-[#ffebbe] px-3 text-sm font-bold text-[#4c3816] hover:bg-[#ffe2a0]">
              <CalendarDays className="size-4" aria-hidden="true" /> 今週末
            </Link>
            {EVENT_CATEGORIES.map((category) => (
              <Link key={category} href={`/events?category=${category}#event-search`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-[#eee9f9] px-3 text-sm font-bold text-[#49388d] hover:bg-[#e3daf3]">
                <CircleDot className="size-3.5" aria-hidden="true" /> {category}
              </Link>
            ))}
          </nav>
        </header>

        <EventExplorer
          key={JSON.stringify(initialFilters)}
          events={events}
          googleMapsApiKey={googleMapsApiKey}
          nowIso={nowIso}
          initialFilters={initialFilters}
        />

        <details className="group mt-10 rounded-2xl border border-[#e4deee] bg-white sm:mt-14">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-bold text-[#25213b] [&::-webkit-details-marker]:hidden sm:px-6">
            イベント情報の出典
            <ChevronDown className="size-5 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="grid gap-6 border-t border-[#e4deee] px-4 py-5 lg:grid-cols-3 sm:px-6">
            {SOURCE_GROUPS.map((group) => (
              <section key={group.title}>
                <h3 className="text-lg! font-extrabold text-[#25213b]!">{group.title}</h3>
                <p className="mt-1 leading-relaxed text-[#544b67]">{group.description}</p>
                <ul className="mt-4 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-bold text-[#49388d] underline underline-offset-4 hover:text-[#382972]">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      </div>
    </main>
  );
}
