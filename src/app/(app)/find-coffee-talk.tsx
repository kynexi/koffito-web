import { LockKeyhole } from "lucide-react";
import { useState } from "react";

import { Shape, type ShapeName } from "@/components/brand/shapes";

import { AvailabilityCalendar } from "@/components/home/availability-calendar";
import { Screen } from "@/components/layout";
import {
  Button,
  Card,
  EmptyState,
  Header,
  Text,
  useToast,
} from "@/components/ui";
import { useEvents } from "@/context/events";
import { isUpcoming } from "@/data/events";
import { dayKey, formatDate, formatTime } from "@/lib/date";
import { useAction } from "@/hooks/use-action";
import { goBack } from "@/lib/navigation";

const tileLooks: { card: string; shape: ShapeName; fill: string }[] = [
  { card: "bg-accent-soft text-foreground", shape: "scallop", fill: "rgb(var(--color-accent) / 0.3)" },
  { card: "bg-secondary text-on-secondary", shape: "blob", fill: "rgb(var(--color-primary) / 0.3)" },
  { card: "bg-panel text-on-panel", shape: "clover", fill: "rgb(var(--color-accent) / 0.3)" },
  { card: "bg-primary text-on-primary", shape: "arch", fill: "rgb(var(--color-on-primary) / 0.18)" },
];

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
                <Text variant="heading" className="font-display text-[26px] leading-8">Available times</Text>
                <Text tone="muted">Mystery cafés are revealed a day before you meet.</Text>
              </div>
            </div>

            {visibleEvents.length === 0 ? (
              <Card variant="filled" padding="sm">
                <Text tone="muted">
                  No coffee talks are available on this date.
                </Text>
              </Card>
            ) : (
              <div className="gap-4 xl:grid xl:grid-cols-2 xl:items-start">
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
                      {/* Mystery talks get an illustrated tile instead of a blurred photo. */}
                      {hidden ? (
                        <div className={`h-32 flex-row items-end justify-between overflow-hidden rounded-2xl p-4 ${tileLooks[index % tileLooks.length].card}`}>
                          <Shape
                            shape={tileLooks[index % tileLooks.length].shape}
                            fill={tileLooks[index % tileLooks.length].fill}
                            className="absolute -right-8 -top-10 size-36"
                          />
                          <span className="relative font-display text-[44px] leading-none">{formatTime(event.date)}</span>
                          <LockKeyhole aria-label="Café not revealed yet" size={20} className="relative mb-1" />
                        </div>
                      ) : (
                        <div className="h-32 overflow-hidden rounded-2xl">
                          <img className="object-cover" src={event.cafe.photo} alt={`Photo of ${event.cafe.name}`} style={{ width: "100%", height: "100%" }} />
                        </div>
                      )}

                      <div className="flex-row items-center justify-between gap-3">
                        <Text variant="heading" className="font-display text-[24px]">
                          {formatDate(event.date)}
                        </Text>
                        {!hidden && (
                          <div className="items-end gap-0.5">
                            <Text variant="label">{formatTime(event.date)}</Text>
                            <Text variant="caption" tone="muted">
                              {event.cafe.name}
                            </Text>
                          </div>
                        )}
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
            )}
          </div>
          </div>
        </div>
      )}
    </Screen>
  );
}
