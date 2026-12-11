const mongoose = require("mongoose");
const validator = require("validator");

/**
 * Admin-editable platform settings.
 *
 * One document per `key`. Today there is only `"app"`, read and written
 * through services/settings — never with `Setting.create` at a call site, so
 * the defaults live in one place.
 *
 * Each feature gets its own sub-object rather than loose top-level fields, so
 * a new setting is a new block here and nothing that reads the existing ones
 * changes.
 */
const contactUsNotificationsSchema = new mongoose.Schema(
  {
    /**
     * Bell notification in the admin panel plus a push to each admin's
     * registered device (browser or phone). Off means neither.
     */
    pushEnabled: { type: Boolean, default: true },

    /** One email per inquiry to every address in `emails`. */
    emailEnabled: { type: Boolean, default: true },

    emails: {
      type: [
        {
          type: String,
          lowercase: true,
          trim: true,
          validate: {
            validator: (value) => validator.isEmail(value),
            message: (props) => `${props.value} is not a valid email address`,
          },
        },
      ],
      default: [],
    },
  },
  { _id: false }
);

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    contactUsNotifications: {
      type: contactUsNotificationsSchema,
      default: () => ({}),
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Setting", settingSchema);
