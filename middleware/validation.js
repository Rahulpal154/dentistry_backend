const responseHandler = require('../utils/responseHandler');

/**
 * Validate procedure input
 */
const validateProcedure = (req, res, next) => {
  const { name, procedure_time } = req.body;

  // POST -> name is required
  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return responseHandler.error(
        res,
        'Procedure name is required and must be a non-empty string',
        400
      );
    }
  }

  // PUT -> validate name only if provided
  if (req.method === 'PUT' && name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return responseHandler.error(
        res,
        'Procedure name must be a non-empty string',
        400
      );
    }
  }

  // Length check
  if (name && name.length > 255) {
    return responseHandler.error(
      res,
      'Procedure name must not exceed 255 characters',
      400
    );
  }

  // procedure_time validation
  if (procedure_time !== undefined && procedure_time !== null) {
    if (!Number.isInteger(procedure_time) || procedure_time < 1) {
      return responseHandler.error(
        res,
        'Procedure time must be a positive integer or null',
        400
      );
    }
  }

  next();
};

/**
 * Validate clinic input
 */
const validateClinic = (req, res, next) => {
  const { name, map_url, default_appointment_duration } = req.body;

  // For POST requests, name is required
  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return responseHandler.error(res, 'Clinic name is required and must be a non-empty string', 400);
    }
  }

  // If name is provided in PUT request
  if (req.method === 'PUT' && name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return responseHandler.error(res, 'Clinic name must be a non-empty string', 400);
    }
  }

  // Name length validation
  if (name && name.length > 255) {
    return responseHandler.error(res, 'Clinic name must not exceed 255 characters', 400);
  }

  // map_url validation (must be valid URL if provided)
  if (map_url !== undefined && map_url !== null) {
    if (typeof map_url !== 'string') {
      return responseHandler.error(res, 'Map URL must be a string', 400);
    }
    // Basic URL validation
    if (map_url && !isValidUrl(map_url)) {
      return responseHandler.error(res, 'Map URL must be a valid URL', 400);
    }
  }

  // default_appointment_duration validation
  if (default_appointment_duration !== undefined) {
    if (!Number.isInteger(default_appointment_duration) || default_appointment_duration < 1) {
      return responseHandler.error(
        res,
        'Default appointment duration must be a positive integer (in minutes)',
        400
      );
    }
    if (default_appointment_duration > 480) {
      return responseHandler.error(res, 'Default appointment duration cannot exceed 480 minutes (8 hours)', 400);
    }
  }

  next();
};

/**
 * Helper function to validate URL
 */
const isValidUrl = (urlString) => {
  try {
    new URL(urlString);
    return true;
  } catch (e) {
    return false;
  }
};

module.exports = {
  validateProcedure,
  validateClinic
};