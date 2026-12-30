import mongoose from "mongoose";
import { ZodError } from "zod";

import { ApiError } from "../utils/ApiError.js";

export function errorHandler(error, _request, response, _next) {
  let statusCode = error.statusCode || 500;
  let code = error.code || "INTERNAL_SERVER_ERROR";
  let message = error.message || "An unexpected error occurred";
  let details;

  if (error instanceof ZodError) {
    statusCode = error.statusCode || 422;
    code = "VALIDATION_ERROR";
    message = "Invalid request data";
    details = error.flatten();
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = "INVALID_OBJECT_ID";
    message = "Invalid incident id";
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    code = "VALIDATION_ERROR";
    message = "Incident validation failed";
    details = Object.fromEntries(
      Object.entries(error.errors).map(([key, value]) => [key, value.message])
    );
  } else if (error?.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_RESOURCE";
    message = "A resource with those values already exists";
  } else if (error instanceof ApiError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details;
  }

  if (statusCode === 500) {
    console.error(error);
  }

  const body = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {})
    }
  };

  response.status(statusCode).json(body);
}
