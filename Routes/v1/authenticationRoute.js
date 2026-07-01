const express = require('express');
let { userLogin} = require('../../Controllers/authController');
// let { validateUserEmail } = require('../../services/validation');
let { check } = require('express-validator');
const router = express.Router();


/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: login
 *     description: login
 *     tags:
 *       - Authentication
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_token:
 *                 type: string
 *                 example: eyJhbGciOiJSUzI1NiIsImtpZCI6erewrrwefsdfs
 *     responses:
 *       200:
 *         description: successfull response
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
 *                   example: Login successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6...
 *                     staff_id:
 *                       type: number
 *                       example: 1
 *                     first_name:
 *                       type: string
 *                       example: Ram
 *                     last_name:
 *                       type: string
 *                       example: Sharma
 *                     role_id:
 *                       type: number
 *                       example: 2
 *                     role_name:
 *                       type: string
 *                       example: Doctor
 *       400:
 *         $ref: '#/components/responses/400'
 *       401:
 *         $ref: '#/components/responses/401'
 *       403:
 *         $ref: '#/components/responses/403'
 *       500:
 *         $ref: '#/components/responses/500'
 */
router.post("/login",[
    check('id_token').notEmpty().withMessage('id_token is required'),
],userLogin)

module.exports = router;