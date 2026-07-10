const express = require('express');
const patientController = require('../../Controllers/patientController');
const router = express.Router();
const auth = require('../../middleware/token');
const { check } = require('express-validator');
const { isMinor, isValidPhoneNumber, NAME_REGEX } = require('../../utils/patientHelpers');

const GENDER_VALUES = ['male', 'female', 'prefer_not_to_say'];

// shared by create and update, which take an identical patient profile body
const patientBodyValidationRules = [
    check('first_name')
        .trim()
        .notEmpty().withMessage('First name is required')
        .isLength({ max: 50 }).withMessage('First name must not exceed 50 characters')
        .matches(NAME_REGEX).withMessage('First name must contain alphabetic characters only'),
    check('last_name')
        .optional({ nullable: true })
        .trim()
        .isLength({ max: 50 }).withMessage('Last name must not exceed 50 characters')
        .matches(NAME_REGEX).withMessage('Last name must contain alphabetic characters only'),
    check('dob')
        .notEmpty().withMessage('Date of birth is required')
        .isInt({ min: 0 }).withMessage('dob must be a valid timestamp in milliseconds')
        .toInt()
        .custom((value) => {
            if (value > Date.now()) {
                throw new Error('Date of birth cannot be in the future');
            }
            return true;
        }),
    check('gender')
        .notEmpty().withMessage('Gender is required')
        .isIn(GENDER_VALUES).withMessage(`gender must be one of ${GENDER_VALUES.join(', ')}`),
    check('phone_number')
        .if((_, { req }) => !isMinor(req.body.dob))
        .notEmpty().withMessage('Phone number is required'),
    check('phone_number')
        .optional({ nullable: true })
        .custom((value) => {
            if (value && !isValidPhoneNumber(value)) {
                throw new Error('Invalid phone number format');
            }
            return true;
        }),
    check('emergency_contact_name')
        .if((_, { req }) => isMinor(req.body.dob))
        .notEmpty().withMessage('Guardian name is required'),
    check('emergency_contact_name')
        .optional({ nullable: true })
        .trim()
        .isLength({ max: 50 }).withMessage('Guardian name must not exceed 50 characters')
        .matches(NAME_REGEX).withMessage('Guardian name must contain alphabetic characters only'),
    check('emergency_contact_relationship_id')
        .if((_, { req }) => isMinor(req.body.dob))
        .notEmpty().withMessage('Relationship is required'),
    check('emergency_contact_relationship_id')
        .optional({ nullable: true })
        .isInt({ min: 1 }).withMessage('emergency_contact_relationship_id must be a valid id')
        .toInt(),
    check('emergency_contact_phone_number')
        .if((_, { req }) => isMinor(req.body.dob))
        .notEmpty().withMessage('Guardian phone number is required'),
    check('emergency_contact_phone_number')
        .optional({ nullable: true })
        .custom((value) => {
            if (value && !isValidPhoneNumber(value)) {
                throw new Error('Invalid phone number format');
            }
            return true;
        })
];

/**
 * @swagger
 * /patients:
 *   post:
 *     summary: create patient
 *     description: Creates a new patient profile
 *     tags:
 *       - Patients
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - dob
 *               - gender
 *             properties:
 *               first_name:
 *                 type: string
 *                 maxLength: 50
 *                 example: John
 *               last_name:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 50
 *                 example: Doe
 *               phone_number:
 *                 type: string
 *                 nullable: true
 *                 description: Required unless the patient is under 18 (based on dob). Must include country code, e.g. +91 followed by exactly 10 digits for India
 *                 example: "+919876543210"
 *               dob:
 *                 type: integer
 *                 format: int64
 *                 description: Timestamp in milliseconds; cannot be in the future
 *                 example: 788947200000
 *               gender:
 *                 type: string
 *                 enum: [male, female, prefer_not_to_say]
 *                 example: male
 *               emergency_contact_name:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 50
 *                 description: Guardian name; required if the patient is under 18 (based on dob)
 *                 example: Ram
 *               emergency_contact_phone_number:
 *                 type: string
 *                 nullable: true
 *                 description: Guardian phone number; required if the patient is under 18 (based on dob)
 *                 example: "+919876543211"
 *               emergency_contact_relationship_id:
 *                 type: integer
 *                 nullable: true
 *                 description: >
 *                   References relationship_master.relationship_id. Required if the patient is under 18 (based on dob),
 *                   in which case it is restricted to Parent, Guardian, or Other.
 *                 example: 2
 *     responses:
 *       201:
 *         description: Patient created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 1
 *                 message:
 *                   type: string
 *                   example: Patient created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     patient_id:
 *                       type: number
 *                       example: 101
 *       400:
 *         $ref: '#/components/responses/400'
 *       401:
 *         $ref: '#/components/responses/401'
 *       403:
 *         $ref: '#/components/responses/403'
 *       500:
 *         $ref: '#/components/responses/500'
 */
router.get("/", auth, [
    check('search').optional({ nullable: true }).isString().trim(),
    check('page').optional({ nullable: true }).isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
    check('limit').optional({ nullable: true }).isInt({ min: 1 }).withMessage('limit must be a positive integer').toInt()
], patientController.getPatients);


