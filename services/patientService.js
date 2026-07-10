const Fuse = require('fuse.js');
const models = require('../models/index');
const { createTableEntry, getTableDetails, updateTableEntry } = require('../utils/dbQueries');
const { isMinor, MINOR_ALLOWED_RELATIONSHIP_NAMES } = require('../utils/patientHelpers');

const DEFAULT_LIMIT = 50;
const NAME_FUZZY_THRESHOLD = 0.3;
const PATIENT_LIST_ATTRIBUTES = ['patient_id', 'first_name', 'last_name', 'gender', 'phone_number', 'emergency_contact_phone_number', 'created_on'];


const getStaffClinicId = async (staff_id) => {
    const staffClinic = await getTableDetails('staff_clinic_map', { staff_id, removed_on: null }, [], ['assigned_on', 'DESC']);
    if (!staffClinic) {
        return Promise.reject({ status: 400, message: "Staff is not currently assigned to a clinic" });
    }
    return staffClinic.clinic_id;
}

const assertPhoneNumberAvailable = async (clinic_id, phone_number, excludePatientId = null) => {
    if (!phone_number) return;

    const where = { clinic_id, phone_number };
    if (excludePatientId) {
        where.patient_id = { [models.Sequelize.Op.ne]: excludePatientId };
    }
    const duplicatePatient = await models.patients.findOne({ where, raw: true });
    if (duplicatePatient) {
        return Promise.reject({ status: 400, message: "A patient with this phone number already exists in this clinic" });
    }
}

// minors are restricted to Parent/Guardian/Other for their emergency contact's relationship
const assertValidRelationship = async (relationship_id, dob) => {
    if (!relationship_id) return;

    const relationship = await getTableDetails('relationship_master', { relationship_id });
    if (!relationship) {
        return Promise.reject({ status: 400, message: "Invalid relationship" });
    }
    if (isMinor(dob) && !MINOR_ALLOWED_RELATIONSHIP_NAMES.includes(relationship.name)) {
        return Promise.reject({ status: 400, message: `Relationship must be one of ${MINOR_ALLOWED_RELATIONSHIP_NAMES.join(', ')} for minors` });
    }
}

const createPatient = async (patientData, staff_id) => {
    try {
        const {
            first_name,
            last_name,
            phone_number,
            dob,
            gender,
            emergency_contact_name,
            emergency_contact_phone_number,
            emergency_contact_relationship_id
        } = patientData;

        const clinic_id = await getStaffClinicId(staff_id);
        await assertPhoneNumberAvailable(clinic_id, phone_number);
        await assertValidRelationship(emergency_contact_relationship_id, dob);

        const patient = await createTableEntry('patients', {
            clinic_id,
            first_name,
            last_name: last_name ?? null,
            phone_number: phone_number ?? null,
            dob,
            gender,
            emergency_contact_name: emergency_contact_name ?? null,
            emergency_contact_phone_number: emergency_contact_phone_number ?? null,
            emergency_contact_relation_id: emergency_contact_relationship_id ?? null,
            created_by: staff_id,
            updated_by: staff_id
        });

        return { patient_id: patient.patient_id };
    } catch (error) {
        console.log(error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return Promise.reject({ status: 400, message: "A patient with this phone number already exists in this clinic" });
        }
        return Promise.reject(error);
    }
}



const updatePatient = async (patient_id, patientData, staff_id) => {
    try {
        const existingPatient = await getTableDetails('patients', { patient_id });
        if (!existingPatient) {
            return Promise.reject({ status: 404, message: "Patient not found" });
        }

        const {
            first_name,
            last_name,
            phone_number,
            dob,
            gender,
            emergency_contact_name,
            emergency_contact_phone_number,
            emergency_contact_relationship_id
        } = patientData;

        await assertPhoneNumberAvailable(existingPatient.clinic_id, phone_number, patient_id);
        await assertValidRelationship(emergency_contact_relationship_id, dob);

        await updateTableEntry('patients', {
            first_name,
            last_name: last_name ?? null,
            phone_number: phone_number ?? null,
            dob,
            gender,
            emergency_contact_name: emergency_contact_name ?? null,
            emergency_contact_phone_number: emergency_contact_phone_number ?? null,
            emergency_contact_relation_id: emergency_contact_relationship_id ?? null,
            updated_by: staff_id
        }, { patient_id });
    } catch (error) {
        console.log(error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return Promise.reject({ status: 400, message: "A patient with this phone number already exists in this clinic" });
        }
        return Promise.reject(error);
    }
}

