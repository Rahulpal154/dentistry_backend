const { Procedure } = require('../models');
const procedureService = require('../services/procedureService');
const responseHandler = require('../utils/responseHandler');
const errorHandler = require('../utils/errorHandler');

/**
 * Create a new procedure
 * POST /procedures
 */
const createProcedure = async (req, res, next) => {
  try {
    const { name, procedure_time } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return responseHandler.error(res, 'Procedure name is required', 400);
    }

    const procedure = await procedureService.createProcedure({
      name: name.trim(),
      procedure_time: procedure_time || null
    });

    responseHandler.success(res, procedure, 'Procedure created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all procedures with pagination
 * GET /procedures?page=1&limit=10
 */
const getAllProcedures = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    const result = await procedureService.getAllProcedures({
      page: parseInt(page),
      limit: parseInt(limit),
      search: search ? search.trim() : null
    });

    responseHandler.success(res, result, 'Procedures retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get a procedure by ID
 * GET /procedures/:procedureId
 */
const getProcedureById = async (req, res, next) => {
  try {
    const { procedureId } = req.params;

    if (!procedureId || isNaN(procedureId)) {
      return responseHandler.error(res, 'Invalid procedure ID', 400);
    }

    const procedure = await procedureService.getProcedureById(procedureId);

    if (!procedure) {
      return responseHandler.error(res, 'Procedure not found', 404);
    }

    responseHandler.success(res, procedure, 'Procedure retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update a procedure
 * PUT /procedures/:procedureId
 */
const updateProcedure = async (req, res, next) => {
  try {
    const { procedureId } = req.params;
    const { name, procedure_time } = req.body;

    if (!procedureId || isNaN(procedureId)) {
      return responseHandler.error(res, 'Invalid procedure ID', 400);
    }

    // Check if procedure exists
    const existingProcedure = await procedureService.getProcedureById(procedureId);
    if (!existingProcedure) {
      return responseHandler.error(res, 'Procedure not found', 404);
    }

    // Validate at least one field is provided
    if ((!name || name.trim() === '') && procedure_time === undefined) {
      return responseHandler.error(res, 'At least one field (name or procedure_time) must be provided', 400);
    }

    const updateData = {};
    if (name && name.trim() !== '') updateData.name = name.trim();
    if (procedure_time !== undefined) updateData.procedure_time = procedure_time;

    const updatedProcedure = await procedureService.updateProcedure(procedureId, updateData);

    responseHandler.success(res, updatedProcedure, 'Procedure updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a procedure
 * DELETE /procedures/:procedureId
 */
const deleteProcedure = async (req, res, next) => {
  try {
    const { procedureId } = req.params;

    if (!procedureId || isNaN(procedureId)) {
      return responseHandler.error(res, 'Invalid procedure ID', 400);
    }

    // Check if procedure exists
    const existingProcedure = await procedureService.getProcedureById(procedureId);
    if (!existingProcedure) {
      return responseHandler.error(res, 'Procedure not found', 404);
    }

    await procedureService.deleteProcedure(procedureId);

    responseHandler.success(res, null, 'Procedure deleted successfully', 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProcedure,
  getAllProcedures,
  getProcedureById,
  updateProcedure,
  deleteProcedure
};