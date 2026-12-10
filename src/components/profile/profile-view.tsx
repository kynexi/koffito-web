import type { ReactNode } from "react";
import { Briefcase, Cake, Coffee, UserRound, type LucideIcon } from "lucide-react";

import { Glyph } from "@/components/brand/glyph";
import { Shape, type ShapeName, Sparkle, Spot, type Tone } from "@/components/brand/shapes";
import { Chip, Text } from "@/components/ui";
import { findSurveyOption } from "@/data/survey";
import type { SurveyAnswers } from "@/types/koffito";

import { EmojiAvatar } from "./emoji-avatar";

/** Everything the profile setup collects — the shape both profile screens render. */
export type ProfileViewData = {
  name: string;
  /** Avatar picked during onboarding (stored as an emoji key, drawn as a line icon). */
  avatar?: string;
  gender?: string;
  age?: string;
  occupation?: string;
  favoriteCoffee?: string;
  survey: SurveyAnswers;
};

/** Survey questions surfaced on a profile, in display order. */
const surveyGroups: { key: string; title: string; tone: string; chip: string }[] = [
  { key: "motivation", title: "Why I'm here", tone: "bg-accent-soft", chip: "bg-surface" },
  { key: "hobbies", title: "Hobbies", tone: "bg-secondary/60", chip: "bg-surface" },
  { key: "topics", title: "Loves talking about", tone: "bg-surface", chip: "bg-surface-muted" },
];

export type ProfileViewProps = {
  profile: ProfileViewData;
  /** Overrides the name in the banner, e.g. "Hi, George!". */
  title?: string;
  /** Rendered under the name, e.g. an "Edit profile" button. */
  action?: ReactNode;
  /** Coffee talks / cafés visited / people met. */
  stats?: { label: string; value: number }[];
};

const statLooks: { card: string; shape: ShapeName; fill: string }[] = [
  { card: "bg-accent-soft text-foreground", shape: "scallop", fill: "rgb(var(--color-accent) / 0.3)" },
  { card: "bg-secondary text-on-secondary", shape: "blob", fill: "rgb(var(--color-primary) / 0.3)" },
  { card: "bg-surface text-foreground", shape: "clover", fill: "rgb(var(--color-accent-soft))" },
];

/**
 * Read-only view of a profile, used for both your own profile and other people's.
 * A banner with who they are, then their facts and interests as cards.
 */
export function ProfileView({ profile, title, action, stats }: ProfileViewProps) {
  const meetup = findSurveyOption("meetup", profile.survey.meetup?.[0] ?? "");
  const personality = findSurveyOption("personality", profile.survey.personality?.[0] ?? "");

  const facts: { label: string; value?: string; icon: LucideIcon; tone: Tone; shape: ShapeName }[] = [
    { label: "Favorite coffee", value: profile.favoriteCoffee, icon: Coffee, tone: "latte", shape: "scallop" },
    { label: "Occupation", value: profile.occupation, icon: Briefcase, tone: "matcha", shape: "blob" },
    { label: "Age", value: profile.age, icon: Cake, tone: "matcha", shape: "clover" },
    { label: "Gender", value: profile.gender, icon: UserRound, tone: "latte", shape: "pebble" },
  ];

  return (
    <div className="gap-8">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-[36px] bg-panel p-7 text-on-panel md:p-10">
        <Shape shape="scallop" fill="rgb(var(--color-accent) / 0.16)" className="koffito-spin-slow absolute -right-20 -top-24 size-72" />
        <Shape shape="arch" fill="rgb(var(--color-on-panel) / 0.06)" className="absolute -bottom-12 left-[42%] size-52" />
        <Sparkle className="koffito-twinkle absolute left-[38%] top-8 size-5 text-accent" />

        <div className="relative gap-8 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <div className="gap-6 md:flex-row md:items-center">
            <div className="group/avatar relative size-[148px] shrink-0 items-center justify-center">
              <Shape
                shape="scallop"
                tone="matcha"
                className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover/avatar:rotate-[60deg] group-hover/avatar:scale-105"
              />
              <EmojiAvatar emoji={profile.avatar} size="xl" className="relative transition-transform duration-300 group-hover/avatar:-rotate-6" />
            </div>

            <div className="gap-3">
              <Text as="h2" className="font-display text-[40px] leading-[1.02] text-on-panel md:text-[52px]">
                {title ?? profile.name}
              </Text>
              {(personality || meetup) && (
                <div className="flex-row flex-wrap gap-2">
                  {[personality, meetup].filter(Boolean).map((option) => (
                    <span
                      key={option!.key}
                      className="flex flex-row items-center gap-2 rounded-full bg-on-panel/10 px-3.5 py-1.5 font-body-bold text-[15px] text-on-panel">
                      <Glyph emoji={option!.emoji} size={16} />
                      {option!.label.split(" (")[0]}
                    </span>
                  ))}
                </div>
              )}
              {action && <div className="mt-1 flex-row">{action}</div>}
            </div>
          </div>

          {stats && stats.length > 0 && (
            <div className="grid grid-cols-3 gap-3 2xl:w-[26rem]">
              {stats.map((stat, index) => {
                const look = statLooks[index % statLooks.length];
                return (
                  <div
                    key={stat.label}
                    className={`relative h-[124px] justify-between overflow-hidden rounded-[24px] p-4 transition-transform duration-300 hover:-translate-y-1 ${look.card}`}>
                    <Shape shape={look.shape} fill={look.fill} className="absolute -right-6 -top-6 size-20" />
                    <span className="relative font-display text-[44px] leading-none">{stat.value}</span>
                    <span className="relative font-body-bold text-[15px] leading-tight opacity-80">{stat.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="gap-8 2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:items-start">
        {/* Facts */}
        <section className="gap-4">
          <Text as="h2" className="font-display text-[26px] leading-8">
            About me
          </Text>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="group flex-row items-center gap-4 rounded-[24px] border border-border bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
                <Spot tone={fact.tone} shape={fact.shape} size={56}>
                  <fact.icon size={22} strokeWidth={1.8} />
                </Spot>
                <div className="min-w-0 flex-1 gap-0.5">
                  <Text tone="muted" className="text-[15px] leading-5">
                    {fact.label}
                  </Text>
                  <Text numberOfLines={1} className="font-display text-[22px] leading-7">
                    {fact.value || "Not shared"}
                  </Text>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interests */}
        <section className="gap-4">
          <Text as="h2" className="font-display text-[26px] leading-8">
            Interests
          </Text>
          <div className="gap-3">
            {surveyGroups.map((group) => {
              const answers = profile.survey[group.key] ?? [];
              if (answers.length === 0) return null;

              return (
                <div key={group.key} className={`gap-3 rounded-[24px] border border-border p-5 ${group.tone}`}>
                  <Text variant="label" className="text-[17px]">
                    {group.title}
                  </Text>
                  <div className="flex-row flex-wrap gap-2">
                    {answers.map((answer) => {
                      const option = findSurveyOption(group.key, answer);
                      return option ? <Chip key={answer} label={option.label} emoji={option.emoji} className={group.chip} /> : null;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
