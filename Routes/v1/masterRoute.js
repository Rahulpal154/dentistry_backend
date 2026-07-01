const express = require('express');
const { getMasterData } = require('../../Controllers/masterController');
const router = express.Router();

/**
 * @swagger
 * /master/{type}:
 *   get:
 *     summary: get master data
 *     description: Returns the list of values for a whitelisted master/seeder table (e.g. role_master, relationship_master, appointment_status_master)
 *     tags:
 *       - Master
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *         example: role_master
 *     responses:
 *       200:
 *         description: successfull response
 *       400:
 *         $ref: '#/components/responses/400'
 *       500:
 *         $ref: '#/components/responses/500'
 */
router.get('/:type', getMasterData);

module.exports = router;
