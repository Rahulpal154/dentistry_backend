const express = require('express');
const router = express.Router();
const procedureController = require('../../Controllers/procedureController');
const authMiddleware = require('../../middleware/auth');
const validationMiddleware = require('../../middleware/validation');

/**
 * @swagger
 * /procedures:
 *   post:
 *     summary: Create a new procedure
 *     tags: [Procedures]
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
 *                 example: "Root Canal Treatment"
 *               procedure_time:
 *                 type: integer
 *                 nullable: true
 *                 example: 60
 *     responses:
 *       201:
 *         description: Procedure created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authMiddleware.verifyToken,
  validationMiddleware.validateProcedure,
  procedureController.createProcedure
);

/**
 * @swagger
 * /procedures:
 *   get:
 *     summary: Get all procedures
 *     tags: [Procedures]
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
 *         description: List of procedures
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  authMiddleware.verifyToken,
  procedureController.getAllProcedures
);

/**
 * @swagger
 * /procedures/{procedureId}:
 *   get:
 *     summary: Get procedure details by ID
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedureId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Procedure details
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/:procedureId',
  authMiddleware.verifyToken,
  procedureController.getProcedureById
);

/**
 * @swagger
 * /procedures/{procedureId}:
 *   put:
 *     summary: Update a procedure
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedureId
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
 *               procedure_time:
 *                 type: integer
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Procedure updated successfully
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/:procedureId',
  authMiddleware.verifyToken,
  validationMiddleware.validateProcedure,
  procedureController.updateProcedure
);

/**
 * @swagger
 * /procedures/{procedureId}:
 *   delete:
 *     summary: Delete a procedure
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedureId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Procedure deleted successfully
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.delete(
  '/:procedureId',
  authMiddleware.verifyToken,
  procedureController.deleteProcedure
);

module.exports = router;