const {
  asyncWrapper,
  sendSuccess,
  throwError,
  cleanJoiError,
} = require("../../utils");
const {
  getContactUsNotificationSettingsForAdmin,
  updateContactUsNotificationSettings,
} = require("../../services/settings");
const {
  validateContactUsNotificationSettings,
} = require("../../validator/settings");

exports.getContactUsNotifications = asyncWrapper(async (req, res) => {
  const result = await getContactUsNotificationSettingsForAdmin();
  return sendSuccess(res, 200, "Contact inquiry alert settings", result);
});

exports.updateContactUsNotifications = asyncWrapper(async (req, res) => {
  const { error, value } = validateContactUsNotificationSettings(req.body || {});
  if (error) throwError(422, cleanJoiError(error));

  const result = await updateContactUsNotificationSettings(req.userId, value);
  return sendSuccess(res, 200, "Contact inquiry alert settings saved", result);
});
