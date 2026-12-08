"use client";

import { useEffect, useRef, useState } from "react";
import LoadingOverlay from "@/components/LoadingOverlay";
import Icon from "@/components/Icon";
import PasswordField from "@/components/PasswordField";
import StatusBanner, { Status, extractDetail } from "@/components/StatusBanner";
import { adminApi, SiteSettings } from "@/lib/api";
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushSubscriptionStatus,
  isPushSupported,
} from "@/lib/push";

const EMPTY: SiteSettings = {
  phone_display: "",
  phone_tel: "",
  whatsapp_number: "",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",
  google_review_url: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<Status>(null);
  const passwordDismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pushStatus, setPushStatus] = useState<"subscribed" | "unsubscribed" | "unsupported" | "loading">("loading");
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState<Status>(null);
  const pushDismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    adminApi
      .getSettings()
      .then(setSettings)
      .finally(() => setLoading(false));
    getPushSubscriptionStatus().then(setPushStatus);
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
      if (passwordDismissTimer.current) clearTimeout(passwordDismissTimer.current);
      if (pushDismissTimer.current) clearTimeout(pushDismissTimer.current);
    };
  }, []);

  function flashPush(next: Status) {
    setPushMessage(next);
    if (pushDismissTimer.current) clearTimeout(pushDismissTimer.current);
    pushDismissTimer.current = setTimeout(() => setPushMessage(null), 4000);
  }

  async function handleTogglePush() {
    setPushBusy(true);
    setPushMessage(null);
    try {
      if (pushStatus === "subscribed") {
        await disablePushNotifications();
        setPushStatus("unsubscribed");
        flashPush({ type: "success", text: "Push notifications turned off on this device." });
      } else {
        await enablePushNotifications();
        setPushStatus("subscribed");
        flashPush({ type: "success", text: "Push notifications are on — you'll get an alert here when a new enquiry comes in." });
      }
    } catch (err) {
      flashPush({ type: "error", text: err instanceof Error ? err.message : "Could not update notification settings." });
    } finally {
      setPushBusy(false);
    }
  }

  function flash(next: Status) {
    setStatus(next);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setStatus(null), 4000);
  }

  function flashPassword(next: Status) {
    setPasswordStatus(next);
    if (passwordDismissTimer.current) clearTimeout(passwordDismissTimer.current);
    passwordDismissTimer.current = setTimeout(() => setPasswordStatus(null), 4000);
  }

  async function handleSave() {
    setSaving(true);
    setStatus(null);
    try {
      const updated = await adminApi.updateSettings(settings);
      setSettings(updated);
      flash({ type: "success", text: "Saved! Your changes are already live on the site." });
    } catch {
      flash({ type: "error", text: "Something went wrong — your changes were not saved. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    setPasswordStatus(null);
    if (newPassword.length < 8) {
      flashPassword({ type: "error", text: "New password must be at least 8 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      flashPassword({ type: "error", text: "New password and confirmation don't match." });
      return;
    }
    setChangingPassword(true);
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      flashPassword({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      flashPassword({ type: "error", text: extractDetail(err, "Could not change password. Please try again.") });
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) return <LoadingOverlay />;

  return (
    <>
      <h1 className="mb-6 text-3xl">Site Settings</h1>

      <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
        <div className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl bg-[var(--color-surface)] p-7 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
              <Icon name="phone" className="h-5 w-5 text-[var(--color-accent)]" />
              Contact Number
            </h2>
            <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
              Shown across the header, footer and contact page, and used for the WhatsApp chat button.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Display Phone (e.g. +254 712 261 111)"
                value={settings.phone_display}
                onChange={(v) => setSettings({ ...settings, phone_display: v })}
              />
              <Field
                label="Tel Link (e.g. +254712261111)"
                value={settings.phone_tel}
                onChange={(v) => setSettings({ ...settings, phone_tel: v })}
              />
              <Field
                label="WhatsApp Number (e.g. 254712261111)"
                value={settings.whatsapp_number}
                onChange={(v) => setSettings({ ...settings, whatsapp_number: v })}
                icon="whatsapp"
              />
            </div>

            <div className="my-8 h-px bg-[var(--color-line)]" />

            <h2 className="mb-1 text-lg font-semibold">Social Media</h2>
            <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
              Paste the full profile link for each platform. Leave blank to hide that icon from the footer.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Instagram URL"
                value={settings.instagram_url}
                onChange={(v) => setSettings({ ...settings, instagram_url: v })}
                placeholder="https://instagram.com/kcopiglobal"
                icon="instagram"
              />
              <Field
                label="TikTok URL"
                value={settings.tiktok_url}
                onChange={(v) => setSettings({ ...settings, tiktok_url: v })}
                placeholder="https://tiktok.com/@kcopiglobal"
                icon="tiktok"
              />
              <Field
                label="Facebook URL"
                value={settings.facebook_url}
                onChange={(v) => setSettings({ ...settings, facebook_url: v })}
                placeholder="https://facebook.com/kcopiglobal"
                icon="facebook"
              />
            </div>

            <div className="my-8 h-px bg-[var(--color-line)]" />

            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
              <Icon name="star-filled" className="h-5 w-5 text-[var(--color-accent)]" />
              Google Reviews
            </h2>
            <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
              Your Google Business Profile short review link (looks like https://g.page/r/.../review). Once set,
              the &quot;Leave a Review&quot; button on the /connect QR page sends guests straight there. Leave blank
              to hide that button until your profile is ready.
            </p>
            <Field
              label="Google Review URL"
              value={settings.google_review_url}
              onChange={(v) => setSettings({ ...settings, google_review_url: v })}
              placeholder="https://g.page/r/xxxxxxxxxxxx/review"
            />

            <StatusBanner status={status} />

            <div className="mt-6 flex justify-end">
              <button onClick={handleSave} disabled={saving} className="btn btn-primary !px-6 !py-2.5">
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl bg-[var(--color-surface)] p-7 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
              <Icon name="shield" className="h-5 w-5 text-[var(--color-accent)]" />
              Change Password
            </h2>
            <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
              Update the password used to sign in to this admin panel.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <PasswordField
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
                className="w-full rounded-lg border border-[var(--color-line)] px-3 py-2.5 pr-11"
              />
              <PasswordField
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                className="w-full rounded-lg border border-[var(--color-line)] px-3 py-2.5 pr-11"
              />
              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                className="w-full rounded-lg border border-[var(--color-line)] px-3 py-2.5 pr-11"
              />
            </div>

            <StatusBanner status={passwordStatus} />

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleChangePassword}
                disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}
                className="btn btn-primary !px-6 !py-2.5 disabled:opacity-60"
              >
                {changingPassword ? "Updating…" : "Update Password"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--color-surface)] p-7 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
              <Icon name="bell" className="h-5 w-5" />
              Push Notifications
            </h2>
            <p className="mb-5 text-sm text-[var(--color-ink-soft)]">
              Get an alert on this device the moment someone submits an enquiry on the site — even if this tab
              isn&apos;t open. Turn this on separately on every phone or computer you want alerts on.
            </p>

            {pushStatus === "unsupported" ? (
              <p className="text-sm text-[var(--color-ink-soft)]">
                This browser doesn&apos;t support push notifications. Try Chrome, Edge, or Safari on iOS 16.4+, and
                make sure the site is installed/added to your home screen if on a phone.
              </p>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl bg-[var(--color-bg-alt)] px-4 py-3.5">
                <span className="text-sm font-medium">
                  {pushStatus === "loading"
                    ? "Checking…"
                    : pushStatus === "subscribed"
                      ? "Enabled on this device"
                      : "Off on this device"}
                </span>
                <button
                  onClick={handleTogglePush}
                  disabled={pushBusy || pushStatus === "loading"}
                  className={`btn !px-5 !py-2 text-sm disabled:opacity-60 ${
                    pushStatus === "subscribed" ? "btn-outline" : "btn-primary"
                  }`}
                >
                  {pushBusy ? "Please wait…" : pushStatus === "subscribed" ? "Turn Off" : "Turn On"}
                </button>
              </div>
            )}

            <StatusBanner status={pushMessage} />
          </div>
        </div>
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: "whatsapp" | "instagram" | "tiktok" | "facebook";
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase text-[var(--color-ink-soft)]">{label}</label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Icon name={icon} className="h-4 w-4 text-[var(--color-ink-soft)]" />
          </span>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-lg border border-[var(--color-line)] py-2.5 pr-3 focus:border-[var(--color-accent)] focus:outline-none ${
            icon ? "pl-10" : "pl-3"
          }`}
        />
      </div>
    </div>
  );
}
