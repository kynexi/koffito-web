import { LockKeyhole } from "lucide-react";
import { Link } from "react-router";

import { Redirect, router } from "@/lib/router";

import { CardSlider } from "@/components/brand/card-slider";
import { CoffeeTalkIllustration } from "@/components/brand/coffee-talk-illustration";
import { Shape, type ShapeName } from "@/components/brand/shapes";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { CafeVisitedCard } from "@/components/home/cafe-visited-card";
import { NextCoffeeCard } from "@/components/home/next-coffee-card";
import { Screen, Section } from "@/components/layout";
import { EmojiAvatar } from "@/components/profile/emoji-avatar";
import { Button, Header, IconButton } from "@/components/ui";
import { useEvents } from "@/context/events";
import { useSession } from "@/context/session";
import { isUpcoming } from "@/data/events";
import { cn } from "@/lib/cn";
import { formatRelativeDay, formatTime } from "@/lib/date";
import type { CoffeeEvent } from "@/types/koffito";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

/** Each card in the rail gets its own color and shape, so a row of talks never looks copy-pasted. */
const looks: { card: string; shape: ShapeName; fill: string }[] = [
  { card: "bg-accent-soft text-foreground", shape: "scallop", fill: "rgb(var(--color-accent) / 0.35)" },
  { card: "bg-secondary text-on-secondary", shape: "blob", fill: "rgb(var(--color-primary) / 0.3)" },
  { card: "bg-surface text-foreground border border-border", shape: "clover", fill: "rgb(var(--color-accent-soft))" },
  { card: "bg-primary text-on-primary", shape: "arch", fill: "rgb(var(--color-on-primary) / 0.18)" },
];

export default function HomePage() {
  const { profile } = useSession();
  const { events, visitedCafes } = useEvents();

  // Fresh accounts finish the survey before seeing Home.
  if (!profile.onboarded) {
    return <Redirect href="/survey" />;
  }

  const upcoming = events
    .filter((event) => event.joined && isUpcoming(event))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const nextEvent = upcoming[0];
  const openTalks = events
    .filter((event) => !event.joined && isUpcoming(event))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 8);

  return (
    <Screen
      tabBarInset
      width="wide"
      header={
        <Header
          size="large"
          title={`Welcome back, ${profile.firstName}`}
          right={
            // On desktop the sidebar has settings and the profile menu.
            <div className="flex-row items-center gap-2 md:hidden">
              <ThemeToggle />
              <IconButton icon="settings-outline" aria-label="Settings" onClick={() => router.push("/settings")} />
              <EmojiAvatar emoji={profile.avatar} size="sm" />
            </div>
          }
        />
      }>
      <div className={cn("gap-10", visitedCafes.length > 0 && "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10")}>
        <div className="min-w-0 gap-10">
          <FindHero />

          {nextEvent && (
            <NextCoffeeCard
              event={nextEvent}
              onClick={() => router.push({ pathname: "/event-details", params: { id: nextEvent.id } })}
            />
          )}

          {openTalks.length > 0 && (
            <Section
              title="Coffee talks you can join"
              description="Cafés are revealed a day before you meet."
              actionLabel="See all"
              onAction={() => router.push("/find-coffee-talk")}>
              <CardSlider label="Coffee talks you can join" slideWidth="min(250px, 70%)">
                {openTalks.map((event, index) => (
                  <TalkCard key={event.id} event={event} index={index} />
                ))}
              </CardSlider>
            </Section>
          )}
        </div>

        {visitedCafes.length > 0 && (
          <Section title="Cafés you've visited" actionLabel="Find more" onAction={() => router.push("/find-coffee-talk")}>
            <div className="-mx-5 flex-row gap-3 overflow-x-auto px-5 py-2 no-scrollbar md:mx-0 md:px-0 lg:flex-col lg:overflow-visible">
              {visitedCafes.map((cafe) => (
                <CafeVisitedCard
                  key={cafe.id}
                  cafe={cafe}
                  onClick={() => router.push({ pathname: "/event-details", params: { cafeId: cafe.id } })}
                />
              ))}
            </div>
          </Section>
        )}
      </div>
    </Screen>
  );
}

/** Espresso banner with the main action on the left and the talking cups on the right. */
function FindHero() {
  return (
    <div className="relative flex-col overflow-hidden rounded-[36px] bg-panel p-7 text-on-panel md:flex-row md:items-center md:justify-between md:p-10">
      <Shape shape="arch" fill="rgb(var(--color-on-panel) / 0.07)" className="absolute -bottom-16 left-[40%] size-56" />
      <Shape shape="scallop" fill="rgb(var(--color-primary) / 0.35)" className="koffito-spin-slow absolute -left-16 -top-16 size-44" />

      <div className="relative max-w-md gap-6">
        <h2 className="font-display text-[34px] leading-[1.05] md:text-[44px]">Who will you meet over coffee this week?</h2>
        <Button title="Find a coffee talk" size="lg" rightIcon="arrow-forward" onClick={() => router.push("/find-coffee-talk")} />
      </div>

      <div className="relative mt-4 self-end rounded-[28px] bg-background/95 p-3 md:mt-0">
        <CoffeeTalkIllustration className="w-[220px] md:w-[280px]" />
      </div>
    </div>
  );
}

function TalkCard({ event, index }: { event: CoffeeEvent; index: number }) {
  const look = looks[index % looks.length];
  const revealed = event.locationHidden === false;

  return (
    <Link
      to="/find-coffee-talk"
      draggable={false}
      className={cn(
        "group relative flex h-[220px] flex-col justify-between overflow-hidden rounded-[28px] p-5 transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        look.card,
      )}>
      <Shape shape={look.shape} fill={look.fill} className="absolute -right-10 -top-10 size-36 transition-transform duration-500 group-hover:rotate-12" />
      <span className="relative font-display text-[26px] leading-none">{capitalize(formatRelativeDay(event.date))}</span>
      <div className="relative flex flex-col gap-1">
        <span className="font-display text-[52px] leading-none">{formatTime(event.date)}</span>
        <span className="flex flex-row items-center gap-1.5 font-body-medium text-[15px] opacity-80">
          {revealed ? event.cafe.name : weekday.format(event.date)}
          {!revealed && <LockKeyhole aria-label="Café not revealed yet" size={14} />}
        </span>
      </div>
    </Link>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
