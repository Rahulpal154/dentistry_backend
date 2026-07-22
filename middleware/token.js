let router = require('express').Router();
let jwt = require('jsonwebtoken');
let { config } = require('../config/nodeConfig');

router.use(async function (req, res, next) {
    if (req.method === 'OPTIONS') {
        return next();
    }
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            // return res.status(403).send({ status: 0, message: 'No token provided' });
            return res.status(401).send({ status: 0, success: false, message: 'No token provided' });
        }

        const secretKey = config().JWT_KEY;
        req.decodedToken = jwt.verify(token, secretKey);
        next();
    }
    catch (err) {
        if (err.name === 'TokenExpiredError') {
            // return res.status(401).json({ status: 0, message: 'Session expired' });
            return res.status(401).json({ status: 0, success: false, message: 'Session expired' });
        }
        // return res.status(401).json({ status: 0, message: 'Invalid token' });
        return res.status(401).json({ status: 0, success: false, message: 'Invalid token' });
    }
});

module.exports = router;