const Joi = require("joi");

const MAX_ALERT_EMAILS = 10;

exports.validateContactUsNotificationSettings = (payload) => {
  const schema = Joi.object({
    pushEnabled: Joi.boolean(),
    emailEnabled: Joi.boolean(),
    emails: Joi.array()
      .items(
        Joi.string().trim().lowercase().email().messages({
          "string.email": "{#value} is not a valid email address",
        })
      )
      .max(MAX_ALERT_EMAILS)
      .messages({
        "array.max": `Add at most ${MAX_ALERT_EMAILS} email addresses`,
      }),
  })
    .min(1)
    .messages({ "object.min": "Nothing to update" });

  return schema.validate(payload, { abortEarly: false, stripUnknown: true });
};
