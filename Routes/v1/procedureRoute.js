const express = require('express');
const { body, param, query } = require('express-validator');
const authenticate = require('../../middleware/token');
const procedureController = require('../../Controllers/procedureController');

const router = express.Router();

/**
 * @swagger
 * /api/v1/procedures:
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
 *                 description: Procedure name
 *               procedure_time:
 *                 type: integer
 *                 description: procedure time in minutes (optional)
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
  authenticate,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Procedure name is required')
      .isLength({ min: 2 })
      .withMessage('Name must be at least 2 characters'),
    
    body('procedure_time')
      .optional({ nullable: true })
      .isInt()
      .withMessage('Procedure time must be an integer')
      .toInt()
  ],
  procedureController.createProcedure
);

/**
 * @swagger
 * /api/v1/procedures/{procedure_id}:
 *   get:
 *     summary: Get procedure by ID
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedure_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Procedure ID
 *     responses:
 *       200:
 *         description: Procedure found
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/:procedure_id',
  authenticate,
  [
    param('procedure_id')
      .isInt({ min: 1 })
      .withMessage('Invalid procedure ID format')
      .toInt()
  ],
  procedureController.getProcedureById
);

/**
 * @swagger
 * /api/v1/procedures:
 *   get:
 *     summary: Get all procedures for logged-in user's clinic
 *     tags: [Procedures]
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
 *         description: Search by procedure name
 *     responses:
 *       200:
 *         description: List of procedures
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
  procedureController.getAllProcedures
);

/**
 * @swagger
 * /api/v1/procedures/{procedure_id}:
 *   put:
 *     summary: Update procedure
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedure_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Procedure ID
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
 *     responses:
 *       200:
 *         description: Procedure updated successfully
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/:procedure_id',
  authenticate,
  [
    param('procedure_id')
      .isInt({ min: 1 })
      .withMessage('Invalid procedure ID format')
      .toInt(),
    
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Name cannot be empty')
      .isLength({ min: 2 })
      .withMessage('Name must be at least 2 characters'),
    
    body('procedure_time')
      .optional({ nullable: true })
      .isInt()
      .withMessage('Procedure time must be an integer')
      .toInt()
  ],
  procedureController.updateProcedure
);

/**
 * @swagger
 * /api/v1/procedures/{procedure_id}:
 *   delete:
 *     summary: Delete procedure
 *     tags: [Procedures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: procedure_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Procedure ID
 *     responses:
 *       200:
 *         description: Procedure deleted successfully
 *       404:
 *         description: Procedure not found
 *       401:
 *         description: Unauthorized
 */
router.delete(
  '/:procedure_id',
  authenticate,
  [
    param('procedure_id')
      .isInt({ min: 1 })
      .withMessage('Invalid procedure ID format')
      .toInt()
  ],
  procedureController.deleteProcedure
);

module.exports = router;