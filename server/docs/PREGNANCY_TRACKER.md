# Pregnancy Tracker

The home screen card in the app: "Week 24 of 40", the 1st / 2nd / 3rd trimester chips, the progress bar, baby size and days until the due date.

**Nothing is stored.** Every call works it out from the patient's `edd` / `lmp` against today's date in India (`Asia/Kolkata`), so the numbers move on by themselves every day. To change what the tracker shows, change `lmp` or `edd` through the existing `PUT /patients/update-profile`.

Code: `helpers/pregnancy/` (calculation + baby size table), `services/patients/getPregnancyTracker.js`.

## Endpoint

| Method | Path | Auth |
| --- | --- | --- |
| `GET` | `/patients/pregnancy-tracker` | Patient token: her own tracker. Admin token: `?userId=<User._id>` for any patient |

`404` if the user has no patient profile.

## Rules

- **The EDD wins over the LMP.** The doctor corrects the due date after the dating scan; the LMP typed at signup is not updated. With only an LMP, EDD = LMP + 280 days.
- **A date that makes no sense falls through to the other one.** An EDD more than 294 days away is a typo; the LMP is tried instead. If neither works, `status` is `INVALID_DATE`.
- **Weeks are completed weeks.** 168 days pregnant is `24w 0d`, shown as "Week 24". 112 days to go = 168 days pregnant = 60%.
- **Trimesters**, the same boundaries the admin dashboard uses: weeks 0–13 first, 14–27 second, 28+ third.
- **Accepted date formats:** `YYYY-MM-DD` (what the admin form sends), ISO timestamps, `DD-MM-YYYY`, `DD/MM/YYYY`, `YYYY/MM/DD`. Anything else counts as not set.
- **Baby size** is a population average for the completed week (week 4 to 42), not this baby's measurement. Length is crown to rump up to week 19 and crown to heel from week 20. `baby` is `null` before week 4.

## `status`

| Value | When | What the app should show |
| --- | --- | --- |
| `ACTIVE` | Pregnant, due date ahead | The full card |
| `OVERDUE` | Due date passed by up to 14 days | The card, `daysUntilDueDate` is `0`, `daysOverdue` counts up |
| `DELIVERED` | Due date passed by more than 14 days | A congratulations state; `baby` is `null` |
| `NOT_SET` | No usable `lmp` or `edd` | A "set your due date" prompt that opens the profile |
| `INVALID_DATE` | Dates present but impossible | Ask the patient to check her due date |

`message` carries a ready-made line for every status except `ACTIVE`. For `NOT_SET` and `INVALID_DATE` every number is `null` (or `0` for `progressPercent` / `daysOverdue`), so the card can render without crashing.

## Response

```json
{
  "status": "ACTIVE",
  "message": null,
  "today": "2026-12-11",
  "lmp": "2026-06-26",
  "edd": "2027-04-02",
  "dateSource": "edd",
  "week": 24,
  "dayOfWeek": 0,
  "weekLabel": "24w 0d",
  "totalWeeks": 40,
  "daysPregnant": 168,
  "daysUntilDueDate": 112,
  "daysOverdue": 0,
  "progressPercent": 60,
  "trimester": { "key": "second", "number": 2, "label": "2nd", "name": "Second Trimester", "fromWeek": 14, "toWeek": 27 },
  "trimesters": [
    { "key": "first",  "number": 1, "label": "1st", "name": "First Trimester",  "fromWeek": 1,  "toWeek": 13, "isCurrent": false, "isCompleted": true },
    { "key": "second", "number": 2, "label": "2nd", "name": "Second Trimester", "fromWeek": 14, "toWeek": 27, "isCurrent": true,  "isCompleted": false },
    { "key": "third",  "number": 3, "label": "3rd", "name": "Third Trimester",  "fromWeek": 28, "toWeek": 40, "isCurrent": false, "isCompleted": false }
  ],
  "baby": {
    "weightGrams": 600,
    "weightLabel": "600 g",
    "lengthCm": 30,
    "lengthLabel": "30 cm",
    "sizeComparison": "ear of corn"
  },
  "nextMilestone": { "key": "third_trimester", "label": "Third trimester begins", "inDays": 28 }
}
```

### Card mapping

| On the card | Field |
| --- | --- |
| Week 24 of 40 | `week`, `totalWeeks` |
| 1st / 2nd / 3rd chips | `trimesters[]` — highlight `isCurrent` |
| Progress bar + "60% Complete" | `progressPercent` |
| Baby size "700g" | `baby.weightLabel` (or `baby.weightGrams`) |
| Days until due date | `daysUntilDueDate` |

`nextMilestone` is `null` once the patient is overdue or delivered.
