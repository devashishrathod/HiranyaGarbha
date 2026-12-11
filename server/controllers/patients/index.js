const { completeProfile } = require("./completeProfile");
const { getProfile } = require("./getProfile");
const { getAll } = require("./getAll");
const { create } = require("./create");
const { remove } = require("./deletePatient");
const { getPregnancyTracker } = require("./getPregnancyTracker");

module.exports = {
  getPregnancyTracker,
  completeProfile,
  getProfile,
  getAll,
  create,
  remove,
};
