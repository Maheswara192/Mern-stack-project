export function validate({ params, query, body } = {}) {
  return (request, _response, next) => {
    try {
      if (params) {
        request.params = params.parse(request.params);
      }
      if (query) {
        request.validatedQuery = query.parse(request.query);
      }
      if (body) {
        request.body = body.parse(request.body);
      }
      next();
    } catch (error) {
      error.statusCode = params ? 400 : 422;
      error.code = "VALIDATION_ERROR";
      next(error);
    }
  };
}
