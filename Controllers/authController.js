const { matchedData } = require("express-validator");
const model = require('../models/index');
const {handleValidationErrors} = require('../utils/helper')
const {getTableDetails} = require('../utils/dbQueries');
const {sendAPIError,sendSuccess, sendError} = require('../utils/responseStatus');
const {userLoginService} = require("../services/authService");

// function for staff login via Firebase phone auth id_token
const userLogin = async (req, res) => {
    try{
        if (handleValidationErrors(req, res)) return;
        const {id_token} = matchedData(req);

        const data = await userLoginService(id_token);
        return sendSuccess(res, "Login successful", data)
    }
    catch (error) {
        console.log(error);
        if (error.status) {
            return sendAPIError(res, error.status, error.message);
        }
        return sendError(res)
    }
}


exports.userLogin = userLogin;