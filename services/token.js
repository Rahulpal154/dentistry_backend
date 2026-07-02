const jwt = require('jsonwebtoken');
let { config } = require('../config/nodeConfig');


const generateStaffToken = (staff) => {
    return jwt.sign({ staff_id: staff.staff_id, role_id: staff.role_id }, config().JWT_KEY, { expiresIn: '30d' });
}

exports.generateStaffToken = generateStaffToken;