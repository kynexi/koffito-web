import { Link } from "react-router";

import { Redirect, router } from "@/lib/router";

import { CafeVisitedCard } from "@/components/home/cafe-visited-card";
import { NextCoffeeCard } from "@/components/home/next-coffee-card";
import { Screen, Section } from "@/components/layout";
import { EmojiAvatar } from "@/components/profile/emoji-avatar";
import { Button, Card, Header, Icon, IconButton, Text } from "@/components/ui";
import { useEvents } from "@/context/events";
import { useSession } from "@/context/session";
import { isUpcoming } from "@/data/events";
import { cn } from "@/lib/cn";
import { formatRelativeDay, formatTime } from "@/lib/date";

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
    .slice(0, 4);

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
      <div className={cn("gap-6", visitedCafes.length > 0 && "lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10")}>
        <div className="gap-6">
          {nextEvent && (
            <NextCoffeeCard
              event={nextEvent}
              onClick={() => router.push({ pathname: "/event-details", params: { id: nextEvent.id } })}
            />
          )}

          <div className="md:max-w-sm">
            <Button
              title="Find coffee talk"
              size="lg"
              fullWidth
              leftIcon="cafe"
              onClick={() => router.push("/find-coffee-talk")}
            />
          </div>

          {openTalks.length > 0 && (
            <div className="hidden lg:flex">
              <Section title="Coffee talks you can join" actionLabel="See all" onAction={() => router.push("/find-coffee-talk")}>
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  {openTalks.map((event) => (
                    <Link
                      key={event.id}
                      to="/find-coffee-talk"
                      className="rounded-3xl transition-shadow hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Card padding="sm" className="gap-3">
                      <div className="h-10 w-10 items-center justify-center rounded-full bg-secondary">
                        <Icon name="cafe" size={20} color="on-secondary" />
                      </div>
                      <div className="gap-0.5">
                        <Text variant="label">{capitalize(formatRelativeDay(event.date))}</Text>
                        <Text variant="caption" tone="muted">
                          {formatTime(event.date)} · {event.locationHidden === false ? event.cafe.name : "Café revealed 24h before"}
                        </Text>
                      </div>
                    </Card>
                    </Link>
                  ))}
                </div>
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

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
