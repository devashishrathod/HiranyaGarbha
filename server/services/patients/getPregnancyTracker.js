const Patient = require("../../models/Patient");
const { throwError } = require("../../utils");
const { buildPregnancyTracker } = require("../../helpers/pregnancy");

/**
 * The home screen's pregnancy tracker for one patient. Worked out from the
 * stored LMP / EDD on every call, so week, trimester, days left and baby size
 * move on daily without anything being saved. See docs/PREGNANCY_TRACKER.md.
 */
exports.getPregnancyTracker = async (userId) => {
  const patient = await Patient.findOne({ userId, isDeleted: false })
    .select("lmp edd")
    .lean();

  if (!patient) throwError(404, "Patient profile not found");

  return buildPregnancyTracker(patient);
};
