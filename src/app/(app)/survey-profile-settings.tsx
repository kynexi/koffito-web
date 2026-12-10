import { Sparkles } from "lucide-react";
import { useState } from "react";

import { Glyph } from "@/components/brand/glyph";
import { Shape, Sparkle } from "@/components/brand/shapes";
import { Screen } from "@/components/layout";
import { EmojiAvatar } from "@/components/profile/emoji-avatar";
import {
  isProfileComplete,
  ProfileFields,
  validateAge,
  validateProfileFields,
} from "@/components/profile/profile-fields";
import { Button, Header, Input, Modal, Text, useToast } from "@/components/ui";
import { useSession } from "@/context/session";
import { avatarOptions } from "@/data/survey";
import { cn } from "@/lib/cn";
import { goBack } from "@/lib/navigation";
import { router } from "@/lib/router";
import { validateRequired } from "@/lib/validation";

export default function MyProfilePage() {
  const { profile, updateProfile } = useSession();
  const toast = useToast();

  // Only the fields edited here; survey answers are changed through the survey itself.
  const { firstName, avatar, gender, age, occupation, favoriteCoffee } = profile;
  const saved = { firstName, avatar, gender, age, occupation, favoriteCoffee };

  const [draft, setDraft] = useState(saved);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const nameError = validateRequired(draft.firstName, "Your first name can't be empty");
  const detailErrors = validateProfileFields(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const canSave = dirty && !nameError && isProfileComplete(draft);

  // How much of the profile is filled in, for the progress ring.
  const checks = [
    !!draft.avatar,
    !nameError,
    !!draft.gender,
    !validateAge(draft.age),
    !!draft.occupation?.trim(),
    !!draft.favoriteCoffee,
  ];
  const done = checks.filter(Boolean).length;

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ ...draft, firstName: draft.firstName.trim() });
      toast.show({ title: "Profile saved", variant: "success" });
      goBack();
    } catch (error) {
      toast.show({ title: "Could not save", message: (error as Error).message, variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Don't silently drop edits when leaving.
  const handleBack = () => (dirty ? setDiscardOpen(true) : goBack());

  const saveButton = (
    <Button title={dirty ? "Save changes" : "Saved"} size="lg" fullWidth disabled={!canSave} loading={saving} onClick={handleSave} />
  );

  return (
    <Screen
      width="wide"
      header={<Header title="Edit profile" onBack={handleBack} backOnDesktop />}
      footer={<div className="lg:hidden">{saveButton}</div>}>
      <div className="gap-8 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-10">
        {/* Live preview: updates as you type */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-0">
          <div className="relative items-center gap-4 overflow-hidden rounded-[32px] bg-panel px-6 pb-7 pt-8 text-on-panel">
            <Shape shape="scallop" fill="rgb(var(--color-accent) / 0.16)" className="koffito-spin-slow absolute -right-16 -top-16 size-48" />
            <Sparkle className="koffito-twinkle absolute left-6 top-6 size-4 text-accent" />
            <span className="relative font-body-bold text-sm uppercase tracking-[0.12em] opacity-70">Live preview</span>

            <div className="group/avatar relative size-[136px] items-center justify-center">
              <Shape
                key={draft.avatar}
                shape="scallop"
                tone="matcha"
                className="absolute inset-0 h-full w-full animate-in spin-in-12 zoom-in-90 duration-500"
              />
              <EmojiAvatar key={`a${draft.avatar}`} emoji={draft.avatar} size="xl" className="relative animate-in zoom-in-75 duration-300" />
            </div>

            <div className="relative items-center gap-1">
              <Text className="text-center font-display text-[34px] leading-tight text-on-panel">
                {draft.firstName.trim() || "Your name"}
              </Text>
              <Text className="text-center text-[17px] text-on-panel/75">{draft.occupation?.trim() || "What keeps you busy?"}</Text>
            </div>

            <div className="relative flex-row flex-wrap justify-center gap-2">
              {[draft.favoriteCoffee, draft.age && `${draft.age} years`, draft.gender].filter(Boolean).map((value) => (
                <span key={value} className="rounded-full bg-on-panel/10 px-3.5 py-1.5 font-body-bold text-[15px] animate-in zoom-in-90 duration-200">
                  {value}
                </span>
              ))}
            </div>
          </div>

          {/* Progress ring */}
          <div className="flex-row items-center gap-4 rounded-[24px] border border-border bg-surface p-4">
            <ProgressRing value={done} total={checks.length} />
            <div className="flex-1 gap-0.5">
              <Text variant="label" className="text-[17px]">
                {done === checks.length ? "Profile complete" : `${checks.length - done} thing${checks.length - done === 1 ? "" : "s"} left`}
              </Text>
              <Text tone="muted" className="text-[15px] leading-5">
                {dirty ? "You have unsaved changes." : "Everything is saved."}
              </Text>
            </div>
          </div>

          <div className="hidden gap-2 lg:flex">
            {saveButton}
            {dirty && <Button title="Discard changes" variant="ghost" fullWidth onClick={() => setDraft(saved)} />}
          </div>
        </aside>

        {/* Form */}
        <div className="gap-6">
          <FormCard title="Pick your avatar" description="Shown next to your name at every coffee talk.">
            <AvatarGrid value={draft.avatar} onChange={(next) => setDraft({ ...draft, avatar: next })} />
          </FormCard>

          <FormCard title="The basics">
            <Input
                label="Name"
                leftIcon="person-outline"
                autoComplete="given-name"
                value={draft.firstName}
                onChangeText={(next) => setDraft({ ...draft, firstName: next })}
                error={nameError}
              />
            <ProfileFields values={draft} onChange={(changes) => setDraft({ ...draft, ...changes })} errors={detailErrors} />
          </FormCard>

          <button
            type="button"
            onClick={() => router.push({ pathname: "/survey", params: { mode: "interests" } })}
            className="group relative flex-row items-center gap-4 overflow-hidden rounded-[28px] bg-accent-soft p-5 text-left transition-transform duration-300 hover:-translate-y-1">
            <Shape shape="blob" fill="rgb(var(--color-accent) / 0.25)" className="absolute -right-8 -top-10 size-36 transition-transform duration-500 group-hover:rotate-45" />
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-on-accent transition-all duration-300 group-hover:rotate-[-10deg] group-hover:rounded-[16px]">
              <Sparkles size={22} />
            </span>
            <div className="relative flex-1 gap-0.5">
              <Text variant="label" className="text-[17px]">
                Retake the interests survey
              </Text>
              <Text tone="muted" className="text-[15px]">
                Change your hobbies and what you love talking about.
              </Text>
            </div>
          </button>
        </div>
      </div>

      <Modal
        visible={discardOpen}
        onClose={() => setDiscardOpen(false)}
        emoji="✏️"
        title="Discard your changes?"
        description="Your edits haven't been saved yet."
        primaryAction={{ title: "Discard", variant: "destructive", onClick: goBack }}
        secondaryAction={{ title: "Keep editing", onClick: () => setDiscardOpen(false) }}
      />
    </Screen>
  );
}

function FormCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="gap-5 rounded-[32px] border border-border bg-surface p-6 md:p-8">
      <div className="gap-1">
        <Text as="h2" className="font-display text-[26px] leading-8">
          {title}
        </Text>
        {description && <Text tone="muted">{description}</Text>}
      </div>
      {children}
    </section>
  );
}

/** Avatars as a playful grid: tiles tilt on hover, the chosen one turns matcha and bursts a few sparkles. */
function AvatarGrid({ value, onChange }: { value?: string; onChange: (avatar: string) => void }) {
  const [burst, setBurst] = useState<{ key: string; n: number } | null>(null);

  return (
    <div role="radiogroup" aria-label="Avatar" className="grid grid-cols-4 gap-3 sm:grid-cols-6">
      {avatarOptions.map((option, index) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Avatar ${index + 1}`}
            onClick={() => {
              onChange(option);
              setBurst((current) => ({ key: option, n: (current?.n ?? 0) + 1 }));
            }}
            className={cn(
              "group relative aspect-square items-center justify-center rounded-[22px] transition-all duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] hover:-rotate-6 hover:scale-105",
              selected ? "rounded-[30%] bg-accent text-on-accent shadow-soft" : "bg-surface-muted text-foreground hover:bg-secondary",
            )}>
            <Glyph emoji={option} size={30} strokeWidth={1.8} className="transition-transform duration-300 group-hover:scale-110" />
            {burst?.key === option && (
              <span key={burst.n} aria-hidden className="koffito-burst pointer-events-none absolute inset-0">
                {[0, 60, 120, 180, 240, 300].map((angle) => (
                  <span key={angle} style={{ ["--angle" as string]: `${angle}deg` }}>
                    <Sparkle className={cn("size-full", angle % 120 === 0 ? "text-accent" : "text-primary")} />
                  </span>
                ))}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ProgressRing({ value, total }: { value: number; total: number }) {
  const r = 24;
  const length = 2 * Math.PI * r;
  const complete = value === total;
  return (
    <div className="relative size-16 items-center justify-center">
      <svg viewBox="0 0 60 60" className="absolute inset-0 size-full -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="rgb(var(--color-surface-muted))" strokeWidth="7" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="rgb(var(--color-accent))"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - value / total)}
          style={{ transition: "stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className={cn("relative font-display text-[15px]", complete && "animate-pop")}>
        {Math.round((value / total) * 100)}%
      </span>
    </div>
  );
}
