const { Clinic } = require('../models');
const clinicService = require('../services/clinicService');
const responseHandler = require('../utils/responseHandler');
const errorHandler = require('../utils/errorHandler');

/**
 * Create a new clinic
 * POST /clinics
 */
const createClinic = async (req, res, next) => {
  try {
    const { name, map_url, default_appointment_duration } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return responseHandler.error(res, 'Clinic name is required', 400);
    }

    const clinic = await clinicService.createClinic({
      name: name.trim(),
      map_url: map_url || null,
      default_appointment_duration: default_appointment_duration || 30
    });

    responseHandler.success(res, clinic, 'Clinic created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get clinic details
 * GET /clinics/:clinicId
 */
const getClinicById = async (req, res, next) => {
  try {
    const { clinicId } = req.params;

    if (!clinicId || isNaN(clinicId)) {
      return responseHandler.error(res, 'Invalid clinic ID', 400);
    }

    const clinic = await clinicService.getClinicById(clinicId);

    if (!clinic) {
      return responseHandler.error(res, 'Clinic not found', 404);
    }

    responseHandler.success(res, clinic, 'Clinic retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get all clinics with pagination
 * GET /clinics?page=1&limit=10
 */
const getAllClinics = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    const result = await clinicService.getAllClinics({
      page: parseInt(page),
      limit: parseInt(limit),
      search: search ? search.trim() : null
    });

    responseHandler.success(res, result, 'Clinics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update a clinic
 * PUT /clinics/:clinicId
 */
const updateClinic = async (req, res, next) => {
  try {
    const { clinicId } = req.params;
    const { name, map_url, default_appointment_duration } = req.body;

    if (!clinicId || isNaN(clinicId)) {
      return responseHandler.error(res, 'Invalid clinic ID', 400);
    }

    // Check if clinic exists
    const existingClinic = await clinicService.getClinicById(clinicId);
    if (!existingClinic) {
      return responseHandler.error(res, 'Clinic not found', 404);
    }

    // Validate at least one field is provided
    if (
      (!name || name.trim() === '') &&
      map_url === undefined &&
      default_appointment_duration === undefined
    ) {
      return responseHandler.error(
        res,
        'At least one field (name, map_url, or default_appointment_duration) must be provided',
        400
      );
    }

    const updateData = {};
    if (name && name.trim() !== '') updateData.name = name.trim();
    if (map_url !== undefined) updateData.map_url = map_url;
    if (default_appointment_duration !== undefined) {
      if (default_appointment_duration < 1) {
        return responseHandler.error(
          res,
          'Default appointment duration must be at least 1 minute',
          400
        );
      }
      updateData.default_appointment_duration = default_appointment_duration;
    }

    const updatedClinic = await clinicService.updateClinic(clinicId, updateData);

    responseHandler.success(res, updatedClinic, 'Clinic updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a clinic
 * DELETE /clinics/:clinicId
 */
const deleteClinic = async (req, res, next) => {
  try {
    const { clinicId } = req.params;

    if (!clinicId || isNaN(clinicId)) {
      return responseHandler.error(res, 'Invalid clinic ID', 400);
    }

    // Check if clinic exists
    const existingClinic = await clinicService.getClinicById(clinicId);
    if (!existingClinic) {
      return responseHandler.error(res, 'Clinic not found', 404);
    }

    await clinicService.deleteClinic(clinicId);

    responseHandler.success(res, null, 'Clinic deleted successfully', 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createClinic,
  getClinicById,
  getAllClinics,
  updateClinic,
  deleteClinic
};