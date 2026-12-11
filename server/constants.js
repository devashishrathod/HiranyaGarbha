module.exports = {
  ROLES: Object.freeze({
    ADMIN: "admin",
    STAFF: "staff",
    USER: "user",
    DOCTOR: "doctor"
  }),

  LOGIN_TYPES: Object.freeze({
    EMAIL: "email",
    MOBILE: "mobile",
    GOOGLE: "google",
    PASSWORD: "password",
    OTHER: "other",
  }),

  PLATFORMS: Object.freeze({
    WEB: "web",
    ANDROID: "android",
    IOS: "ios",
  }),

  CATEGORY_TYPES: Object.freeze({
    PRODUCTS: "product",
    GALLERY: "gallery",
  }),

  SUBSCRIPTION_TYPES: Object.freeze({
    WEEKLY: "weekly",
    MONTHLY: "monthly",
    QUATERLY: "quarterly",
    HALF_YEARLY: "half_yearly",
    YEARLY: "yearly",
  }),

  DURATION_MAP: Object.freeze({
    weekly: 7,
    monthly: 30,
    quarterly: 90,
    half_yearly: 180,
    yearly: 365,
  }),

  SUBSCRIPTION_PLANS: Object.freeze({
    FREE: "free",
    BASIC: "basic",
    PREMIUM: "premium",
    Family: "family",
  }),

  SUBSCRIPTION_TIERS: Object.freeze({
    BASIC: "basic",
    PRO: "pro",
    ELITE: "elite",
    BONUS: "bonus",
  }),

  // Only one live package may exist per core tier; bonus add-ons are many.
  CORE_SUBSCRIPTION_TIERS: Object.freeze(["basic", "pro", "elite"]),

  PLAN_TRIMESTERS: Object.freeze({
    ALL: "all",
    FIRST: "first",
    SECOND: "second",
    THIRD: "third",
  }),

  TRIMESTER_LABELS: Object.freeze({
    all: "All Trimesters",
    first: "First Trimester",
    second: "Second Trimester",
    third: "Third Trimester",
  }),

  // Days of the journey still left when a mother joins in that trimester,
  // which is what a trimester plan actually covers.
  TRIMESTER_DURATION_DAYS: Object.freeze({
    all: 90,
    first: 270,
    second: 180,
    third: 90,
  }),

  /**
   * Trimesters a plan video's content can belong to. "all" is not one of them:
   * a video for the whole pregnancy lists all three. See docs/PLAN_VIDEOS.md.
   */
  VIDEO_TRIMESTERS: Object.freeze(["first", "second", "third"]),

  /**
   * The video trimesters a plan covers, keyed by the trimester it was bought
   * in: that one and every one after it. A mother who joins Pro in her second
   * trimester sees second and third trimester videos, never first.
   */
  TRIMESTERS_COVERED: Object.freeze({
    all: Object.freeze(["first", "second", "third"]),
    first: Object.freeze(["first", "second", "third"]),
    second: Object.freeze(["second", "third"]),
    third: Object.freeze(["third"]),
  }),

  /** Lifecycle of a patient's subscription. See docs/SUBSCRIPTIONS.md §5. */
  SUBSCRIPTION_STATUS: Object.freeze({
    PENDING_PAYMENT: "PENDING_PAYMENT",
    ACTIVE: "ACTIVE",
    SCHEDULED: "SCHEDULED",
    EXPIRED: "EXPIRED",
    CANCELLED: "CANCELLED",
    UPGRADED: "UPGRADED",
    REFUNDED: "REFUNDED",
  }),

  SUBSCRIPTION_PAYMENT_STATUS: Object.freeze({
    NOT_REQUIRED: "NOT_REQUIRED",
    PENDING: "PENDING",
    PAID: "PAID",
    FAILED: "FAILED",
    REFUNDED: "REFUNDED",
  }),

  SUBSCRIPTION_SOURCE: Object.freeze({
    PATIENT: "PATIENT",
    ADMIN: "ADMIN",
    SYSTEM: "SYSTEM",
  }),

  SUBSCRIPTION_KIND: Object.freeze({
    PACKAGE: "PACKAGE",
    BONUS: "BONUS",
  }),

  PAYMENT_ATTEMPT_STATUS: Object.freeze({
    CREATED: "CREATED",
    AUTHORIZED: "AUTHORIZED",
    CAPTURED: "CAPTURED",
    FAILED: "FAILED",
    REFUNDED: "REFUNDED",
  }),

  PAYMENT_PURPOSE: Object.freeze({
    NEW: "NEW",
    RENEWAL: "RENEWAL",
    UPGRADE: "UPGRADE",
    BONUS: "BONUS",
  }),

  /**
   * What the admin listing shows instead of the stored status. Expiry is swept
   * hourly, so the listing computes it too rather than show a lapsed plan as
   * ACTIVE until the next sweep. ABANDONED is a checkout still PENDING_PAYMENT
   * past CHECKOUT_TIMEOUT_MINUTES (nothing closes those yet).
   */
  SUBSCRIPTION_STATES: Object.freeze([
    "ACTIVE",
    "SCHEDULED",
    "PENDING_PAYMENT",
    "ABANDONED",
    "EXPIRED",
    "CANCELLED",
    "UPGRADED",
    "REFUNDED",
  ]),

  /** Days a plan stays usable past its endDate while the patient renews. */
  GRACE_DAYS: 3,

  /** An unpaid checkout is given up on after this long. */
  CHECKOUT_TIMEOUT_MINUTES: 30,

  /** How often the expiry sweep moves lapsed plans to EXPIRED. */
  SUBSCRIPTION_EXPIRY_SWEEP_MS: 60 * 60 * 1000,

  PRODUCT_TYPES: Object.freeze({
    GROCERY: "grocery",
    ELECTRONICS: "electronics",
    CLOTHING: "clothing",
  }),

  ZIP_CODE_REGEX_MAP: Object.freeze({
    IN: /^[1-9][0-9]{5}$/, // India (6 digits)
    US: /^\d{5}(-\d{4})?$/, // USA (ZIP or ZIP+4)
    CA: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, // Canada (A1A 1A1)
    UK: /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, // United Kingdom (SW1A 1AA)
    AU: /^\d{4}$/, // Australia (4 digits)
    DE: /^\d{5}$/, // Germany
    FR: /^\d{5}$/, // France
    IT: /^\d{5}$/, // Italy
    ES: /^\d{5}$/, // Spain
    BR: /^\d{5}-?\d{3}$/, // Brazil (12345-678 or 12345678)
    RU: /^\d{6}$/, // Russia
  }),

  COUNTRY_NAME_TO_ISO: Object.freeze({
    india: "IN",
    unitedstates: "US",
    usa: "US",
    canada: "CA",
    uk: "UK",
    unitedkingdom: "UK",
    australia: "AU",
    germany: "DE",
    france: "FR",
    italy: "IT",
    spain: "ES",
    brazil: "BR",
    russia: "RU",
  }),

  DEFAULT_IMAGES: Object.freeze({
    PRENATAL_CARE:
      "https://res.cloudinary.com/drvdnqydw/image/upload/f_auto,q_auto/v1/Images/hrhc8iwbjl2qnnqu9kaq?_a=BAMAK+Jw0",
    CATEGORY:
      "https://res.cloudinary.com/drvdnqydw/image/upload/f_auto,q_auto/v1/Images/hrhc8iwbjl2qnnqu9kaq?_a=BAMAK+Jw0",
    SUBCATEGORY:
      "https://res.cloudinary.com/drvdnqydw/image/upload/f_auto,q_auto/v1/Images/zsbowllown6ddeb4jnw0?_a=BAMAK+Jw0",
    PRODUCT:
      "https://res.cloudinary.com/drvdnqydw/image/upload/f_auto,q_auto/v1/Images/zsbowllown6ddeb4jnw0?_a=BAMAK+Jw0",
    BANNER:
      "https://media.istockphoto.com/id/1370679896/photo/the-concept-of-protecting-and-supporting-the-human-fetus.jpg?s=2048x2048&w=is&k=20&c=lWel8Fu0yuIjT20iIYUbdA0WneA26PUfUE-Dp9hpBbs=",
  }),

  /* ------------------------------------------------------------------ */
  /* Notifications — see docs/NOTIFICATIONS.md                           */
  /* ------------------------------------------------------------------ */

  /**
   * Which feed a notification belongs in. Derived from the recipient's
   * `User.role`, so the patient app and the doctor app each query their own
   * feed without the sender having to split a mixed audience.
   */
  NOTIFICATION_AUDIENCE: Object.freeze({
    PATIENT: "PATIENT",
    DOCTOR: "DOCTOR",
    STAFF: "STAFF",
    ADMIN: "ADMIN",
  }),

  NOTIFICATION_CHANNELS: Object.freeze({
    IN_APP: "IN_APP",
    PUSH: "PUSH",
    EMAIL: "EMAIL",
    SMS: "SMS",
    WHATSAPP: "WHATSAPP",
  }),

  /** Channels phase 1 can actually deliver on. SMS/WhatsApp land in phase 4. */
  ACTIVE_NOTIFICATION_CHANNELS: Object.freeze(["IN_APP", "PUSH", "EMAIL"]),

  /**
   * Every kind of notification the platform can send.
   *
   * The appointment and subscription entries are declared now although only
   * `ANNOUNCEMENT` is used in phase 1: the enum is what the `Notification`
   * model validates against, and a type added later without a migration would
   * fail to save on a live database.
   */
  NOTIFICATION_TYPES: Object.freeze({
    // Admin-composed broadcast. Deliberately generic — not tied to any domain,
    // so the same path serves patients, doctors and any role added later.
    ANNOUNCEMENT: "ANNOUNCEMENT",

    // ---- appointments (phase 2), sent to both patient and doctor ----
    APPOINTMENT_BOOKED: "APPOINTMENT_BOOKED",
    APPOINTMENT_CONFIRMED: "APPOINTMENT_CONFIRMED",
    APPOINTMENT_RESCHEDULED: "APPOINTMENT_RESCHEDULED",
    APPOINTMENT_CANCELLED: "APPOINTMENT_CANCELLED",
    APPOINTMENT_REMINDER: "APPOINTMENT_REMINDER",
    APPOINTMENT_COMPLETED: "APPOINTMENT_COMPLETED",
    APPOINTMENT_NO_SHOW: "APPOINTMENT_NO_SHOW",

    // ---- subscriptions (phase 3) ----
    SUBSCRIPTION_ACTIVATED: "SUBSCRIPTION_ACTIVATED",
    SUBSCRIPTION_RENEWED: "SUBSCRIPTION_RENEWED",
    SUBSCRIPTION_EXPIRING: "SUBSCRIPTION_EXPIRING",
    SUBSCRIPTION_EXPIRED: "SUBSCRIPTION_EXPIRED",
    SUBSCRIPTION_CANCELLED: "SUBSCRIPTION_CANCELLED",

    // ---- admin alerts ----
    // A visitor submitted the public Contact Us form. Sent to every active
    // admin; see helpers/notifications/contactUsNotices.js.
    CONTACT_INQUIRY: "CONTACT_INQUIRY",

    // ---- misc ----
    REPORT_UPLOADED: "REPORT_UPLOADED",
    SYSTEM: "SYSTEM",
  }),

  NOTIFICATION_SEVERITY: Object.freeze({
    INFO: "INFO",
    SUCCESS: "SUCCESS",
    WARNING: "WARNING",
    CRITICAL: "CRITICAL",
  }),

  /** Lifecycle of an admin broadcast. */
  CAMPAIGN_STATUS: Object.freeze({
    SCHEDULED: "SCHEDULED",
    SENDING: "SENDING",
    SENT: "SENT",
    PARTIAL: "PARTIAL",
    FAILED: "FAILED",
    CANCELLED: "CANCELLED",
  }),

  /** How an admin described the audience. Mirrors the compose screen. */
  AUDIENCE_MODES: Object.freeze({
    ROLE: "ROLE",
    SEGMENT: "SEGMENT",
    MANUAL: "MANUAL",
    CSV: "CSV",
  }),

  /** Which profile collection a SEGMENT filter runs against. */
  AUDIENCE_GROUPS: Object.freeze({
    PATIENTS: "PATIENTS",
    DOCTORS: "DOCTORS",
  }),

  NOTIFICATION_LIMITS: Object.freeze({
    /**
     * A broadcast larger than this is almost always a mistargeted filter, so
     * it is refused with the resolved count rather than silently sent.
     */
    MAX_RECIPIENTS_PER_DISPATCH: 10000,
    // FCM HTTP v1 has no multicast endpoint — one request per token — so a
    // broadcast to thousands of devices must not open thousands of sockets.
    PUSH_CONCURRENCY: 25,
    // Gmail SMTP drops connections above roughly this.
    EMAIL_CONCURRENCY: 5,
    // insertMany chunk size, keeps a single write well under the 16MB BSON cap.
    INSERT_BATCH_SIZE: 1000,
    // How often the scheduler sweeps for due campaigns.
    SCHEDULER_INTERVAL_MS: 60000,
  }),

  NOTIFICATION_DEFAULTS: Object.freeze({
    maxTitleLength: 150,
    maxBodyLength: 2000,
  }),

  /** Date windows the admin dashboard can be viewed over. */
  DASHBOARD_RANGES: Object.freeze({
    TODAY: "today",
    WEEK: "7d",
    MONTH: "30d",
    YEAR: "12m",
    CUSTOM: "custom",
  }),

  // A custom window longer than this is refused: month buckets past two years
  // stop fitting on the chart and the aggregations scan most of the history.
  DASHBOARD_MAX_CUSTOM_DAYS: 731,

  /**
   * Largest single file any upload accepts — Cloudinary's plain upload API
   * refuses anything bigger. nginx (client_max_body_size 200M) must stay above
   * this plus the rest of the form, or it answers 413 itself without CORS
   * headers and the browser reports a CORS failure instead.
   */
  MAX_UPLOAD_BYTES: 100 * 1024 * 1024,

  /** Profile photos: what an upload may be before it is sent to Cloudinary. */
  PROFILE_IMAGE: Object.freeze({
    MAX_BYTES: 5 * 1024 * 1024,
    MIME_TYPES: Object.freeze(["image/jpeg", "image/png", "image/webp"]),
  }),
};
