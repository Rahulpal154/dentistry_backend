const { admin, getFirebaseApp } = require('../utils/firebase');
const { getTableDetails, updateTableEntry } = require('../utils/dbQueries');
const { generateStaffToken } = require('./token');

const userLoginService = async (id_token) => {
    try {
        let decodedToken;
        try {
            decodedToken = await admin.auth(getFirebaseApp()).verifyIdToken(id_token);
        } catch (err) {
            return Promise.reject({status: 401, message: "'Invalid or expired token"})
        }

        const { uid: firebase_uid, phone_number } = decodedToken;

        const staff = await getTableDetails('staff', { phone_number });
        if (!staff) {
            return Promise.reject({status: 403, message: "Phone not registered"})
        }

        const staffCredentials = await getTableDetails('staff_credentials', { staff_id: staff.staff_id });
        if (!staffCredentials) {
            return Promise.reject({status: 403, message: "Phone not registered"})
        }

        if (!staffCredentials.firebase_uid) {
            await updateTableEntry('staff_credentials', { firebase_uid, is_verified: true }, { staff_id: staff.staff_id });
        }

        const role = await getTableDetails('role_master', { role_id: staff.role_id });

        const token = generateStaffToken(staff);

        return {
            token,
            staff_id: staff.staff_id,
            first_name: staff.first_name,
            last_name: staff.last_name,
            role_id: staff.role_id,
            role_name: role?.name
        };
    } catch (error) {
        console.log(error);
        return Promise.reject(error);
    }
}

module.exports = {userLoginService}
