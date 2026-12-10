import {
  CalendarPlus,
  Coffee,
  CornerDownLeft,
  Flag,
  House,
  KeyRound,
  LifeBuoy,
  Palette,
  Search,
  Settings,
  Sparkles,
  Store,
  UserRound,
  UserRoundPen,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { Dialog, DialogContent, DialogTitle } from "@/components/shadcn/dialog";
import { useSession } from "@/context/session";
import { cn } from "@/lib/cn";

type Command = { label: string; hint: string; to: string; icon: LucideIcon; keywords?: string; group: string };

/** Everything you can do in Koffito, in one searchable list. */
function useCommands(): Command[] {
  const { me, isAdmin } = useSession();

  return useMemo(() => {
    const list: Command[] = [
      { group: "Go to", label: "Home", hint: "Your week at a glance", to: "/", icon: House },
      { group: "Go to", label: "My coffee talks", hint: "Upcoming and past talks", to: "/events", icon: Coffee, keywords: "events meetups" },
      { group: "Go to", label: "Find a coffee talk", hint: "Join a table this week", to: "/find-coffee-talk", icon: Search, keywords: "join book calendar" },
      { group: "Go to", label: "Profile", hint: "How others see you", to: "/profile", icon: UserRound },
      { group: "Profile", label: "Edit profile", hint: "Avatar, name, age, favorite coffee", to: "/survey-profile-settings", icon: UserRoundPen, keywords: "avatar name" },
      { group: "Profile", label: "Retake interests survey", hint: "Update what you like talking about", to: "/survey?mode=interests", icon: Sparkles, keywords: "hobbies topics" },
      { group: "Settings", label: "Settings", hint: "Notifications, reminders, account", to: "/settings", icon: Settings },
      { group: "Settings", label: "Appearance", hint: "Switch between light and dark", to: "/settings#appearance", icon: Palette, keywords: "dark mode light theme" },
      { group: "Settings", label: "Change password", hint: "Signs you out on other devices", to: "/change-password", icon: KeyRound, keywords: "security" },
      { group: "Settings", label: "Report a problem", hint: "Tell us what went wrong", to: "/report", icon: LifeBuoy, keywords: "help support bug" },
    ];
    if (me?.venues?.length) {
      list.push({ group: "Your café", label: "Reservations", hint: "Coffee-talk tables at your café", to: "/venue", icon: Store });
    }
    if (isAdmin) {
      list.push(
        { group: "Admin", label: "Reports", hint: "Review what people reported", to: "/admin", icon: Flag },
        { group: "Admin", label: "Schedule a coffee talk", hint: "Pick a café and a time", to: "/create-event", icon: CalendarPlus, keywords: "create event" },
      );
    }
    return list;
  }, [me?.venues?.length, isAdmin]);
}

/** Opens with Ctrl/Cmd + K anywhere in the app. */
export function useCommandPaletteShortcut(open: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
export const shortcutLabel = isMac ? "⌘K" : "Ctrl K";

/** The pill in the top bar that opens the palette. */
export function CommandPaletteTrigger({ onOpen, className }: { onOpen: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group flex h-11 w-full max-w-md items-center gap-3 rounded-full border border-border bg-surface pl-4 pr-2 text-left text-muted transition-colors hover:border-primary/40 hover:text-foreground",
        className,
      )}>
      <Search aria-hidden size={18} />
      <span className="flex-1 truncate font-body-medium text-[15px]">Search or jump to anything</span>
      <kbd className="rounded-full bg-surface-muted px-2.5 py-1 font-body-bold text-xs text-muted">{shortcutLabel}</kbd>
    </button>
  );
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const commands = useCommands();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint} ${c.keywords ?? ""} ${c.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (command?: Command) => {
    if (!command) return;
    onOpenChange(false);
    navigate(command.to);
  };

  let lastGroup = "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[18vh] max-w-xl -translate-y-0" aria-describedby={undefined}>
        <div className="!block overflow-hidden rounded-[28px] border border-border bg-surface shadow-raised">
          <DialogTitle className="sr-only">Search Koffito</DialogTitle>
          <div className="!flex !flex-row items-center gap-3 border-b border-border px-5">
            <Search aria-hidden size={20} className="text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActive((i) => Math.min(i + 1, results.length - 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  run(results[active]);
                }
              }}
              placeholder="Where do you want to go?"
              aria-label="Search pages and actions"
              className="h-16 flex-1 font-body text-lg text-foreground"
            />
            <kbd className="rounded-full bg-surface-muted px-2.5 py-1 font-body-bold text-xs text-muted">Esc</kbd>
          </div>

          <div ref={listRef} role="listbox" className="!block max-h-[52vh] overflow-y-auto p-2">
            {results.length === 0 && (
              <p className="px-4 py-10 text-center font-body text-base text-muted">Nothing matches "{query}". Try "profile" or "dark".</p>
            )}
            {results.map((command, index) => {
              const header = command.group !== lastGroup ? command.group : null;
              lastGroup = command.group;
              const selected = index === active;
              return (
                <div key={command.to + command.label} className="!block">
                  {header && <p className="px-4 pb-1 pt-3 font-body-bold text-sm text-muted">{header}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-index={index}
                    onMouseMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className={cn(
                      "!flex w-full !flex-row items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                      selected ? "bg-accent-soft" : "bg-transparent",
                    )}>
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                        selected ? "rotate-[-8deg] rounded-[14px] bg-accent text-on-accent" : "bg-surface-muted text-foreground",
                      )}>
                      <command.icon size={19} />
                    </span>
                    <span className="!flex flex-1 !flex-col">
                      <span className="font-body-bold text-base text-foreground">{command.label}</span>
                      <span className="font-body text-sm text-muted">{command.hint}</span>
                    </span>
                    {selected && <CornerDownLeft aria-hidden size={16} className="text-muted" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
