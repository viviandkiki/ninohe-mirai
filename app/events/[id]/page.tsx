import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { EVENT_CATEGORY_STYLES, eventGoogleMapsUrl, events } from "@/lib/events";

type EventPageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return events.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = events.find((item) => item.id === id);
  if (!event) notFound();

  return {
    title: event.title,
    description: event.summary,
    alternates: { canonical: `/events/${event.id}` },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const event = events.find((item) => item.id === id);
  if (!event) notFound();

  const detailRows = [
    ["参加費", event.fee],
    ["申し込み", event.reservation],
    ["主催", event.organizer],
    ["問い合わせ", event.contact],
  ];
  const categoryStyle = EVENT_CATEGORY_STYLES[event.category];

  return (
    <main className="bg-[#f6f4fa] px-4 py-6 sm:px-6 sm:py-10">
      <article className="mx-auto max-w-5xl">
        <nav aria-label="パンくず" className="mb-4 flex flex-wrap items-center gap-2 text-sm font-bold text-[#49388d]">
          <Link href="/" className="hover:underline">ニノヘミライ</Link>
          <span aria-hidden="true">/</span>
          <Link href="/events" className="hover:underline">イベント</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#544b67]" aria-current="page">{event.title}</span>
        </nav>

        <div className="rounded-[1.6rem] border border-[#e4deee] bg-white p-5 sm:p-8">
          <Link
            href={`/events?category=${event.category}#event-search`}
            style={categoryStyle}
            className="inline-flex min-h-9 items-center rounded-md px-3 text-sm font-bold hover:underline"
          >
            {event.category}
          </Link>
          <h1 className="mt-3 text-[clamp(1.7rem,4vw,2.8rem)]! font-extrabold leading-tight text-[#25213b]!">{event.title}</h1>
          <div className={`mt-6 grid gap-6 ${event.imageUrl ? "lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]" : ""}`}>
            <div className="min-w-0">
              <div className="grid gap-4 rounded-xl bg-[#f6f4fa] p-4 text-[#25213b] sm:p-5">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-[#49388d]" aria-hidden="true" />
                  <p className="font-bold">{event.scheduleLabel}</p>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-[#49388d]" aria-hidden="true" />
                  <div>
                    <p className="font-bold">{event.venue}</p>
                    <p className="mt-1 text-sm text-[#544b67]">{event.address}</p>
                  </div>
                </div>
              </div>
              <p className="mt-5 max-w-3xl whitespace-pre-line leading-relaxed text-[#3f374f]">{event.summary}</p>
              <dl className="mt-5 grid gap-x-5 gap-y-4 border-y border-[#e4deee] py-5 sm:grid-cols-2">
                {detailRows.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm font-bold text-[#544b67]">{label}</dt>
                    <dd className="mt-1 break-words text-[#25213b]">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={eventGoogleMapsUrl(event)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#4b3a91] px-4 py-2 text-sm font-bold text-white hover:bg-[#382972]">
                  <MapPin className="size-4" aria-hidden="true" /> Googleマップで見る
                </a>
                <a href={event.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#cfc4e8] px-4 py-2 text-sm font-bold text-[#49388d] hover:bg-[#f6f4fa]">
                  告知元で確認 <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-3 text-sm text-[#544b67]">
                {event.sourceName} / 確認日 <time dateTime={event.verifiedAt}>{event.verifiedAt.replaceAll("-", "/")}</time>
              </p>
            </div>
            {event.imageUrl && (
              <figure className="self-start rounded-xl border border-[#e4deee] bg-[#f6f4fa] p-2">
                <div className="relative aspect-[4/5]">
                  <Image src={event.imageUrl} alt={event.imageAlt ?? `${event.title}の案内`} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-contain" />
                </div>
                {event.imageCredit && <figcaption className="px-2 pb-1 pt-2 text-xs text-[#544b67]">{event.imageCredit}</figcaption>}
              </figure>
            )}
          </div>
        </div>

        <Link href="/events#event-search" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#49388d] hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" /> イベント一覧に戻る
        </Link>
      </article>
    </main>
  );
}
