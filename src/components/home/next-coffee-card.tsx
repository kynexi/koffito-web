import { ArrowUpRight } from "lucide-react";

import { AvatarGroup, Card } from "@/components/ui";
import { getCafeLabel, isLocationHidden } from "@/data/events";
import { toAvatarPeople } from "@/data/users";
import { formatDate, formatRelativeDay, formatTime } from "@/lib/date";
import type { CoffeeEvent } from "@/types/koffito";

export type NextCoffeeCardProps = {
  event: CoffeeEvent;
  onClick: () => void;
};

/** Notches on both sides so the card reads as a ticket to your next coffee. */
const ticketMask =
  "radial-gradient(circle 16px at 0 50%, transparent 15.5px, #000 16px) left / 51% 100% no-repeat, radial-gradient(circle 16px at 100% 50%, transparent 15.5px, #000 16px) right / 51% 100% no-repeat";

/** Highlight card for the closest upcoming coffee talk. */
export function NextCoffeeCard({ event, onClick }: NextCoffeeCardProps) {
  const hidden = isLocationHidden(event);

  return (
    <Card onClick={onClick} animateIn padding="none" className="bg-secondary text-on-secondary" style={{ mask: ticketMask, WebkitMask: ticketMask }}>
      <div className="flex-row items-center justify-between gap-6 px-8 py-6">
        <div className="gap-1">
          <span className="font-body-bold text-[15px] opacity-75">Your next coffee talk</span>
          <span className="font-display text-[34px] leading-none">
            {capitalize(formatRelativeDay(event.date))}, {formatTime(event.date)}
          </span>
          <span className="font-body text-base opacity-80">
            {formatDate(event.date)}
            {hidden ? "" : ` · ${getCafeLabel(event)}`}
          </span>
        </div>

        <div className="flex-row items-center gap-4">
          {/* Faces stay hidden until the café is revealed. */}
          {!hidden && <AvatarGroup people={toAvatarPeople(event.participants)} size="sm" />}
          <div className="h-12 w-12 items-center justify-center rounded-full bg-panel text-on-panel">
            <ArrowUpRight aria-hidden size={22} />
          </div>
        </div>
      </div>
    </Card>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