const getPatientList = async (search, page, limit, staff_id) => {
    try {
        limit = limit || DEFAULT_LIMIT;
        page = page || 1;
        const offset = (page - 1) * limit;

        const clinic_id = await getStaffClinicId(staff_id);

        let total;
        let pageRows;

        if (search) {
            // no DB-level pagination here: fuzzy name matching runs in-app (fuse.js), so the
            // full candidate set has to be scored before total/page can be computed
            const allPatients = await models.patients.findAll({
                where: { clinic_id },
                attributes: PATIENT_LIST_ATTRIBUTES,
                order: [['updated_on', 'DESC']],
                raw: true
            });

            // fuse.js scores the whole pattern against each key independently
            const fuse = new Fuse(
                allPatients.map((patient) => ({ patient_id: patient.patient_id, full_name: `${patient.first_name} ${patient.last_name || ''}`.trim() })),
                { keys: ['full_name'], threshold: NAME_FUZZY_THRESHOLD, ignoreLocation: true }
            );
            const nameMatchIds = new Set(fuse.search(search).map((result) => result.item.patient_id));

            const filtered = allPatients.filter((patient) =>
                nameMatchIds.has(patient.patient_id) ||
                (patient.phone_number && patient.phone_number.includes(search)) ||
                (patient.emergency_contact_phone_number && patient.emergency_contact_phone_number.includes(search))
            );

            total = filtered.length;
            pageRows = filtered.slice(offset, offset + limit);
        } else {
            const { rows, count } = await models.patients.findAndCountAll({
                where: { clinic_id },
                attributes: PATIENT_LIST_ATTRIBUTES,
                order: [['updated_on', 'DESC']],
                limit,
                offset,
                raw: true
            });
            total = count;
            pageRows = rows;
        }

        const patients = pageRows.map((patient) => ({
            patient_id: patient.patient_id,
            first_name: patient.first_name,
            last_name: patient.last_name,
            gender: patient.gender,
            phone_number: patient.phone_number,
            emergency_contact_phone_number: patient.emergency_contact_phone_number,
            created_on: patient.created_on,
            last_visit: null
        }));

        return { total, page, limit, patients };
    } catch (error) {
        console.log(error);
        return Promise.reject(error);
    }
}

const getPatientDetails = async(patient_id)=>{
    try {
        const patient = await getTableDetails('patients', { patient_id });
        if (!patient) {
            return Promise.reject({ status: 404, message: "Patient not found" });
        }

        let emergency_contact_relationship_name = null;
        if (patient.emergency_contact_relation_id) {
            const relationship = await getTableDetails('relationship_master', { relationship_id: patient.emergency_contact_relation_id });
            emergency_contact_relationship_name = relationship ? relationship.name : null;
        }

        return {
            first_name: patient.first_name,
            last_name: patient.last_name,
            phone_number: patient.phone_number,
            dob: patient.dob,
            gender: patient.gender,
            emergency_contact_name: patient.emergency_contact_name,
            emergency_contact_phone_number: patient.emergency_contact_phone_number,
            emergency_contact_relationship_id: patient.emergency_contact_relation_id,
            emergency_contact_relationship_name
        };
    } catch (error) {
        console.log(error);
        return Promise.reject(error);
    }
}

module.exports = { createPatient, updatePatient, getPatientList, getPatientDetails };