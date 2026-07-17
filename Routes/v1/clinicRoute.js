const express = require('express');
const router = express.Router();
const clinicController = require('../../Controllers/clinicController');
const authMiddleware = require('../../middleware/auth');
const validationMiddleware = require('../../middleware/validation');

/**
 * @swagger
 * /clinics:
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
 *                 example: "Downtown Dental Clinic"
 *               map_url:
 *                 type: string
 *                 nullable: true
 *                 example: "https://maps.google.com/..."
 *               default_appointment_duration:
 *                 type: integer
 *                 example: 30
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
  authMiddleware.verifyToken,
  validationMiddleware.validateClinic,
  clinicController.createClinic
);

/**
 * @swagger
 * /clinics:
 *   get:
 *     summary: Get all clinics
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         example: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of clinics
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  authMiddleware.verifyToken,
  clinicController.getAllClinics
);

/**
 * @swagger
 * /clinics/{clinicId}:
 *   get:
 *     summary: Get clinic details by ID
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinicId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Clinic details
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/:clinicId',
  authMiddleware.verifyToken,
  clinicController.getClinicById
);

/**
 * @swagger
 * /clinics/{clinicId}:
 *   put:
 *     summary: Update a clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinicId
 *         required: true
 *         schema:
 *           type: integer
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
 *                 nullable: true
 *               default_appointment_duration:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Clinic updated successfully
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/:clinicId',
  authMiddleware.verifyToken,
  validationMiddleware.validateClinic,
  clinicController.updateClinic
);

/**
 * @swagger
 * /clinics/{clinicId}:
 *   delete:
 *     summary: Delete a clinic
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clinicId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Clinic deleted successfully
 *       404:
 *         description: Clinic not found
 *       401:
 *         description: Unauthorized
 */
router.delete(
  '/:clinicId',
  authMiddleware.verifyToken,
  clinicController.deleteClinic
);

module.exports = router;