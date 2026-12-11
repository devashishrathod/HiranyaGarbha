const Setting = require("../../models/Setting");
const { throwError } = require("../../utils");
const { isMailConfigured } = require("../../helpers/nodeMailer");
const { isFcmConfigured } = require("../../helpers/push");

const APP_KEY = "app";

/**
 * What applies before an admin has ever saved this screen.
 *
 * Both channels on, and mail going to the platform's own mailbox, so a new
 * deployment alerts someone from the first inquiry instead of silently
 * storing them until somebody thinks to open the settings page.
 */
const defaults = () => {
  const fallback = String(process.env.NODEMAILER_EMAIL || "")
    .trim()
    .toLowerCase();

  return {
    pushEnabled: true,
    emailEnabled: true,
    emails: fallback ? [fallback] : [],
  };
};

const shape = (stored, updatedAt) => ({
  pushEnabled: stored.pushEnabled !== false,
  emailEnabled: stored.emailEnabled !== false,
  emails: Array.isArray(stored.emails) ? stored.emails : [],
  updatedAt: updatedAt || null,
});

/**
 * The contact-inquiry alert settings currently in force.
 *
 * Read on every inquiry, so it is one indexed `findOne` and never writes —
 * the document is only created when an admin saves.
 */
exports.getContactUsNotificationSettings = async () => {
  const doc = await Setting.findOne({ key: APP_KEY })
    .select("contactUsNotifications updatedAt")
    .lean();

  if (!doc?.contactUsNotifications) return shape(defaults(), null);
  return shape(doc.contactUsNotifications, doc.updatedAt);
};

/**
 * What the admin settings screen shows: the settings plus whether the server
 * can actually deliver on each channel, so a switched-on toggle that cannot
 * work is visible as such instead of looking fine.
 */
exports.getContactUsNotificationSettingsForAdmin = async () => ({
  ...(await exports.getContactUsNotificationSettings()),
  delivery: {
    emailConfigured: isMailConfigured(),
    pushConfigured: isFcmConfigured(),
  },
});

exports.updateContactUsNotificationSettings = async (
  adminUserId,
  { pushEnabled, emailEnabled, emails }
) => {
  const current = await exports.getContactUsNotificationSettings();

  const next = {
    pushEnabled:
      typeof pushEnabled === "boolean" ? pushEnabled : current.pushEnabled,
    emailEnabled:
      typeof emailEnabled === "boolean" ? emailEnabled : current.emailEnabled,
    emails: Array.isArray(emails)
      ? [...new Set(emails.map((email) => String(email).trim().toLowerCase()))]
          .filter(Boolean)
      : current.emails,
  };

  // Email switched on with nobody to send it to would look enabled and
  // deliver nothing.
  if (next.emailEnabled && !next.emails.length) {
    throwError(422, "Add at least one email address, or turn email alerts off");
  }

  await Setting.findOneAndUpdate(
    { key: APP_KEY },
    {
      $set: {
        "contactUsNotifications.pushEnabled": next.pushEnabled,
        "contactUsNotifications.emailEnabled": next.emailEnabled,
        "contactUsNotifications.emails": next.emails,
        updatedBy: adminUserId,
      },
      $setOnInsert: { key: APP_KEY },
    },
    { upsert: true, new: true, runValidators: true }
  );

  return exports.getContactUsNotificationSettingsForAdmin();
};
