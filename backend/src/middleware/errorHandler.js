import { ApiError } from "../utils/apiError.js";

export function errorHandler(err, req, res, next) {
  const isApi = err instanceof ApiError;
  const status = isApi ? err.statusCode : 500;

  const payload = {
    message: isApi ? err.message : "Something went wrong",
    ...(err.details ? { details: err.details } : {}),
  };

  if (process.env.NODE_ENV !== "production") {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
}

