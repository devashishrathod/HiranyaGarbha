const { completeProfile } = require("./completeProfile");
const { getPatientProfile } = require("./getPatientProfile");
const { getAllPatients } = require("./getAllPatients");
const { createPatient } = require("./createPatient");
const { deletePatient } = require("./deletePatient");
const { getPregnancyTracker } = require("./getPregnancyTracker");

module.exports = {
  getPregnancyTracker,
  completeProfile,
  getPatientProfile,
  getAllPatients,
  createPatient,
  deletePatient,
};
