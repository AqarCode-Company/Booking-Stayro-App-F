import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";
import { HttpError } from "../lib/http-error.js";

interface ErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: unknown;
}

/** Single JSON error envelope: { statusCode, error, message, details? }. */
export function errorHandler(
  error: unknown,
  request: Request,
  response: Response<ErrorBody>,
  next: NextFunction,
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    if (error.statusCode >= 500) {
      logger.error({ err: error, path: request.path }, "Request failed");
    } else {
      logger.debug({ path: request.path, status: error.statusCode }, error.message);
    }
    response.status(error.statusCode).json({
      statusCode: error.statusCode,
      error: error.error,
      message: error.message,
      ...(error.details === undefined ? {} : { details: error.details }),
    });
    return;
  }

  logger.error({ err: error, path: request.path }, "Unhandled request error");
  response.status(500).json({
    statusCode: 500,
    error: "Internal Server Error",
    message: "Something went wrong on our side.",
  });
}

export function notFoundHandler(request: Request, response: Response<ErrorBody>): void {
  response.status(404).json({
    statusCode: 404,
    error: "Not Found",
    message: `Cannot ${request.method} ${request.path}`,
  });
}
