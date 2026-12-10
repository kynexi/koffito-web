
import { MeetupStatus } from "@/components/koffito";
import { AvatarGroup, Badge, Button, Card, Icon, Text } from "@/components/ui";
import { formatAttendance, getCafeLabel, getEventState } from "@/data/events";
import { toAvatarPeople } from "@/data/users";
import { Shape } from "@/components/brand/shapes";
import { cn } from "@/lib/cn";
import { formatDateTime, formatRelativeDay } from "@/lib/date";
import type { CoffeeEvent } from "@/types/koffito";

import { InfoRow } from "./info-row";
import { RatingStars } from "./rating-stars";

export type EventCardProps = {
  event: CoffeeEvent;
  onClick?: () => void;
  animateIn?: boolean | number;
  /** Answer to "did this happen?" on a past coffee talk. */
  onConfirm?: (happened: boolean) => void;
  /** Opens the review sheet for a past coffee talk that happened. */
  onReview?: () => void;
};

/**
 * List card for a coffee talk. The layout is shared; what changes per state is
 * the photo, the location line and the footer — see `getEventState`.
 */
export function EventCard({ event, onClick, animateIn, onConfirm, onReview }: EventCardProps) {
  const state = getEventState(event);
  const locked = state.kind === "mystery" || state.kind === "awaiting-reveal";
  // The café is sitting there waiting to be opened, so this card asks for attention.
  const ready = state.kind === "awaiting-reveal";

  const locationLabel =
    state.kind === "mystery"
      ? `Revealed ${formatRelativeDay(state.revealAt)}`
      : state.kind === "awaiting-reveal"
        ? "The reveal is awaiting"
        : event.cafe.address;

  return (
    <Card
      onClick={onClick}
      animateIn={animateIn}
      padding="sm"
      className={cn("gap-3", ready && "border-2 border-primary bg-secondary")}>
      <div className="flex-row gap-3">
        <div>
          {locked ? (
            // Illustrated tile instead of a blurred photo: clearly hidden on purpose.
            <div className="size-24 items-center justify-center overflow-hidden rounded-[22px] bg-accent-soft lg:size-28">
              <Shape shape="scallop" fill="rgb(var(--color-accent) / 0.3)" className="absolute -right-6 -top-6 size-20" />
              <Icon name={ready ? "lock-open" : "lock-closed"} size={30} color="accent-strong" />
            </div>
          ) : (
            <img
              className="size-24 rounded-[22px] object-cover animate-in fade-in duration-300 lg:size-28"
              src={event.cafe.photo}
              alt={`Photo of ${event.cafe.name}`}
            />
          )}
        </div>

        <div className="flex-1 justify-center gap-1.5">
          <Text variant="heading" numberOfLines={1} className="font-display text-[1.4rem] leading-tight">
            {getCafeLabel(event)}
          </Text>
          <InfoRow size="sm" icon="calendar-outline" label={formatDateTime(event.date)} />
          <InfoRow
            size="sm"
            icon={locked ? "lock-closed-outline" : "location-outline"}
            label={locationLabel}
          />
        </div>
      </div>

      <div className="flex-row items-center justify-between px-1 pb-1">
        <div className="flex-row items-center gap-2">
          {/* Faces and headcount stay hidden until the café is revealed. */}
          {!locked && <AvatarGroup people={toAvatarPeople(event.participants)} size="xs" />}
          {!locked && (
            <Text variant="caption" tone="muted">
              {formatAttendance(event)}
            </Text>
          )}
        </div>
        {ready ? <Badge label="Tap to reveal" variant="primary" icon="lock-open-outline" /> : <MeetupStatus status={event.status} />}
      </div>

      {state.kind === "past" && state.needsConfirm && onConfirm && (
        <div className="gap-2 border-t border-border pt-3">
          <Text variant="label">Did this coffee talk happen?</Text>
          {/* Button sizes itself to its content, so each half needs its own flex box. */}
          <div className="flex-row gap-2">
            <div className="flex-1">
              <Button title="Yes" size="sm" fullWidth onClick={() => onConfirm(true)} />
            </div>
            <div className="flex-1">
              <Button title="No" variant="outline" size="sm" fullWidth onClick={() => onConfirm(false)} />
            </div>
          </div>
        </div>
      )}

      {state.kind === "past" && state.needsReview && onReview && (
        <div className="border-t border-border pt-3">
          <Button title="Leave a review" variant="secondary" size="sm" fullWidth leftIcon="star-outline" onClick={onReview} />
        </div>
      )}

      {event.review && (
        <div className="flex-row items-center gap-2 border-t border-border pt-3">
          <RatingStars value={event.review.rating} size={16} />
          <Text variant="caption" tone="muted" className="flex-1" numberOfLines={1}>
            {event.review.comment || "Thanks for the review"}
          </Text>
        </div>
      )}
    </Card>
  );
}
