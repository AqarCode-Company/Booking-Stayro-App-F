import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../lib/http-error.js";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/**
 * Parses and validates the request parts, then hands the typed result to the
 * handler on `request.validated`.
 *
 * Express 5 exposes `request.query` as a getter, so the parsed query is kept
 * beside it rather than assigned over it.
 */
export function validate(schemas: ValidationSchemas): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    try {
      request.validated = {
        ...request.validated,
        ...(schemas.params ? { params: schemas.params.parse(request.params) } : {}),
        ...(schemas.query ? { query: schemas.query.parse(request.query) } : {}),
        ...(schemas.body ? { body: schemas.body.parse(request.body) } : {}),
      };
      next();
    } catch (error) {
      if (isZodError(error)) {
        next(
          HttpError.badRequest("Request validation failed.", {
            issues: error.issues.map((issue) => ({
              path: issue.path.join("."),
              message: issue.message,
            })),
          }),
        );
        return;
      }
      next(error);
    }
  };
}

/** Reads a validated part, or fails loudly if the route forgot to validate it. */
export function validated<T>(request: Request, part: "body" | "query" | "params"): T {
  const value = request.validated?.[part];
  if (value === undefined) {
    throw new HttpError(500, `Route did not validate the request ${part}.`);
  }
  return value as T;
}

function isZodError(
  error: unknown,
): error is { issues: { path: (string | number | symbol)[]; message: string }[] } {
  return (
    typeof error === "object" &&
    error !== null &&
    "issues" in error &&
    Array.isArray((error as { issues: unknown }).issues)
  );
}
