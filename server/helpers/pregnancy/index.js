const moment = require("moment-timezone");
const { TZ } = require("../patientSubscriptions/period");
const {
  BABY_SIZES,
  FIRST_MEASURABLE_WEEK,
  LAST_TABLE_WEEK,
} = require("./babySizes");

/*
 * A pregnancy is counted from the first day of the last period (LMP): 280 days,
 * 40 weeks. The trimester boundaries match the admin dashboard
 * (services/dashboard/getPatientInsights.js): weeks 0–13 first, 14–27 second,
 * 28 onwards third.
 */
const PREGNANCY_DAYS = 280;
const TOTAL_WEEKS = 40;
const SECOND_TRIMESTER_DAY = 14 * 7; // 98
const THIRD_TRIMESTER_DAY = 28 * 7; // 196
// Past the EDD by more than this, the baby has almost certainly arrived.
const OVERDUE_GRACE_DAYS = 14;
// An EDD further out than this is a typo, not an early pregnancy.
const MAX_DAYS_LEFT = PREGNANCY_DAYS + 14;

const TRACKER_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  OVERDUE: "OVERDUE",
  DELIVERED: "DELIVERED",
  NOT_SET: "NOT_SET",
  INVALID_DATE: "INVALID_DATE",
});

const TRIMESTERS = Object.freeze([
  { key: "first", number: 1, label: "1st", name: "First Trimester", fromWeek: 1, toWeek: 13 },
  { key: "second", number: 2, label: "2nd", name: "Second Trimester", fromWeek: 14, toWeek: 27 },
  { key: "third", number: 3, label: "3rd", name: "Third Trimester", fromWeek: 28, toWeek: 40 },
]);

/*
 * `lmp` and `edd` are free strings on the Patient. The admin form and the seed
 * send YYYY-MM-DD; a few other common shapes are accepted in case the app
 * sends them. Anything else is treated as not set rather than guessed at.
 */
const DATE_FORMATS = [
  "YYYY-MM-DD",
  moment.ISO_8601,
  "DD-MM-YYYY",
  "DD/MM/YYYY",
  "YYYY/MM/DD",
];

const parseDate = (value) => {
  if (!value || typeof value !== "string") return null;
  const parsed = moment.tz(value.trim(), DATE_FORMATS, true, TZ);
  return parsed.isValid() ? parsed.startOf("day") : null;
};

const formatWeight = (grams) => {
  if (grams < 1) return "< 1 g";
  if (grams < 1000) return `${grams} g`;
  return `${(grams / 1000).toFixed(1)} kg`;
};

const formatLength = (cm) => (cm < 1 ? `${Math.round(cm * 10)} mm` : `${cm} cm`);

const babyForWeek = (week) => {
  if (week < FIRST_MEASURABLE_WEEK) return null;
  const size = BABY_SIZES[Math.min(week, LAST_TABLE_WEEK)];
  return {
    weightGrams: size.weightGrams,
    weightLabel: formatWeight(size.weightGrams),
    lengthCm: size.lengthCm,
    lengthLabel: formatLength(size.lengthCm),
    sizeComparison: size.sizeComparison,
  };
};

const trimesterForDay = (daysPregnant) => {
  if (daysPregnant < SECOND_TRIMESTER_DAY) return TRIMESTERS[0];
  if (daysPregnant < THIRD_TRIMESTER_DAY) return TRIMESTERS[1];
  return TRIMESTERS[2];
};

const nextMilestoneFor = (daysPregnant, daysLeft) => {
  if (daysPregnant < SECOND_TRIMESTER_DAY)
    return { key: "second_trimester", label: "Second trimester begins", inDays: SECOND_TRIMESTER_DAY - daysPregnant };
  if (daysPregnant < THIRD_TRIMESTER_DAY)
    return { key: "third_trimester", label: "Third trimester begins", inDays: THIRD_TRIMESTER_DAY - daysPregnant };
  if (daysLeft > 0) return { key: "due_date", label: "Due date", inDays: daysLeft };
  return null;
};

/**
 * The EDD wins over the LMP when both are set: a doctor corrects the due date
 * after the dating scan, and the LMP the mother typed at signup is not touched.
 * A date that makes no sense (an EDD years away, an LMP in the future) falls
 * through to the other one before giving up.
 */
