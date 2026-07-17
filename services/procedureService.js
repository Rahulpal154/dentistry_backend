const { Procedure } = require('../models');
const { Op } = require('sequelize');

/**
 * Create a new procedure
 */
const createProcedure = async (data) => {
  try {
    // Check if procedure with same name already exists
    const existing = await Procedure.findOne({
      where: { name: data.name }
    });

    if (existing) {
    //   throw new Error('Procedure with this name already exists');
        const err = new Error("Procedure with this name already exists");
        err.status = 400;
        throw err;
    }

    const procedure = await Procedure.create({
      name: data.name,
      procedure_time: data.procedure_time || null,
      created_on: Date.now(),
      updated_on: Date.now()
    });

    return procedure;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all procedures with pagination and search
 */
const getAllProcedures = async (options = {}) => {
  try {
    const { page = 1, limit = 10, search = null } = options;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where.name = {
        [Op.like]: `%${search}%`
      };
    }

    const { count, rows } = await Procedure.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_on', 'DESC']]
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Get a procedure by ID
 */
const getProcedureById = async (procedureId) => {
  try {
    const procedure = await Procedure.findByPk(procedureId);
    return procedure;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a procedure
 */
const updateProcedure = async (procedureId, data) => {
  try {
    const procedure = await Procedure.findByPk(procedureId);

    if (!procedure) {
      throw new Error('Procedure not found');
    }

    // If updating name, check for duplicates
    if (data.name && data.name !== procedure.name) {
      const existing = await Procedure.findOne({
        where: { name: data.name }
      });
      if (existing) {
        throw new Error('Procedure with this name already exists');
      }
    }

    await procedure.update({
      ...data,
      updated_on: Date.now()
    });

    return procedure;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a procedure
 */
const deleteProcedure = async (procedureId) => {
  try {
    const procedure = await Procedure.findByPk(procedureId);

    if (!procedure) {
      throw new Error('Procedure not found');
    }

    await procedure.destroy();
    return true;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createProcedure,
  getAllProcedures,
  getProcedureById,
  updateProcedure,
  deleteProcedure
};