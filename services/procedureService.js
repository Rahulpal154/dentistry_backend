const { Procedure, Clinic, StaffClinicMap } = require('../models');
const { Op } = require('sequelize');

/**
 * Create a new procedure for a clinic
 */
const createProcedure = async (data, staffId) => {
  try {
    // Get user's clinic from staff_clinic_map
    const staffClinic = await StaffClinicMap.findOne({
      where: { staff_id: staffId }
    });

    if (!staffClinic) {
      const err = new Error("Staff not associated with any clinic");
      err.status = 403;
      throw err;
    }

    const clinicId = staffClinic.clinic_id;

    // Check if procedure with same name already exists in this clinic only
    const existing = await Procedure.findOne({
      where: { 
        clinic_id: clinicId,
        name: data.name 
      }
    });

    if (existing) {
      const err = new Error("Procedure with this name already exists in your clinic");
      err.status = 400;
      throw err;
    }

    if (
      data.procedure_time !== undefined &&
      data.procedure_time !== null &&
      data.procedure_time < 0
    ) {
      const err = new Error("Procedure time cannot be negative");
      err.status = 400;
      throw err;
    }

    const procedure = await Procedure.create({
      clinic_id: clinicId,
      name: data.name,
      procedure_time: data.procedure_time ?? null,
      created_on: Date.now(),
      updated_on: Date.now()
    });

    return procedure;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Get all procedures for user's clinic with pagination and search
 */
const getAllProcedures = async (options = {}, staffId) => {
  try {
    const { page = 1, limit = 10, search = null } = options;
    const offset = (page - 1) * limit;

    // Get user's clinic
    const staffClinic = await StaffClinicMap.findOne({
      where: { staff_id: staffId }
    });

    if (!staffClinic) {
      const err = new Error("Staff not associated with any clinic");
      err.status = 403;
      throw err;
    }

    const clinicId = staffClinic.clinic_id;

    const where = {
      clinic_id: clinicId
    };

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
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Get a procedure by ID (must belong to user's clinic)
 */
const getProcedureById = async (procedureId, staffId) => {
  try {
    // Get user's clinic
    const staffClinic = await StaffClinicMap.findOne({
      where: { staff_id: staffId }
    });

    if (!staffClinic) {
      const err = new Error("Staff not associated with any clinic");
      err.status = 403;
      throw err;
    }

    const procedure = await Procedure.findOne({
      where: {
        procedure_id: procedureId,
        clinic_id: staffClinic.clinic_id
      }
    });

    return procedure;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Update a procedure (must belong to user's clinic)
 */
const updateProcedure = async (procedureId, data, staffId) => {
  try {
    // Get user's clinic
    const staffClinic = await StaffClinicMap.findOne({
      where: { staff_id: staffId }
    });

    if (!staffClinic) {
      const err = new Error("Staff not associated with any clinic");
      err.status = 403;
      throw err;
    }

    const clinicId = staffClinic.clinic_id;

    const procedure = await Procedure.findOne({
      where: {
        procedure_id: procedureId,
        clinic_id: clinicId
      }
    });

    if (!procedure) {
      const err = new Error("Procedure not found");
      err.status = 404;
      throw err;
    }

    // If updating name, check for duplicates only within same clinic
    if (data.name && data.name !== procedure.name) {
      const existing = await Procedure.findOne({
        where: {
          clinic_id: clinicId,
          name: data.name
        }
      });
      if (existing) {
        const err = new Error("Procedure with this name already exists in your clinic");
        err.status = 400;
        throw err;
      }
    }

    if (
      data.procedure_time !== undefined &&
      data.procedure_time !== null &&
      data.procedure_time < 0
    ) {
      const err = new Error("Procedure time cannot be negative");
      err.status = 400;
      throw err;
    }

    await procedure.update({
      ...data,
      updated_on: Date.now()
    });

    return procedure;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Delete a procedure (must belong to user's clinic)
 */
const deleteProcedure = async (procedureId, staffId) => {
  try {
    // Get user's clinic
    const staffClinic = await StaffClinicMap.findOne({
      where: { staff_id: staffId }
    });

    if (!staffClinic) {
      const err = new Error("Staff not associated with any clinic");
      err.status = 403;
      throw err;
    }

    const procedure = await Procedure.findOne({
      where: {
        procedure_id: procedureId,
        clinic_id: staffClinic.clinic_id
      }
    });

    if (!procedure) {
      const err = new Error("Procedure not found");
      err.status = 404;
      throw err;
    }

    await procedure.destroy();
    return true;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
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
