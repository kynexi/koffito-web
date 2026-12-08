import { useState } from "react";

import { AvailabilityCalendar } from "@/components/home/availability-calendar";
import { Screen } from "@/components/layout";
import {
  Button,
  Card,
  EmptyState,
  Header,
  Icon,
  Text,
  useToast,
} from "@/components/ui";
import { useEvents } from "@/context/events";
import { isUpcoming } from "@/data/events";
import { cn } from "@/lib/cn";
import { dayKey, formatDate, formatTime } from "@/lib/date";
import type { CoffeeEvent } from "@/types/koffito";
import { useAction } from "@/hooks/use-action";
import { goBack } from "@/lib/navigation";

export default function FindCoffeeTalkPage() {
  const { events, joinEvent, leaveEvent } = useEvents();
  const toast = useToast();
  const run = useAction();
  const [selectedDay, setSelectedDay] = useState<string>();

  const available = events
    .filter(isUpcoming)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const joinedCount = available.filter((event) => event.joined).length;
  const availableDays = [
    ...new Set(available.map((event) => dayKey(event.date))),
  ];
  const visibleEvents = selectedDay
    ? available.filter((event) => dayKey(event.date) === selectedDay)
    : available;

  const handleJoin = async (eventId: string) => {
    if (!(await run(() => joinEvent(eventId), "Could not join"))) return;
    toast.show({
      title: "Event joined",
      message:
        "Your spot is saved. The café and guests will be revealed closer to the meetup.",
      variant: "success",
    });
  };

  const handleCancel = async (eventId: string) => {
    if (!(await run(() => leaveEvent(eventId), "Could not cancel"))) return;
    toast.show({
      title: "Event cancelled",
      message: "You can join another time whenever you are ready.",
      variant: "info",
    });
  };

  return (
    <Screen
      width="wide"
      header={
        <Header
          title="Find coffee talk"
          subtitle="Choose a time that works for you"
          onBack={goBack}
        />
      }
    >
      {available.length === 0 ? (
        <EmptyState
          emoji="☕"
          title="No coffee talks available"
          description="Check back soon for new times to meet over coffee."
          action={{ title: "Go back", leftIcon: "arrow-back", onClick: goBack }}
          className="flex-1 justify-center"
        />
      ) : (
        <div className="gap-6">
          {joinedCount > 0 && (
            <Card padding="sm" className="border border-primary">
              <Text variant="label" tone="primary">
                You've joined {joinedCount} coffee talk
                {joinedCount === 1 ? "" : "s"}
              </Text>
            </Card>
          )}

          <div className="gap-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div className="gap-3 lg:sticky lg:top-0">
            <div className="gap-1">
              <Text variant="heading">Choose a date</Text>
              <Text variant="caption" tone="muted">
                Pick a day to see available coffee talk times.
              </Text>
            </div>
            <Card padding="sm">
              <AvailabilityCalendar
                month={new Date()}
                selected={selectedDay ? [selectedDay] : []}
                onToggle={(day) =>
                  setSelectedDay((current) =>
                    current === day ? undefined : day,
                  )
                }
                editable
                marked={availableDays}
              />
            </Card>
          </div>

          <div className="gap-3">
            <div className="flex-row items-end justify-between gap-3">
              <div className="gap-0.5">
                <Text variant="heading">Available times</Text>
                <Text variant="caption" tone="muted" className="hidden md:flex">
                  Secret cafés are revealed 24 hours before you meet.
                </Text>
              </div>
              {!selectedDay && (
                <Text variant="caption" tone="muted">
                  {visibleEvents.length} option
                  {visibleEvents.length === 1 ? "" : "s"}
                </Text>
              )}
            </div>

            {visibleEvents.length === 0 ? (
              <Card variant="filled" padding="sm">
                <Text tone="muted">
                  No coffee talks are available on this date.
                </Text>
              </Card>
            ) : (
              <>
              {/* Desktop: a timetable, one line per time. */}
              <div className="hidden gap-6 md:flex">
                {groupByDay(visibleEvents).map(([key, dayEvents]) => (
                  <section key={key} aria-label={dayHeading(dayEvents[0].date)} className="gap-1">
                    <Text variant="label" tone="primary" className="px-3">
                      {dayHeading(dayEvents[0].date)}
                    </Text>
                    <ul className="border-t border-border">
                      {dayEvents.map((event) => {
                        const hidden = event.locationHidden ?? true;
                        return (
                          <li
                            key={event.id}
                            className={cn(
                              "grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-3 py-3",
                              event.joined && "bg-secondary/50",
                            )}>
                            <span className="font-heading text-2xl leading-8 text-foreground tabular-nums">{formatTime(event.date)}</span>
                            <div className="gap-0.5">
                              <Text variant="label" numberOfLines={1}>
                                {event.joined ? "You're going" : hidden ? "Secret café" : event.cafe.name}
                              </Text>
                              {event.spotsLeft != null && event.spotsLeft <= 5 && !event.joined && (
                                <Text variant="caption" tone="primary">
                                  {event.spotsLeft === 1 ? "Last spot" : `${event.spotsLeft} spots left`}
                                </Text>
                              )}
                            </div>
                            <Button
                              title={event.joined ? "Cancel" : "Join"}
                              size="sm"
                              variant={event.joined ? "outline" : "primary"}
                              aria-label={`${event.joined ? "Cancel" : "Join"} the ${formatTime(event.date)} coffee talk on ${dayHeading(event.date)}`}
                              onClick={() => (event.joined ? handleCancel(event.id) : handleJoin(event.id))}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="gap-4 md:hidden">
              {visibleEvents.map((event, index) => {
                const joined = event.joined;
                // Blind coffee talks keep the café secret; the others show it straight away.
                const hidden = event.locationHidden ?? true;

                return (
                  <Card
                    key={event.id}
                    animateIn={index}
                    className={joined ? "border border-primary" : undefined}
                  >
                    <div className="gap-4">
                      <div className="h-32 overflow-hidden rounded-2xl">
                        <img className="object-cover"
                          src={event.cafe.photo}
                          alt={hidden ? "Blurred photo of the mystery café" : `Photo of ${event.cafe.name}`}
                          style={{ width: "100%", height: "100%", filter: hidden ? "blur(25px)" : undefined }}
                        />
                        {hidden && (
                        <div className="absolute inset-0 items-center justify-center bg-black/20">
                          <div className="flex-row items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5">
                            <Icon
                              name="lock-closed"
                              size={14}
                              color="primary"
                            />
                            <Text variant="caption">Revealed 24h before</Text>
                          </div>
                        </div>
                        )}
                      </div>

                      <div className="flex-row items-center justify-between gap-3">
                        <div className="flex-1 gap-1">
                          <Text variant="heading">
                            {formatDate(event.date)}
                          </Text>
                        </div>
                        <div className="items-end gap-0.5">
                          <Text variant="label">{formatTime(event.date)}</Text>
                          <Text variant="caption" tone="muted">
                            {hidden ? "Location locked" : event.cafe.name}
                          </Text>
                        </div>
                      </div>

                      <Button
                        title={joined ? "Cancel event" : "Join event"}
                        variant={joined ? "outline" : "primary"}
                        fullWidth
                        onClick={() =>
                          joined ? handleCancel(event.id) : handleJoin(event.id)
                        }
                      />
                    </div>
                  </Card>
                );
              })}
              </div>
              </>
            )}
          </div>
          </div>
        </div>
      )}
    </Screen>
  );
}

const dayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

/** e.g. "Thursday 10 December" */
const dayHeading = (date: Date) => dayFormatter.format(date);

/** Events (already sorted by date) grouped per calendar day, in order. */
function groupByDay(events: CoffeeEvent[]) {
  const days = new Map<string, CoffeeEvent[]>();
  for (const event of events) {
    const key = dayKey(event.date);
    days.set(key, [...(days.get(key) ?? []), event]);
  }
  return [...days];
}
