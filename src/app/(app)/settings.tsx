import { router } from "@/lib/router";
import { useEffect, useState } from "react";

import { Screen } from "@/components/layout";
import {
  SettingsHeading,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/settings-section";
import { Header, Modal, useToast } from "@/components/ui";
import { useSession } from "@/context/session";
import { goBack } from "@/lib/navigation";
import { AppearancePicker } from "@/components/settings/appearance-picker";

export default function SettingsPage() {
  const { signOut, me, updateSettings, isAdmin } = useSession();
  const toast = useToast();

  // "Appearance" in the search palette links straight to the theme picker.
  useEffect(() => {
    if (window.location.hash === "#appearance") {
      document.getElementById("appearance")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  // Shown immediately, saved in the background; flips back if the save fails.
  const [notifications, setNotifications] = useState(me?.settings.notificationsEnabled ?? true);
  const [reminders, setReminders] = useState(me?.settings.remindersEnabled ?? true);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const saveToggle = (key: "notifications" | "reminders", set: (value: boolean) => void) => (value: boolean) => {
    set(value);
    updateSettings({ [key]: value }).catch((error: Error) => {
      set(!value);
      toast.show({ title: "Could not save", message: error.message, variant: "error" });
    });
  };

  return (
    <Screen width="wide" header={<Header title="Settings" onBack={goBack} />}>
      <section id="appearance" className="scroll-mt-6 gap-3">
        <SettingsHeading title="Appearance" description="Light is the default. Your choice is remembered on this device." />
        <AppearancePicker />
      </section>

      <div className="gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
      <div className="gap-6">
      <SettingsSection title="Account">
        <SettingsRow
          icon="person-outline"
          label="My profile"
          description="Avatar, name and the basics"
          onClick={() => router.push("/survey-profile-settings")}
        />
        <SettingsRow
          icon="sparkles-outline"
          label="Retake interests survey"
          description="Update what you like talking about"
          onClick={() =>
            router.push({ pathname: "/survey", params: { mode: "interests" } })
          }
        />
        <SettingsRow
          icon="lock-closed-outline"
          label="Change password"
          description="Signs you out on other devices"
          onClick={() => router.push("/change-password")}
        />
      </SettingsSection>

      {!!me?.venues?.length && (
        <SettingsSection title="Your café">
          <SettingsRow
            icon="cafe-outline"
            label="Reservations"
            description={me.venues.map((venue) => venue.name).join(", ")}
            onClick={() => router.push("/venue")}
          />
        </SettingsSection>
      )}
      <SettingsSection title="Help and session">
        <SettingsRow
          icon="flag-outline"
          label="Report a problem"
          description="Tell us what went wrong"
          onClick={() => router.push("/report")}
        />
        <SettingsRow
          icon="log-out-outline"
          label="Log out"
          tone="error"
          onClick={() => setSignOutOpen(true)}
        />
      </SettingsSection>
      </div>

      <div className="gap-6">
      <SettingsSection title="Preferences">
        <SettingsRow
          icon="notifications-outline"
          label="Notifications"
          description="Opportunities, event updates and more"
          toggle={{ value: notifications, onChange: saveToggle("notifications", setNotifications) }}
        />
        <SettingsRow
          icon="alarm-outline"
          label="Coffee talk reminders"
          description="A nudge before each meetup"
          toggle={{ value: reminders, onChange: saveToggle("reminders", setReminders) }}
        />
      </SettingsSection>

      {isAdmin && (
        <SettingsSection title="Admin">
          <SettingsRow
            icon="calendar-outline"
            label="Schedule a coffee talk"
            description="Pick a café and a time"
            onClick={() => router.push("/create-event")}
          />
          <SettingsRow
            icon="flag-outline"
            label="Reports"
            description="Review what people reported"
            onClick={() => router.push("/admin")}
          />
        </SettingsSection>
      )}


      </div>
      </div>

      <Modal
        visible={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        emoji="👋"
        title="Leaving already?"
        description="You'll need to log in again to join coffee talks."
        primaryAction={{
          title: "Log out",
          variant: "destructive",
          onClick: () => void signOut(),
        }}
        secondaryAction={{
          title: "Stay",
          onClick: () => setSignOutOpen(false),
        }}
      />
    </Screen>
  );
}
