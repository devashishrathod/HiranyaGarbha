const moment = require("moment-timezone");
const User = require("../../models/User");
const { notify } = require("./notify");
const { sendMail } = require("../nodeMailer");
const {
  ROLES,
  NOTIFICATION_TYPES,
  NOTIFICATION_SEVERITY,
} = require("../../constants");
const {
  getContactUsNotificationSettings,
} = require("../../services/settings");

/**
 * Contact inquiry alerts — tell the admins that someone filled in the public
 * Contact Us form.
 *
 * Two independent channels, each switched on or off from the admin settings
 * screen (services/settings/contactUsNotifications.js):
 *
 *  - **push** — one `notify()` per active admin: a row in their bell plus a
 *    push to whatever device they registered (the admin panel in a browser,
 *    or a phone).
 *  - **email** — one mail to the configured addresses, with Reply-To set to
 *    the person who asked, so answering them is one click.
 *
 * ⚠️ Call through `sendQuietly()`, and do not await it from a request: the
 * inquiry is already saved, and a slow SMTP server or a dead push token must
 * not turn the visitor's submit into an error.
 */

const TZ = "Asia/Kolkata";
const PREVIEW_LENGTH = 180;

const oneLine = (value = "") => String(value).replace(/\s+/g, " ").trim();

const preview = (value = "") => {
  const text = oneLine(value);
  return text.length > PREVIEW_LENGTH
    ? `${text.slice(0, PREVIEW_LENGTH - 1)}…`
    : text;
};

const adminPanelLink = () => {
  const base = String(process.env.ADMIN_PANEL_URL || "").trim().replace(/\/+$/, "");
  return base ? `${base}/contact-inquiries` : null;
};

const alertAdmins = async (inquiry) => {
  const admins = await User.find({
    role: ROLES.ADMIN,
    isDeleted: { $ne: true },
    isActive: { $ne: false },
  })
    .select("_id")
    .lean();

  if (!admins.length) return { admins: 0 };

  const name = oneLine(inquiry.name) || "Someone";
  const city = oneLine(inquiry.city);

  const results = await Promise.all(
    admins.map((admin) =>
      notify({
        userId: admin._id,
        type: NOTIFICATION_TYPES.CONTACT_INQUIRY,
        severity: NOTIFICATION_SEVERITY.INFO,
        title: "New contact inquiry",
        body: `${name}${city ? ` (${city})` : ""}: ${preview(inquiry.message)}`,
        // A panel route, not an app:// link — the admin panel and its
        // service worker open it on click.
        deepLink: "/contact-inquiries",
        meta: { contactUsId: String(inquiry._id) },
        push: true,
        email: false,
      })
    )
  );

  return {
    admins: admins.length,
    created: results.filter((result) => result?.created).length,
  };
};

const mailAdmins = (inquiry, emails) => {
  const name = oneLine(inquiry.name) || "Someone";
  const received = moment
    .tz(inquiry.createdAt || new Date(), TZ)
    .format("D MMM YYYY, h:mm A");
  const link = adminPanelLink();

  return sendMail({
    to: emails,
    replyTo: inquiry.email || undefined,
    subject: `New contact inquiry from ${name} — Hiranyagarbha`,
    title: "New contact inquiry",
    body: [
      `Someone has submitted the Contact Us form.`,
      ``,
      `Name     : ${name}`,
      `Email    : ${inquiry.email || "-"}`,
      `Mobile   : ${inquiry.mobile || "-"}`,
      `City     : ${oneLine(inquiry.city) || "-"}`,
      `Received : ${received} (IST)`,
      ``,
      `Message:`,
      String(inquiry.message || "").trim(),
    ].join("\n"),
    ...(link ? { ctaLabel: "Open contact inquiries", ctaUrl: link } : {}),
    footnote: inquiry.email
      ? `Reply to this email to answer ${name} directly.`
      : undefined,
  }).then((result) => {
    if (!result.sent && !result.skipped) {
      console.error(
        `[contactUsNotices] email for inquiry ${inquiry._id} failed:`,
        result.error
      );
    }
    return result;
  });
};

exports.notifyContactInquiry = async (inquiry) => {
  if (!inquiry?._id) return null;

  const settings = await getContactUsNotificationSettings();

  // Started first and not awaited by the push side: SMTP is the slow one.
  const mailing =
    settings.emailEnabled && settings.emails.length
      ? mailAdmins(inquiry, settings.emails)
      : null;

  const pushing = settings.pushEnabled ? alertAdmins(inquiry) : null;

  const [push, email] = await Promise.all([pushing, mailing]);
  return { push, email };
};
