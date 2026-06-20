const APIError = require('../utils/APIError');

/**
 * Express middleware to validate request data against a Zod schema
 * @param {object} schemas - Object containing schemas for body, query, or params
 */
const validate = (schemas) => {
  return async (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = await schemas.body.parseAsync(req.body);
      }
      if (schemas.query) {
        req.query = await schemas.query.parseAsync(req.query);
      }
      if (schemas.params) {
        req.params = await schemas.params.parseAsync(req.params);
      }
      next();
    } catch (error) {
      if (error.name === 'ZodError') {
        const formattedErrors = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`);
        return next(new APIError(400, 'Input validation failed', formattedErrors));
      }
      next(error);
    }
  };
};

module.exports = validate;
