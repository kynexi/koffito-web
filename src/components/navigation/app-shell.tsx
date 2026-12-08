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
import { useState } from "react";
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
import { Separator } from "@/components/shadcn/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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
import { AppTabBar } from "./app-tab-bar";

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

const tabPaths = new Set(["/", "/events", "/profile"]);

/**
 * Signed-in layout. Desktop: a sidebar (collapsible to icons) and a slim top bar around the page.
 * Phones keep the app's own layout: no sidebar, the floating tab bar on the tab screens.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const allNav = [...mainNav, ...cafeNav, ...adminNav];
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
        <header className="hidden h-14 shrink-0 items-center gap-2 border-b border-border px-4 md:flex">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-4" />
          <span className="font-body-bold text-sm text-foreground">{pageName}</span>
        </header>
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
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <span className="flex aspect-square size-8 items-center justify-center rounded-full bg-secondary text-lg">
                  ☕
                </span>
                <span className="font-heading text-lg text-foreground">Koffito</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup items={mainNav} />
        {venues.length > 0 && <NavGroup label={venues.length === 1 ? venues[0].name : "Your cafés"} items={cafeNav} />}
        {isAdmin && <NavGroup label="Admin" items={adminNav} />}
        <NextCoffeeTalk />
      </SidebarContent>

      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function NavGroup({ label, items }: { label?: string; items: NavItem[] }) {
  const { pathname } = useLocation();

  return (
    <SidebarGroup>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.to}>
              <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.label}>
                <Link to={item.to}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

/** The one thing people come back for: when and where their next coffee is. Hidden when collapsed. */
function NextCoffeeTalk() {
  const { events } = useEvents();
  const next = events
    .filter((event) => event.joined && isUpcoming(event))
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

  if (!next) return null;

  return (
    <SidebarGroup className="mt-auto group-data-[collapsible=icon]:hidden">
      <Link
        to={`/event-details?id=${encodeURIComponent(next.id)}`}
        className="flex flex-col gap-1 rounded-xl bg-secondary/60 p-3 text-on-secondary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-body-medium text-xs">Your next coffee</span>
        <span className="font-heading text-base leading-tight">
          {capitalize(formatRelativeDay(next.date))} at {formatTime(next.date)}
        </span>
        <span className="truncate font-body text-xs">{isLocationHidden(next) ? "Café revealed 24h before" : next.cafe.name}</span>
      </Link>
    </SidebarGroup>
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
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
              <Avatar className="size-8">
                <AvatarFallback className="bg-secondary text-base">{profile.avatar ?? "☕"}</AvatarFallback>
              </Avatar>
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate font-body-bold text-sm">{name}</span>
                {profile.email && <span className="truncate font-body text-xs text-muted-foreground">{profile.email}</span>}
              </span>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" sideOffset={4} className="min-w-56 rounded-xl">
            <DropdownMenuLabel className="font-body-bold">{name}</DropdownMenuLabel>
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
