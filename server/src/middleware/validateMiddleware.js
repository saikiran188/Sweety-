const AppError = require('../utils/AppError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      const primaryMessage = formattedErrors[0]?.message || 'Validation failed.';
      return next(new AppError(primaryMessage, 400, formattedErrors));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
