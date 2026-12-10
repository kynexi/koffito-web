import { Children, type PropsWithChildren } from "react";

import { Card, Icon, type IconName, Text, Toggle } from "@/components/ui";

export type SettingsSectionProps = PropsWithChildren<{ title: string }>;

export function SettingsHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="gap-0.5 px-1">
      <Text as="h2" className="font-display text-[24px] leading-8">
        {title}
      </Text>
      {description && <Text tone="muted">{description}</Text>}
    </div>
  );
}

/** Titled card grouping `SettingsRow`s, with soft dividers between them. */
export function SettingsSection({ title, children }: SettingsSectionProps) {
  const rows = Children.toArray(children);

  return (
    <div className="gap-3">
      <SettingsHeading title={title} />
      <Card padding="none" className="px-5">
        {rows.map((row, index) => (
          <div key={index}>
            {index > 0 && <div className="h-px bg-border" />}
            {row}
          </div>
        ))}
      </Card>
    </div>
  );
}

export type SettingsRowProps = {
  icon: IconName;
  label: string;
  description?: string;
  /** Navigates somewhere; shows a chevron. */
  onClick?: () => void;
  /** Turns the row into a switch. */
  toggle?: { value: boolean; onChange: (value: boolean) => void };
  tone?: "default" | "error";
};

export function SettingsRow({ icon, label, description, onClick, toggle, tone = "default" }: SettingsRowProps) {
  const destructive = tone === "error";

  const content = (
    <div className="group/row min-h-[72px] flex-row items-center gap-4 py-3.5">
      <div
        className={
          destructive
            ? "h-11 w-11 items-center justify-center rounded-full bg-error-soft transition-all duration-300 group-hover/row:rotate-[-8deg] group-hover/row:rounded-[14px]"
            : "h-11 w-11 items-center justify-center rounded-full bg-surface-muted transition-all duration-300 group-hover/row:rotate-[-8deg] group-hover/row:rounded-[14px] group-hover/row:bg-accent-soft"
        }>
        <Icon name={icon} size={21} color={destructive ? "error" : "primary"} />
      </div>
      <div className="flex-1 gap-0.5">
        <Text variant="label" tone={destructive ? "error" : "default"} className="text-[17px] leading-6">
          {label}
        </Text>
        {description && <Text tone="muted" className="text-[15px] leading-5">{description}</Text>}
      </div>
      {toggle ? (
        <Toggle aria-label={label} value={toggle.value} onValueChange={toggle.onChange} />
      ) : (
        onClick && !destructive && <Icon name="chevron-forward" size={18} color="muted" />
      )}
    </div>
  );

  if (!onClick) return content;

  return (
    <button type="button" aria-label={label} onClick={onClick}>
      {content}
    </button>
  );
}
