const { matchedData } = require("express-validator");
const { handleValidationErrors } = require('../utils/helper');
const { sendAPIError, sendSuccess, sendError } = require('../utils/responseStatus');
const {
    createPatient: createPatientService,
    updatePatient: updatePatientService,
    getPatientList: getPatientListService,
    getPatientDetails: getPatientDetailsService
} = require('../services/patientService');

const createPatient = async (req, res) => {
    try {
        if (handleValidationErrors(req, res)) return;
        const patientData = matchedData(req);

        const data = await createPatientService(patientData, req.decodedToken.staff_id);
        return sendSuccess(res, "Patient created successfully", data, 201);
    }
    catch (error) {
        console.log(error);
        if (error.status) {
            return sendAPIError(res, error.status, error.message);
        }
        return sendError(res);
    }
}

const updatePatient = async (req, res) => {
    try {
        if (handleValidationErrors(req, res)) return;
        const { id: patient_id, ...patientData } = matchedData(req);

        await updatePatientService(patient_id, patientData, req.decodedToken.staff_id);
        return sendSuccess(res, "Patient updated successfully");
    }
    catch (error) {
        console.log(error);
        if (error.status) {
            return sendAPIError(res, error.status, error.message);
        }
        return sendError(res);
    }
}

const getPatients = async (req, res) => {
    try {
        if (handleValidationErrors(req, res)) return;
        const { search, page, limit } = matchedData(req);

        const data = await getPatientListService(search, page, limit, req.decodedToken.staff_id);
        return sendSuccess(res, "Patients fetched successfully", data);
    }
    catch (error) {
        console.log(error);
        if (error.status) {
            return sendAPIError(res, error.status, error.message);
        }
        return sendError(res);
    }
}

const getPatientDetails = async (req, res) => {
    try {
        if (handleValidationErrors(req, res)) return;
        const { id: patient_id } = matchedData(req);

        const data = await getPatientDetailsService(patient_id);
        return sendSuccess(res, "Profile fetched successfully", data);
    }
    catch (error) {
        console.log(error);
        if (error.status) {
            return sendAPIError(res, error.status, error.message);
        }
        return sendError(res);
    }
}

exports.createPatient = createPatient;
exports.updatePatient = updatePatient;
exports.getPatients = getPatients;
exports.getPatientDetails = getPatientDetails;
