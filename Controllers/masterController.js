const { getTableList } = require('../utils/dbQueries');
const { sendSuccess, sendAPIError, sendError } = require('../utils/responseStatus');
const MASTER_CONFIG = require('../utils/masterConfig');

// returns data for a single whitelisted master type, e.g. /master/role_master
const getMasterData = async (req, res) => {
    try {
        const { type } = req.params;
        if (!MASTER_CONFIG[type]) {
            return sendAPIError(res, 400, `Invalid master type: ${type}`);
        }

        const { model, order } = MASTER_CONFIG[type];
        const data = await getTableList(model, {}, {}, [], [order, 'ASC']);

        return sendSuccess(res, 'Master data fetched successfully', data);
    } catch (error) {
        console.log(error);
        return sendError(res);
    }
};

module.exports = { getMasterData };