/**
 * @swagger
 * /patients:
 *   get:
 *     summary: list patients
 *     description: >
 *       Returns a paginated list of patients sorted by most recently updated first.
 *       Supports fuzzy search on patient name and substring match on phone number.
 *     tags:
 *       - Patients
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Fuzzy search on patient name; exact substring match on phone number
 *         example: sarah
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 50
 *         example: 50
 *     responses:
 *       200:
 *         description: Patients fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 1
 *                 message:
 *                   type: string
 *                   example: Patients fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       example: 120
 *                     page:
 *                       type: number
 *                       example: 1
 *                     limit:
 *                       type: number
 *                       example: 50
 *                     patients:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           patient_id:
 *                             type: number
 *                             example: 101
 *                           first_name:
 *                             type: string
 *                             example: Sarah
 *                           last_name:
 *                             type: string
 *                             nullable: true
 *                             example: Mitchell
 *                           gender:
 *                             type: string
 *                             enum: [male, female, prefer_not_to_say]
 *                             example: female
 *                           phone_number:
 *                             type: string
 *                             nullable: true
 *                             example: "+919876543210"
 *                           emergency_contact_phone_number:
 *                             type: string
 *                             nullable: true
 *                             description: Guardian/emergency contact phone; also searched via the search query param
 *                             example: "+919812345678"
 *                           created_on:
 *                             type: integer
 *                             format: int64
 *                             description: Registration date, for display when last_visit is null
 *                             example: 1735689600000
 *                           last_visit:
 *                             type: integer
 *                             format: int64
 *                             nullable: true
 *                             description: null if the patient has no appointments
 *                             example: 1748390400000
 *       400:
 *         $ref: '#/components/responses/400'
 *       401:
 *         $ref: '#/components/responses/401'
 *       403:
 *         $ref: '#/components/responses/403'
 *       500:
 *         $ref: '#/components/responses/500'
 */

router.post("/", auth, patientBodyValidationRules, patientController.createPatient);

/**
 * @swagger
 * /patients/{id}:
 *   put:
 *     summary: update patient
 *     description: Updates an existing patient profile
 *     tags:
 *       - Patients
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 101
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - dob
 *               - gender
 *             properties:
 *               first_name:
 *                 type: string
 *                 maxLength: 50
 *                 example: John
 *               last_name:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 50
 *                 example: Doe
 *               phone_number:
 *                 type: string
 *                 nullable: true
 *                 description: Required unless the patient is under 18 (based on dob). Must include country code, e.g. +91 followed by exactly 10 digits for India
 *                 example: "+919876543210"
 *               dob:
 *                 type: integer
 *                 format: int64
 *                 example: 1672531200000
 *               gender:
 *                 type: string
 *                 enum: [male, female, prefer_not_to_say]
 *                 example: male
 *               emergency_contact_name:
 *                 type: string
 *                 nullable: true
 *                 example: Ram
 *               emergency_contact_phone_number:
 *                 type: string
 *                 nullable: true
 *                 example: "+91352353252"
 *               emergency_contact_relationship_id:
 *                 type: integer
 *                 nullable: true
 *                 description: References relationship_master.relationship_id
 *                 example: 2
 *     responses:
 *       200:
 *         description: Patient updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 1
 *                 message:
 *                   type: string
 *                   example: Patient updated successfully
 *       400:
 *         $ref: '#/components/responses/400'
 *       401:
 *         $ref: '#/components/responses/401'
 *       403:
 *         $ref: '#/components/responses/403'
 *       404:
 *         description: Patient not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 0
 *                 message:
 *                   type: string
 *                   example: Patient not found
 *       500:
 *         $ref: '#/components/responses/500'
 */
router.put("/:id", auth, [
    check('id').isInt({ min: 1 }).withMessage('id must be a valid patient id').toInt(),
    ...patientBodyValidationRules
], patientController.updatePatient);

/**
 * @swagger
 * /patients/{id}:
 *   get:
 *     summary: get patient details
 *     description: Retrieves details of a specific patient profile based on patient_id
 *     tags:
 *       - Patients
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 101
 *     responses:
 *       200:
 *         description: Profile fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 1
 *                 message:
 *                   type: string
 *                   example: Profile fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     first_name:
 *                       type: string
 *                       example: John
 *                     last_name:
 *                       type: string
 *                       nullable: true
 *                       example: Doe
 *                     phone_number:
 *                       type: string
 *                       nullable: true
 *                       example: "+91212345678"
 *                     dob:
 *                       type: integer
 *                       format: int64
 *                       example: 1672531200000
 *                     gender:
 *                       type: string
 *                       enum: [male, female, prefer_not_to_say]
 *                       example: male
 *                     emergency_contact_name:
 *                       type: string
 *                       nullable: true
 *                       example: Ram
 *                     emergency_contact_phone_number:
 *                       type: string
 *                       nullable: true
 *                       example: "+91352353252"
 *                     emergency_contact_relationship_id:
 *                       type: integer
 *                       nullable: true
 *                       description: References relationship_master.relationship_id
 *                       example: 2
 *                     emergency_contact_relationship_name:
 *                       type: string
 *                       nullable: true
 *                       example: Father
 *       400:
 *         $ref: '#/components/responses/400'
 *       401:
 *         $ref: '#/components/responses/401'
 *       403:
 *         $ref: '#/components/responses/403'
 *       404:
 *         description: Patient not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: number
 *                   example: 0
 *                 message:
 *                   type: string
 *                   example: Patient not found
 *       500:
 *         $ref: '#/components/responses/500'
 */
router.get("/:id", auth, [
    check('id').isInt({ min: 1 }).withMessage('id must be a valid patient id').toInt()
], patientController.getPatientDetails);

module.exports = router;
