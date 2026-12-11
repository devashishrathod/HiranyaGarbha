const express = require("express");
const router = express.Router();

const { isAdmin } = require("../middlewares");
const settings = require("../controllers/settings");

/**
 * Admin settings. Mounted at `/hiranyagarbha/settings` by the auto-loader in
 * routes/index.js.
 *
 * Contact inquiry alerts: whether admins get a bell/push notification and an
 * email when someone submits the Contact Us form, and which addresses the
 * email goes to.
 */
router.get("/contact-us-notifications", isAdmin, settings.getContactUsNotifications);
router.put("/contact-us-notifications", isAdmin, settings.updateContactUsNotifications);

module.exports = router;
