/**
 * Response Status Handler
 * Unified response handling for all APIs
 * Location: utils/responseStatus.js
 */

/**
 * Unified response handler for all API responses
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Response message
 * @param {Any} data - Response data (optional)
 * @param {Array} errors - Validation errors array (optional)
 */
const sendResponse = (res, statusCode = 200, message = '', data = null, errors = null) => {
  const response = {
    success: statusCode >= 200 && statusCode < 300,
    status: statusCode >= 200 && statusCode < 300 ? 1 : 0,
    message: message || '',
  };

  if (data !== null && data !== undefined) {
    response.data = data;
  }

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send successful response
 * @param {Object} res - Express response object
 * @param {String} message - Success message
 * @param {Any} data - Response data (optional)
 * @param {Number} statusCode - HTTP status code (default: 200)
 */
const sendSuccess = (res, message, data, statusCode = 200) => {
  return sendResponse(res, statusCode, message, data);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @param {Number} statusCode - HTTP status code (default: 500)
 * @param {Any} data - Additional error data (optional)
 */
const sendError = (res, message = 'Server error', statusCode = 500, data = null) => {
  return sendResponse(res, statusCode, message, data);
};

/**
 * Send API error response (for handled errors)
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Error message
 */
const sendAPIError = (res, statusCode, message) => {
  return sendResponse(res, statusCode, message);
};

module.exports = {
  sendResponse,
  sendSuccess,
  sendError,
  sendAPIError
};