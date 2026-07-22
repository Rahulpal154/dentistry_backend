const { Clinic } = require('../models');
const { Op } = require('sequelize');

/**
 * Create a new clinic
 */
const createClinic = async (data) => {
  try {
    // Check if clinic with same name already exists
    const existing = await Clinic.findOne({
      where: { name: data.name }
    });

    if (existing) {
      const err = new Error("Clinic with this name already exists");
      err.status = 400;
      throw err;
    }

    const clinic = await Clinic.create({
      name: data.name,
      map_url: data.map_url || null,
      default_appointment_duration: data.default_appointment_duration || 30,
      created_on: Date.now(),
      updated_on: Date.now()
    });

    return clinic;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Get all clinics with pagination and search
 */
const getAllClinics = async (options = {}) => {
  try {
    const { page = 1, limit = 10, search = null } = options;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where.name = {
        [Op.like]: `%${search}%`
      };
    }

    const { count, rows } = await Clinic.findAndCountAll({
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
 * Get a clinic by ID
 */
const getClinicById = async (clinicId) => {
  try {
    const clinic = await Clinic.findByPk(clinicId);
    return clinic;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Update a clinic
 */
const updateClinic = async (clinicId, data) => {
  try {
    const clinic = await Clinic.findByPk(clinicId);

    if (!clinic) {
      const err = new Error("Clinic not found");
      err.status = 404;
      throw err;
    }

    // If updating name, check for duplicates
    if (data.name && data.name !== clinic.name) {
      const existing = await Clinic.findOne({
        where: { name: data.name }
      });
      if (existing) {
        const err = new Error("Clinic with this name already exists");
        err.status = 400;
        throw err;
      }
    }

    await clinic.update({
      ...data,
      updated_on: Date.now()
    });

    return clinic;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

/**
 * Delete a clinic
 */
const deleteClinic = async (clinicId) => {
  try {
    const clinic = await Clinic.findByPk(clinicId);

    if (!clinic) {
      const err = new Error("Clinic not found");
      err.status = 404;
      throw err;
    }

    await clinic.destroy();
    return true;
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      error.status = 400;
    }
    throw error;
  }
};

module.exports = {
  createClinic,
  getAllClinics,
  getClinicById,
  updateClinic,
  deleteClinic
};