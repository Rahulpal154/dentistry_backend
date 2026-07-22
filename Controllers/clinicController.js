/**
 * Clinic Controller
 * All validation is handled in routes
 * This controller only handles business logic
 */

const { matchedData } = require('express-validator');
const { handleValidationErrors } = require('../utils/helper');
const { sendSuccess, sendError, sendAPIError } = require('../utils/responseStatus');
const clinicService = require('../services/clinicService');

/**
 * Create a new clinic
 * POST /api/v1/clinics
 */
const createClinic = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const data = matchedData(req);

    const clinic = await clinicService.createClinic(data);
    return sendSuccess(res, 'Clinic created successfully', clinic, 201);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Get clinic by ID
 * GET /api/v1/clinics/:clinic_id
 */
const getClinicById = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { clinic_id } = matchedData(req);

    const clinic = await clinicService.getClinicById(clinic_id);
    if (!clinic) {
      return sendAPIError(res, 404, 'Clinic not found');
    }

    return sendSuccess(res, 'Clinic fetched successfully', clinic);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Get all clinics
 * GET /api/v1/clinics
 */
const getAllClinics = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { search, page, limit } = matchedData(req);

    const clinics = await clinicService.getAllClinics({
      page: page || 1,
      limit: limit || 10,
      search: search || null
    });

    return sendSuccess(res, 'Clinics fetched successfully', clinics);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Update clinic
 * PUT /api/v1/clinics/:clinic_id
 */
const updateClinic = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { clinic_id, ...updateData } = matchedData(req);

    const clinic = await clinicService.updateClinic(clinic_id, updateData);
    if (!clinic) {
      return sendAPIError(res, 404, 'Clinic not found');
    }

    return sendSuccess(res, 'Clinic updated successfully', clinic);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Delete clinic
 * DELETE /api/v1/clinics/:clinic_id
 */
const deleteClinic = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { clinic_id } = matchedData(req);

    const clinic = await clinicService.deleteClinic(clinic_id);
    if (!clinic) {
      return sendAPIError(res, 404, 'Clinic not found');
    }

    return sendSuccess(res, 'Clinic deleted successfully', clinic);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

exports.createClinic = createClinic;
exports.getClinicById = getClinicById;
exports.getAllClinics = getAllClinics;
exports.updateClinic = updateClinic;
exports.deleteClinic = deleteClinic;