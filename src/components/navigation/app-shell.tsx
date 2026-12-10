import {
  CalendarPlus,
  ChevronsUpDown,
  Coffee,
  Flag,
  House,
  KeyRound,
  LifeBuoy,
  LogOut,
  Search,
  Settings,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { buttonVariants } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/shadcn/sidebar";
import { useEvents } from "@/context/events";
import { useSession } from "@/context/session";
import { isLocationHidden, isUpcoming } from "@/data/events";
import { formatRelativeDay, formatTime } from "@/lib/date";
import { Glyph } from "@/components/brand/glyph";
import { Logo } from "@/components/brand/logo";
import { Shape, Sparkle } from "@/components/brand/shapes";
import { cn } from "@/lib/cn";
import { AppTabBar } from "./app-tab-bar";
import { CommandPalette, CommandPaletteTrigger, useCommandPaletteShortcut } from "./command-palette";

type NavItem = { to: string; label: string; icon: LucideIcon };

const mainNav: NavItem[] = [
  { to: "/", label: "Home", icon: House },
  { to: "/events", label: "My coffee talks", icon: Coffee },
  { to: "/find-coffee-talk", label: "Find a coffee talk", icon: Search },
  { to: "/profile", label: "Profile", icon: UserRound },
];

const cafeNav: NavItem[] = [{ to: "/venue", label: "Reservations", icon: Store }];

const adminNav: NavItem[] = [
  { to: "/admin", label: "Reports", icon: Flag },
  { to: "/create-event", label: "Schedule a coffee talk", icon: CalendarPlus },
];

/** Section name in the top bar, for pages that are not in the sidebar themselves. */
const pageNames: Record<string, string> = {
  "/settings": "Settings",
  "/survey-profile-settings": "Edit profile",
  "/survey": "Interests",
  "/change-password": "Change password",
  "/report": "Report a problem",
  "/event-details": "Coffee talk",
  "/person": "Profile",
  "/components": "Components",
};

const moreNav: NavItem[] = [
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/report", label: "Report a problem", icon: LifeBuoy },
];

const tabPaths = new Set(["/", "/events", "/profile"]);

/**
 * Signed-in layout. Desktop: a sidebar (collapsible to icons) and a slim top bar around the page.
 * Phones keep the app's own layout: no sidebar, the floating tab bar on the tab screens.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const allNav = [...mainNav, ...cafeNav, ...adminNav, ...moreNav];
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  useCommandPaletteShortcut(openPalette);
  const pageName = allNav.find((item) => item.to === pathname)?.label ?? pageNames[pathname] ?? "Koffito";

  return (
    <SidebarProvider
      // Tablets start with the icon rail so the page keeps its width; desktops start expanded.
      defaultOpen={window.innerWidth >= 1024}
      className="h-svh min-h-0">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 font-body-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden">
        {/* No breadcrumb text here: the page's own big title says where you are. */}
        <header aria-label={pageName} className="hidden h-[72px] shrink-0 items-center gap-4 px-5 md:flex lg:px-8">
          <SidebarTrigger className="-ml-1 size-10 rounded-full" />
          <CommandPaletteTrigger onOpen={openPalette} />
        </header>
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        <Outlet />
        {tabPaths.has(pathname) && (
          <div className="md:hidden">
            <AppTabBar />
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}

function AppSidebar() {
  const { me, isAdmin } = useSession();
  const venues = me?.venues ?? [];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 pb-4 pt-5 group-data-[collapsible=icon]:px-2">
        <Link
          to="/"
          aria-label="Koffito home"
          className="flex items-center rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:justify-center">
          <Logo size={38} className="text-foreground group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup items={mainNav} />
        {venues.length > 0 && <NavGroup divided items={cafeNav} />}
        {isAdmin && <NavGroup divided items={adminNav} />}
        <NavGroup divided items={moreNav} />
        <SidebarBottom />
      </SidebarContent>

      <SidebarFooter className="p-3">
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

/** A list of links; later groups are separated by a hairline instead of a tiny caps label. */
function NavGroup({ divided = false, items }: { divided?: boolean; items: NavItem[] }) {
  const { pathname } = useLocation();

  return (
    <SidebarGroup className="px-3 group-data-[collapsible=icon]:px-2">
      {divided && (
        <div aria-hidden className="mx-3 mb-3 flex items-center gap-2 group-data-[collapsible=icon]:mx-1">
          <span className="h-px flex-1 bg-border" />
          <Sparkle className="size-2.5 text-primary/60" />
          <span className="h-px flex-1 bg-border" />
        </div>
      )}
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {items.map((item) => {
            const active = pathname === item.to;
            return (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  asChild
                  isActive={active}
                  tooltip={item.label}
                  className="group/nav h-[48px] gap-3 rounded-full py-1.5 pl-1.5 pr-4 font-body-medium text-[17px] text-foreground/85 hover:bg-surface-muted data-[active=true]:bg-foreground data-[active=true]:font-body-bold data-[active=true]:text-background data-[active=true]:hover:bg-foreground data-[active=true]:hover:text-background group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:!p-0.5">
                  <Link to={item.to}>
                    {/* Icon bubble: round at rest, morphs into a tilted pebble on hover, matcha when active. */}
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] group-hover/nav:rotate-[-8deg] group-hover/nav:rounded-[14px]",
                        active ? "bg-accent text-on-accent" : "bg-surface text-foreground shadow-soft",
                      )}>
                      <item.icon className="size-5" strokeWidth={2} />
                    </span>
                    <span className="flex-1 truncate">{item.label}</span>
                    {active && <Sparkle className="size-3 shrink-0 text-accent koffito-twinkle group-data-[collapsible=icon]:hidden" />}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

/** Shapes that sit on top of the next-coffee card (or on a little shelf when there's no card). */
function SidebarBottom() {
  const { events } = useEvents();
  const { pathname } = useLocation();
  const next = events
    .filter((event) => event.joined && isUpcoming(event))
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
  // Home already shows it front and centre.
  const showCard = !!next && pathname !== "/";

  return (
    <div className="mt-auto shrink-0 px-3 pb-1 group-data-[collapsible=icon]:hidden">
      {/* The cluster stands on the card's top edge and tucks slightly behind it, so nothing floats. */}
      <div aria-hidden className="pointer-events-none relative -mb-3 h-[100px] [@media(max-height:780px)]:hidden">
        <Shape shape="arch" tone="latte" className="absolute bottom-0 left-2 h-[88px] w-[76px]" />
        <svg viewBox="0 0 64 64" className="absolute bottom-4 left-[22px] h-11 w-11 text-foreground" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="koffito-steam" d="M26 26c-4-4 4-7 0-12M36 26c-4-4 4-7 0-12" stroke="currentColor" strokeWidth="3" />
          <path d="M12 31h34v6a13 13 0 0 1-13 13h-8a13 13 0 0 1-13-13z" stroke="currentColor" strokeWidth="3.5" fill="rgb(var(--color-surface))" />
          <path d="M46 34h3a5 5 0 0 1 0 10h-4" stroke="currentColor" strokeWidth="3.5" />
        </svg>
        <Shape shape="scallop" tone="matcha" className="koffito-spin-slow absolute bottom-0 left-[38%] h-[60px] w-[60px]" />
        <Shape shape="pebble" tone="caramel" className="koffito-float absolute bottom-0 right-14 h-9 w-9" />
        <span className="absolute bottom-0 right-3 h-[52px] w-[30px] rounded-t-full bg-panel/85" />
        <span className="koffito-float absolute bottom-[60px] right-[18px] h-4 w-4 rounded-full bg-accent [animation-delay:1.2s]" />
        <Sparkle className="koffito-twinkle absolute left-[44%] top-0 size-5 text-accent" />
        <Sparkle className="koffito-twinkle absolute right-20 top-6 size-3 text-primary [animation-delay:800ms]" />
      </div>

      {showCard ? (
        <Link
          to={`/event-details?id=${encodeURIComponent(next.id)}`}
          className="relative z-10 flex flex-col gap-1 overflow-hidden rounded-[22px] bg-panel p-4 text-on-panel transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span aria-hidden className="absolute -right-6 -top-6 size-20 rounded-full bg-accent/30" />
          <span className="font-body-medium text-sm opacity-80">Your next coffee</span>
          <span className="font-display text-xl leading-tight">
            {capitalize(formatRelativeDay(next.date))}, {formatTime(next.date)}
          </span>
          {!isLocationHidden(next) && <span className="truncate font-body text-sm opacity-80">{next.cafe.name}</span>}
        </Link>
      ) : (
        <div aria-hidden className="relative z-10 h-3 rounded-full bg-border" />
      )}
    </div>
  );
}

function UserMenu() {
  const { profile, signOut } = useSession();
  const { isMobile } = useSidebar();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || "You";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="h-14 rounded-full p-1.5 pr-3 data-[state=open]:bg-sidebar-accent">
              <Avatar className="size-10">
                <AvatarFallback className="bg-secondary text-on-secondary">
                  <Glyph emoji={profile.avatar} size={20} />
                </AvatarFallback>
              </Avatar>
              <span className="flex-1 truncate text-left font-body-bold text-base">{name}</span>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" sideOffset={4} className="min-w-56 rounded-xl">
            <DropdownMenuLabel className="font-body-bold">
              {name}
              {profile.email && <span className="block truncate font-body text-sm text-muted-foreground">{profile.email}</span>}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => navigate("/settings")}>
                <Settings />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate("/survey-profile-settings")}>
                <UserRound />
                Edit profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate("/change-password")}>
                <KeyRound />
                Change password
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate("/report")}>
                <LifeBuoy />
                Report a problem
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setConfirmOpen(true)}>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">Leaving already?</AlertDialogTitle>
            <AlertDialogDescription>You’ll need to log in again to join coffee talks.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => void signOut()}>
              Log out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarMenu>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
