const express = require('express');
const { body, param, query } = require('express-validator');
const authenticate = require('../../middleware/token');
const clinicController = require('../../Controllers/clinicController');

const router = express.Router();

/**
 * @swagger
 * /api/v1/clinics:
 *   post:
 *     summary: Create a new clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Clinic name
 *               map_url:
 *                 type: string
 *                 description: Map URL (optional)
 *               default_appointment_duration:
 *                 type: number
 *                 description: Default appointment duration in minutes (optional)
 *     responses:
 *       201:
 *         description: Clinic created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authenticate,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Clinic name is required')
      .isLength({ min: 1, max: 255})
      .withMessage('Name must be at least 2 characters'),
    
    body('map_url')
      .optional()
      .isURL()
      .withMessage('Invalid URL format'),
    
    body('default_appointment_duration')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Duration must be a positive integer')
  ],
  clinicController.createClinic
);

/**
 * @swagger
 * /api/v1/clinics/{clinic_id}:
 *   get:
 *     summary: Get clinic by ID
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinic_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Clinic ID
 *     responses:
 *       200:
 *         description: Clinic found
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/:clinic_id',
  authenticate,
  [
    param('clinic_id')
      .isInt({ min: 1 })
      .withMessage('Invalid clinic ID format')
      .toInt()
  ],
  clinicController.getClinicById
);

/**
 * @swagger
 * /api/v1/clinics:
 *   get:
 *     summary: Get all clinics
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of records per page
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search by clinic name
 *     responses:
 *       200:
 *         description: List of all clinics
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  authenticate,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer')
      .toInt(),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
      .toInt(),
    
    query('search')
      .optional()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Search term must not exceed 255 characters')
  ],
  clinicController.getAllClinics
);

/**
 * @swagger
 * /api/v1/clinics/{clinic_id}:
 *   put:
 *     summary: Update clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinic_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Clinic ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               map_url:
 *                 type: string
 *               default_appointment_duration:
 *                 type: number
 *     responses:
 *       200:
 *         description: Clinic updated successfully
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/:clinic_id',
  authenticate,
  [
    param('clinic_id')
      .isInt({ min: 1 })
      .withMessage('Invalid clinic ID format')
      .toInt(),
    
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Name cannot be empty')
      .isLength({ min: 1, max: 255 })
      .withMessage('Name must be at least 2 characters'),
    
    body('map_url')
      .optional()
      .isURL()
      .withMessage('Invalid URL format'),
    
    body('default_appointment_duration')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Duration must be a positive integer')
      .toInt()
  ],
  clinicController.updateClinic
);

/**
 * @swagger
 * /api/v1/clinics/{clinic_id}:
 *   delete:
 *     summary: Delete clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinic_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Clinic ID
 *     responses:
 *       200:
 *         description: Clinic deleted successfully
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.delete(
  '/:clinic_id',
  authenticate,
  [
    param('clinic_id')
      .isInt({ min: 1 })
      .withMessage('Invalid clinic ID format')
      .toInt()
  ],
  clinicController.deleteClinic
);

module.exports = router;