const ContactUs = require("../../models/ContactUs");
const { throwError } = require("../../utils");
const {
  notifyContactInquiry,
  sendQuietly,
} = require("../../helpers/notifications");

exports.createContactUs = async (payload) => {
  const { name, email, mobile, city, message, isPermissionGiven } = payload;
  if (!isPermissionGiven) {
    throwError(422, "Please give permission to continue");
  }

  const inquiry = await ContactUs.create({
    name: name?.trim(),
    email: email?.toLowerCase()?.trim(),
    mobile,
    city: city?.trim(),
    message,
    isPermissionGiven,
  });

  // Not awaited: the inquiry is saved, and the visitor's response must not
  // wait on SMTP or FCM. sendQuietly never rejects, so nothing is left
  // unhandled.
  sendQuietly(
    () => notifyContactInquiry(inquiry.toObject()),
    "contact inquiry alert"
  );

  return inquiry;
};
