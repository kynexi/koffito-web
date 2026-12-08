import type { ReactNode } from "react";

import { InfoRow } from "@/components/events/info-row";
import { Section } from "@/components/layout";
import { Badge, Card, Chip, Text } from "@/components/ui";
import { findSurveyOption } from "@/data/survey";
import type { SurveyAnswers } from "@/types/koffito";

import { EmojiAvatar } from "./emoji-avatar";

/** Everything the profile setup collects — the shape both profile screens render. */
export type ProfileViewData = {
  name: string;
  /** Emoji avatar picked during onboarding. */
  avatar?: string;
  gender?: string;
  age?: string;
  occupation?: string;
  favoriteCoffee?: string;
  survey: SurveyAnswers;
};

/** Survey questions surfaced on a profile, in display order. */
const surveyGroups = [
  { key: "motivation", title: "Why I'm here" },
  { key: "hobbies", title: "Hobbies" },
  { key: "topics", title: "Loves talking about" },
];

export type ProfileViewProps = {
  profile: ProfileViewData;
  /** Overrides the name shown under the avatar, e.g. "Hi, George!". */
  title?: string;
  /** Rendered under the badges, e.g. an "Edit profile" button. */
  action?: ReactNode;
  /** Coffee talks / cafés visited / people met. */
  stats?: { label: string; value: number }[];
};

/**
 * Read-only view of a profile, used for both your own profile and other
 * people's. It mirrors the profile setup step field for field, so anything
 * added to the survey shows up here for everyone.
 */
export function ProfileView({ profile, title, action, stats }: ProfileViewProps) {
  const meetup = findSurveyOption("meetup", profile.survey.meetup?.[0] ?? "");
  const personality = findSurveyOption("personality", profile.survey.personality?.[0] ?? "");

  return (
    // Desktop: who they are on the left (stays in view), what they like on the right.
    <div className="gap-6 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="gap-6 lg:sticky lg:top-0">
      <div className="items-center gap-3">
        <EmojiAvatar emoji={profile.avatar} size="xl" />
        <div className="items-center gap-1">
          <Text variant="title">{title ?? profile.name}</Text>
          {profile.occupation && <Text tone="muted">{profile.occupation}</Text>}
        </div>
        <div className="flex-row flex-wrap justify-center gap-2">
          {personality && <Badge label={`${personality.emoji} ${personality.label.split(" (")[0]}`} variant="primary" />}
          {meetup && <Badge label={`${meetup.emoji} ${meetup.label.split(" (")[0]}`} />}
        </div>
        {/* Buttons align to the start, so center them with a row. */}
        {action && <div className="flex-row justify-center">{action}</div>}
      </div>

      {stats && stats.length > 0 && (
        // Desktop: plain figures between two rules rather than another card.
        <Card className="flex-row lg:rounded-none lg:border-y lg:border-border lg:bg-transparent lg:px-0 lg:shadow-none">
          {stats.map((stat) => (
            <div key={stat.label} className="flex-1 items-center gap-0.5">
              <Text variant="title" tone="primary">
                {stat.value}
              </Text>
              <Text variant="caption" tone="muted">
                {stat.label}
              </Text>
            </div>
          ))}
        </Card>
      )}
      </div>

      <div className="gap-6">
      <Section title="About me">
        <Card className="gap-3 lg:hidden">
          <InfoRow icon="cafe-outline" label={`Favorite coffee: ${profile.favoriteCoffee ?? "still deciding"}`} />
          <InfoRow icon="person-outline" label={`Gender: ${profile.gender ?? "not shared"}`} />
          <InfoRow icon="calendar-outline" label={`Age: ${profile.age ?? "not shared"}`} />
          <InfoRow icon="briefcase-outline" label={`Occupation: ${profile.occupation ?? "not shared"}`} />
        </Card>
        <dl className="hidden border-t border-border lg:block">
          {[
            ["Favorite coffee", profile.favoriteCoffee ?? "Still deciding"],
            ["Gender", profile.gender],
            ["Age", profile.age],
            ["Occupation", profile.occupation],
          ].map(([term, value]) => (
            <div key={term} className="grid grid-cols-[10rem_minmax(0,1fr)] border-b border-border py-3">
              <dt className="font-body-medium text-[15px] text-muted">{term}</dt>
              <dd className={value ? "font-body-bold text-[15px] text-foreground" : "font-body text-[15px] text-muted"}>
                {value ?? "Not shared"}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {surveyGroups.map((group) => {
        const answers = profile.survey[group.key] ?? [];
        if (answers.length === 0) return null;

        return (
          <Section key={group.key} title={group.title}>
            <div className="flex-row flex-wrap gap-2">
              {answers.map((answer) => {
                const option = findSurveyOption(group.key, answer);
                return option ? <Chip key={answer} label={option.label} emoji={option.emoji} size="sm" /> : null;
              })}
            </div>
          </Section>
        );
      })}
      </div>
    </div>
  );
}
