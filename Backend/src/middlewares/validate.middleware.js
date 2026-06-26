const { errorResponse } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = {};
    error.details.forEach((d) => {
      const field = d.path.join('.');
      if (!details[field]) details[field] = [];
      details[field].push(d.message);
    });

    return errorResponse(res, {
      code: 422,
      message: 'Validasi gagal',
      details,
    });
  }

  req.body = value;
  next();
};

module.exports = validate;
