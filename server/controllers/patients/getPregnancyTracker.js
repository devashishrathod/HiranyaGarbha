const { asyncWrapper, sendSuccess, validateObjectId } = require("../../utils");
const { ROLES } = require("../../constants");
const { getPregnancyTracker } = require("../../services/patients");

/*
 * A patient always gets her own tracker. Only an admin may look at someone
 * else's, by passing ?userId= (the patient's User id, as /profile takes it).
 */
exports.getPregnancyTracker = asyncWrapper(async (req, res) => {
  let userId = req.userId;
  if (req.role === ROLES.ADMIN && req.query?.userId) {
    validateObjectId(req.query.userId, "userId");
    userId = req.query.userId;
  }

  const tracker = await getPregnancyTracker(userId);
  return sendSuccess(res, 200, "Pregnancy tracker fetched successfully", tracker);
});
