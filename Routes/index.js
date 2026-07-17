const express = require('express');
const router = express.Router();
const auth = require("../middleware/token");

router.use('/v1/auth', require('./v1/authenticationRoute'));
router.use('/v1/master', require('./v1/masterRoute'));
router.use('/v1/patients', require('./v1/patientRoute'));
router.use("/v1/clinics", require("./v1/clinicRoute"));
router.use("/v1/procedures", require("./v1/procedureRoute"));

module.exports = router;