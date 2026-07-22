/**
 * Procedure Controller
 * All validation is handled in routes
 * This controller only handles business logic
 */

const { matchedData } = require('express-validator');
const { handleValidationErrors } = require('../utils/helper');
const { sendSuccess, sendError, sendAPIError } = require('../utils/responseStatus');
const procedureService = require('../services/procedureService');

/**
 * Create a new procedure
 * POST /api/v1/procedures
 */
const createProcedure = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const data = matchedData(req);

    const procedure = await procedureService.createProcedure(data, req.decodedToken.staff_id);
    return sendSuccess(res, 'Procedure created successfully', procedure, 201);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Get procedure by ID
 * GET /api/v1/procedures/:procedure_id
 */
const getProcedureById = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { procedure_id } = matchedData(req);

    const procedure = await procedureService.getProcedureById(procedure_id, req.decodedToken.staff_id);
    if (!procedure) {
      return sendAPIError(res, 404, 'Procedure not found');
    }

    return sendSuccess(res, 'Procedure fetched successfully', procedure);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Get all procedures
 * GET /api/v1/procedures
 */
const getAllProcedures = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { search, page, limit } = matchedData(req);

    const procedures = await procedureService.getAllProcedures({
      page: page || 1,
      limit: limit || 10,
      search: search || null
    }, req.decodedToken.staff_id);

    return sendSuccess(res, 'Procedures fetched successfully', procedures);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Update procedure
 * PUT /api/v1/procedures/:procedure_id
 */
const updateProcedure = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { procedure_id, ...updateData } = matchedData(req);

    const procedure = await procedureService.updateProcedure(procedure_id, updateData, req.decodedToken.staff_id);
    if (!procedure) {
      return sendAPIError(res, 404, 'Procedure not found');
    }

    return sendSuccess(res, 'Procedure updated successfully', procedure);
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

/**
 * Delete procedure
 * DELETE /api/v1/procedures/:procedure_id
 */
const deleteProcedure = async (req, res) => {
  try {
    if (handleValidationErrors(req, res)) return;
    const { procedure_id } = matchedData(req);

    const result = await procedureService.deleteProcedure(procedure_id, req.decodedToken.staff_id);
    if (!result) {
      return sendAPIError(res, 404, 'Procedure not found');
    }

    return sendSuccess(res, 'Procedure deleted successfully');
  } catch (error) {
    console.log(error);
    if (error.status) {
      return sendAPIError(res, error.status, error.message);
    }
    return sendError(res);
  }
};

exports.createProcedure = createProcedure;
exports.getProcedureById = getProcedureById;
exports.getAllProcedures = getAllProcedures;
exports.updateProcedure = updateProcedure;
exports.deleteProcedure = deleteProcedure;