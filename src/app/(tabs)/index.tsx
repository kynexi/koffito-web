import { Link } from "react-router";

import { Redirect, router } from "@/lib/router";

import { CafeVisitedCard } from "@/components/home/cafe-visited-card";
import { NextCoffeeCard } from "@/components/home/next-coffee-card";
import { Screen, Section } from "@/components/layout";
import { EmojiAvatar } from "@/components/profile/emoji-avatar";
import { AvatarGroup, Button, Header, IconButton, Text } from "@/components/ui";
import { useEvents } from "@/context/events";
import { useSession } from "@/context/session";
import { getCafeLabel, isLocationHidden, isUpcoming } from "@/data/events";
import { toAvatarPeople } from "@/data/users";
import { cn } from "@/lib/cn";
import { formatRelativeDay, formatTime } from "@/lib/date";
import type { CoffeeEvent } from "@/types/koffito";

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
    .slice(0, 5);

  return (
    <Screen
      tabBarInset
      width="wide"
      header={
        <Header
          size="large"
          title={`Welcome back, ${profile.firstName}!`}
          subtitle="Who will you meet over coffee this week?"
          right={
            // On desktop the sidebar has settings and the profile menu.
            <div className="flex-row items-center gap-2 md:hidden">
              <IconButton
                icon="settings-outline"
                aria-label="Settings"
                onClick={() => router.push("/settings")}
              />
              <EmojiAvatar emoji={profile.avatar} size="sm" />
            </div>
          }
        />
      }
    >
      <div className={cn("gap-8", visitedCafes.length > 0 && "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-12")}>
        <div className="gap-6 md:gap-10">
          {/* Phones keep the app's own card and button. */}
          <div className="gap-6 md:hidden">
            {nextEvent && (
              <NextCoffeeCard
                event={nextEvent}
                onClick={() => router.push({ pathname: "/event-details", params: { id: nextEvent.id } })}
              />
            )}
            <Button title="Find coffee talk" size="lg" fullWidth leftIcon="cafe" onClick={() => router.push("/find-coffee-talk")} />
          </div>

          <div className="hidden md:flex">
            {nextEvent ? <NextTalkHero event={nextEvent} /> : <NoTalkHero />}
          </div>

          {openTalks.length > 0 && (
            <div className="hidden md:flex">
              <Section
                title={nextEvent ? "Other times you can join" : "Coffee talks you can join"}
                description="The café stays a secret until 24 hours before you meet."
                actionLabel="Browse all times" onAction={() => router.push("/find-coffee-talk")}>
                <ul className="border-t border-border">
                  {openTalks.map((event) => (
                    <li key={event.id} className="border-b border-border">
                      <Link
                        to="/find-coffee-talk"
                        className="grid grid-cols-[minmax(0,9rem)_4.5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <Text variant="label">{weekday(event.date)}</Text>
                        <Text variant="label" className="tabular-nums">{formatTime(event.date)}</Text>
                        <Text tone="muted" numberOfLines={1}>
                          {event.locationHidden === false ? event.cafe.name : ""}
                        </Text>
                        {/* Only worth saying when it is nearly full. */}
                        <Text variant="caption" tone="primary">
                          {event.spotsLeft != null && event.spotsLeft <= 5
                            ? event.spotsLeft === 1 ? "Last spot" : `${event.spotsLeft} spots left`
                            : ""}
                        </Text>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>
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

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const shortWeekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const shortMonth = new Intl.DateTimeFormat("en-GB", { month: "short" });

/** "Tomorrow" / "Today" for the next two days, the weekday name after that. */
function weekday(date: Date) {
  const relative = formatRelativeDay(date);
  if (relative === "today" || relative === "tomorrow") return relative.charAt(0).toUpperCase() + relative.slice(1);
  return weekdayFormatter.format(date);
}

/** Desktop: the next coffee talk as the page's lead, with a calendar-leaf date. */
function NextTalkHero({ event }: { event: CoffeeEvent }) {
  const hidden = isLocationHidden(event);
  const open = () => router.push({ pathname: "/event-details", params: { id: event.id } });

  return (
    <section aria-labelledby="next-talk" className="flex-row items-stretch gap-8 rounded-[32px] bg-secondary p-6 lg:p-8">
      <div aria-hidden className="w-28 items-center justify-center rounded-3xl bg-surface py-4 shadow-soft">
        <Text variant="label" tone="primary">{shortWeekday.format(event.date)}</Text>
        <span className="font-heading text-[56px] leading-[60px] text-foreground tabular-nums">{event.date.getDate()}</span>
        <Text variant="caption" tone="muted">{shortMonth.format(event.date)}</Text>
      </div>

      <div className="flex-1 justify-center gap-4">
        <div className="gap-1">
          <h2 id="next-talk" className="font-heading text-[34px] leading-[40px] tracking-tight text-on-secondary">
            {weekday(event.date)} at {formatTime(event.date)}
          </h2>
          <Text tone="on-secondary">
            {hidden ? "You'll find out which café 24 hours before." : `At ${getCafeLabel(event)}.`}
          </Text>
        </div>
        <div className="flex-row flex-wrap items-center gap-4">
          <Button title="See details" onClick={open} />
          {!hidden && event.participants.length > 0 && (
            <div className="flex-row items-center gap-2">
              <AvatarGroup people={toAvatarPeople(event.participants)} size="sm" />
              <Text variant="caption" tone="on-secondary">
                {event.participants.length} of {event.maxParticipants} going
              </Text>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function NoTalkHero() {
  return (
    <section className="items-start gap-4 rounded-[32px] bg-secondary p-8">
      <div className="gap-1">
        <h2 className="font-heading text-[34px] leading-[40px] tracking-tight text-on-secondary">No coffee talk booked yet</h2>
        <Text tone="on-secondary">Pick a time that suits you and we'll match you with a small group.</Text>
      </div>
      <Button title="Find coffee talk" leftIcon="cafe" onClick={() => router.push("/find-coffee-talk")} />
    </section>
  );
}