const resolveDueDate = (lmpText, eddText, today) => {
  const edd = parseDate(eddText);
  const lmp = parseDate(lmpText);

  const candidates = [];
  if (edd) candidates.push({ edd, lmp: edd.clone().subtract(PREGNANCY_DAYS, "days"), source: "edd" });
  if (lmp) candidates.push({ edd: lmp.clone().add(PREGNANCY_DAYS, "days"), lmp, source: "lmp" });

  if (!candidates.length) return { status: TRACKER_STATUS.NOT_SET };

  const sensible = candidates.find(({ edd: due }) => due.diff(today, "days") <= MAX_DAYS_LEFT);
  if (!sensible) return { status: TRACKER_STATUS.INVALID_DATE };

  return { status: TRACKER_STATUS.ACTIVE, ...sensible };
};

const EMPTY_TRACKER = Object.freeze({
  lmp: null,
  edd: null,
  dateSource: null,
  week: null,
  dayOfWeek: null,
  weekLabel: null,
  totalWeeks: TOTAL_WEEKS,
  daysPregnant: null,
  daysUntilDueDate: null,
  daysOverdue: 0,
  progressPercent: 0,
  trimester: null,
  trimesters: TRIMESTERS.map((t) => ({ ...t, isCurrent: false, isCompleted: false })),
  baby: null,
  nextMilestone: null,
});

const MESSAGES = {
  [TRACKER_STATUS.NOT_SET]: "Add your last period date or due date to start tracking your pregnancy.",
  [TRACKER_STATUS.INVALID_DATE]: "Your due date looks incorrect. Please check it in your profile.",
  [TRACKER_STATUS.DELIVERED]: "Your due date has passed. Congratulations on your little one!",
  [TRACKER_STATUS.OVERDUE]: "Your due date has passed. Stay in touch with your doctor.",
  [TRACKER_STATUS.ACTIVE]: null,
};

/**
 * Everything the app's pregnancy tracker card shows, worked out from the
 * patient's LMP / EDD against today's date in India. Nothing is stored: the
 * numbers move on by themselves every day.
 *
 * @param {{ lmp?: string, edd?: string }} patient
 * @param {moment.Moment} [now]  Only for tests.
 */
const buildPregnancyTracker = ({ lmp, edd } = {}, now = moment.tz(TZ)) => {
  const today = now.clone().tz(TZ).startOf("day");
  const resolved = resolveDueDate(lmp, edd, today);

  if (resolved.status !== TRACKER_STATUS.ACTIVE) {
    return {
      status: resolved.status,
      message: MESSAGES[resolved.status],
      today: today.format("YYYY-MM-DD"),
      ...EMPTY_TRACKER,
    };
  }

  const daysLeft = resolved.edd.diff(today, "days");
  // A due date up to two weeks past 280 days is treated as day 0, not an error.
  const daysPregnant = Math.max(0, PREGNANCY_DAYS - daysLeft);

  let status = TRACKER_STATUS.ACTIVE;
  if (daysLeft < -OVERDUE_GRACE_DAYS) status = TRACKER_STATUS.DELIVERED;
  else if (daysLeft < 0) status = TRACKER_STATUS.OVERDUE;

  const week = Math.min(Math.floor(daysPregnant / 7), LAST_TABLE_WEEK);
  const dayOfWeek = week === LAST_TABLE_WEEK ? 0 : daysPregnant % 7;
  const trimester = trimesterForDay(daysPregnant);

  return {
    status,
    message: MESSAGES[status],
    today: today.format("YYYY-MM-DD"),
    lmp: resolved.lmp.format("YYYY-MM-DD"),
    edd: resolved.edd.format("YYYY-MM-DD"),
    dateSource: resolved.source,
    week,
    dayOfWeek,
    weekLabel: `${week}w ${dayOfWeek}d`,
    totalWeeks: TOTAL_WEEKS,
    daysPregnant,
    daysUntilDueDate: Math.max(0, daysLeft),
    daysOverdue: Math.max(0, -daysLeft),
    progressPercent: Math.min(100, Math.round((daysPregnant / PREGNANCY_DAYS) * 100)),
    trimester,
    trimesters: TRIMESTERS.map((t) => ({
      ...t,
      isCurrent: t.key === trimester.key,
      isCompleted: t.number < trimester.number,
    })),
    baby: status === TRACKER_STATUS.DELIVERED ? null : babyForWeek(week),
    nextMilestone: status === TRACKER_STATUS.ACTIVE ? nextMilestoneFor(daysPregnant, daysLeft) : null,
  };
};

module.exports = {
  buildPregnancyTracker,
  parseDate,
  TRACKER_STATUS,
  TRIMESTERS,
  PREGNANCY_DAYS,
};
