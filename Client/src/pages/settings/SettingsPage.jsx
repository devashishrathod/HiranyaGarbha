import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Mail,
  MonitorSmartphone,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";

import API_ENDPOINTS from "../../api/apiEndpoint";
import { useGetQuery, usePutMutation } from "../../api/apiCall";
import {
  Button,
  InlineLoader,
  PageHeader,
  SectionCard,
} from "../../components/UI/kit";
import Toggle from "../../components/UI/Toggle";
import useAuth from "../../hooks/useAuth";
import {
  WEB_PUSH_STATUS,
  getWebPushStatus,
  registerWebPush,
} from "../../utils/webPush";

const SETTINGS_KEY = ["settings", "contact-us-notifications"];
const MAX_EMAILS = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sameList = (a = [], b = []) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

const Notice = ({ tone = "amber", children }) => {
  const tones = {
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    slate: "bg-slate-50 text-slate-700 ring-slate-200",
  };
  const Icon = tone === "green" ? CheckCircle2 : AlertTriangle;

  return (
    <div
      className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ring-1 ring-inset ${tones[tone]}`}
    >
      <Icon size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
};

const SettingRow = ({ icon, title, description, checked, onToggle }) => {
  const Icon = icon;
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="mt-0.5 text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <Toggle checked={checked} onChange={onToggle} label={title} />
    </div>
  );
};

const fromSaved = (saved) => ({
  pushEnabled: saved.pushEnabled,
  emailEnabled: saved.emailEnabled,
  emails: saved.emails || [],
});

/* ------------------------------------------------------------------ */
/* Contact inquiry alerts                                              */
/* ------------------------------------------------------------------ */

const ContactInquiryAlerts = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useGetQuery(
    API_ENDPOINTS.SETTINGS.CONTACT_US_NOTIFICATIONS,
    SETTINGS_KEY,
  );
  const saved = data?.data;

  // `draft` holds unsaved edits only; with none, the form shows what is saved.
  const [draft, setDraft] = useState(null);
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState("");

  const form = draft || (saved ? fromSaved(saved) : null);
  const setForm = (update) =>
    setDraft((prev) => update(prev || fromSaved(saved)));

  const dirty = Boolean(
    form &&
      saved &&
      (form.pushEnabled !== saved.pushEnabled ||
        form.emailEnabled !== saved.emailEnabled ||
        !sameList(form.emails, saved.emails || [])),
  );

  const { mutate: save, isPending: saving } = usePutMutation(
    API_ENDPOINTS.SETTINGS.CONTACT_US_NOTIFICATIONS,
    {
      onSuccess: (response) => {
        queryClient.setQueryData(SETTINGS_KEY, response);
        setDraft(null);
        toast.success(response?.message || "Settings saved");
      },
    },
  );

  if (isLoading || (!form && !error)) {
    return <InlineLoader label="Loading settings..." />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-sm text-gray-600">Could not load these settings.</p>
        <Button variant="secondary" icon={RotateCcw} onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const delivery = saved?.delivery || {};
  const emailMissing = form.emailEnabled && form.emails.length === 0;

  const addEmail = () => {
    const email = emailInput.trim().toLowerCase();
    if (!email) return;

    if (!EMAIL_PATTERN.test(email)) {
      setEmailError("Enter a valid email address");
      return;
    }
    if (form.emails.includes(email)) {
      setEmailError("This email is already in the list");
      return;
    }
    if (form.emails.length >= MAX_EMAILS) {
      setEmailError(`You can add up to ${MAX_EMAILS} email addresses`);
      return;
    }

    setForm((prev) => ({ ...prev, emails: [...prev.emails, email] }));
    setEmailInput("");
    setEmailError("");
  };

  const removeEmail = (email) =>
    setForm((prev) => ({
      ...prev,
      emails: prev.emails.filter((item) => item !== email),
    }));

  const handleSave = () => {
    if (emailMissing) {
      toast.error("Add at least one email address, or turn email alerts off");
      return;
    }
    save({
      pushEnabled: form.pushEnabled,
      emailEnabled: form.emailEnabled,
      emails: form.emails,
    });
  };

  return (
    <div>
      <div className="divide-y divide-gray-100">
        <SettingRow
          icon={BellRing}
          title="Push notification"
          description="Every admin gets it in the bell of this panel, and as a push on the browser or phone they enabled."
          checked={form.pushEnabled}
          onToggle={() =>
            setForm((prev) => ({ ...prev, pushEnabled: !prev.pushEnabled }))
          }
        />

        <div>
          <SettingRow
            icon={Mail}
            title="Email notification"
            description="One email per inquiry to the addresses below. Replying to it answers the person who sent the inquiry."
            checked={form.emailEnabled}
            onToggle={() =>
              setForm((prev) => ({ ...prev, emailEnabled: !prev.emailEnabled }))
            }
          />

          <div className={`pb-4 pl-12 ${form.emailEnabled ? "" : "opacity-60"}`}>
            <p className="mb-2 text-xs font-medium text-gray-600">
              Send emails to
            </p>

            {form.emails.length ? (
              <ul className="mb-3 flex flex-wrap gap-2">
                {form.emails.map((email) => (
                  <li
                    key={email}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 py-1 pl-3 pr-1.5 text-sm text-blue-800 ring-1 ring-inset ring-blue-200"
                  >
                    {email}
                    <button
                      type="button"
                      onClick={() => removeEmail(email)}
                      aria-label={`Remove ${email}`}
                      className="rounded p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-800"
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-3 text-sm text-gray-400">No email addresses yet.</p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <div className="flex-1">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(event) => {
                    setEmailInput(event.target.value);
                    if (emailError) setEmailError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addEmail();
                    }
                  }}
                  placeholder="admin@example.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {emailError ? (
                  <p className="mt-1 text-xs text-red-600">{emailError}</p>
                ) : null}
              </div>
              <Button variant="soft" icon={Plus} onClick={addEmail}>
                Add email
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {emailMissing ? (
          <Notice>Add at least one email address, or turn email alerts off.</Notice>
        ) : null}
        {form.emailEnabled && delivery.emailConfigured === false ? (
          <Notice>
            Email is not configured on the server (NODEMAILER_EMAIL /
            NODEMAILER_PASSWORD), so no emails will go out until it is.
          </Notice>
        ) : null}
        {form.pushEnabled && delivery.pushConfigured === false ? (
          <Notice>
            Push (FCM) is not configured on the server. Bell notifications in
            this panel still work.
          </Notice>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-4">
        {dirty ? (
          <Button
            variant="secondary"
            disabled={saving}
            onClick={() => {
              setDraft(null);
              setEmailInput("");
              setEmailError("");
            }}
          >
            Discard changes
          </Button>
        ) : null}
        <Button onClick={handleSave} loading={saving} disabled={!dirty}>
          Save settings
        </Button>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* This browser                                                        */
/* ------------------------------------------------------------------ */

const BrowserPush = () => {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getWebPushStatus()
      .then((value) => active && setStatus(value))
      .catch(() => active && setStatus(WEB_PUSH_STATUS.UNSUPPORTED));
    return () => {
      active = false;
    };
  }, []);

  const enable = async () => {
    setBusy(true);
    const result = await registerWebPush({ prompt: true });
    setBusy(false);
    setStatus(await getWebPushStatus());

    if (result.ok) {
      toast.success("Browser notifications are on for this browser");
    } else if (result.status === WEB_PUSH_STATUS.DENIED) {
      toast.error("Notifications are blocked for this site in your browser");
    } else if (result.error) {
      toast.error(`Could not turn on browser notifications: ${result.error}`);
    }
  };

  if (!status) return <InlineLoader label="Checking this browser..." />;

  switch (status) {
    case WEB_PUSH_STATUS.UNCONFIGURED:
      return (
        <Notice tone="slate">
          Browser push is not set up for this panel yet: the Firebase web app
          keys (VITE_FIREBASE_*) are missing from the panel&apos;s environment.
          Bell notifications still work.
        </Notice>
      );
    case WEB_PUSH_STATUS.UNSUPPORTED:
      return (
        <Notice tone="slate">
          This browser does not support push notifications. Bell notifications
          in this panel still work.
        </Notice>
      );
    case WEB_PUSH_STATUS.DENIED:
      return (
        <Notice>
          Notifications are blocked for this site. Allow them from the
          browser&apos;s site settings (the icon left of the address bar), then
          reload this page.
        </Notice>
      );
    case WEB_PUSH_STATUS.GRANTED:
      return (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Notice tone="green">
            Browser notifications are on for this browser.
          </Notice>
          <Button variant="secondary" loading={busy} onClick={enable}>
            Re-register this browser
          </Button>
        </div>
      );
    default:
      return (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            Get a desktop notification for new inquiries even when this tab is
            in the background.
          </p>
          <Button icon={BellRing} loading={busy} onClick={enable}>
            Enable browser notifications
          </Button>
        </div>
      );
  }
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export const SettingsPage = () => {
  const { user } = useAuth();

  if (user && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="How you hear about activity on the platform."
      />

      <SectionCard
        title="Contact inquiry alerts"
        description="What happens when someone submits the Contact Us form."
        bodyClassName="px-6 pb-6"
      >
        <ContactInquiryAlerts />
      </SectionCard>

      <SectionCard
        title="Browser notifications"
        description="Push alerts on this computer. Each admin turns this on in their own browser."
        action={<MonitorSmartphone size={18} className="text-gray-400" />}
      >
        <BrowserPush />
        <p className="mt-3 text-xs text-gray-400">
          Only one device per admin receives pushes: the browser or phone
          registered most recently.
        </p>
      </SectionCard>
    </div>
  );
};
