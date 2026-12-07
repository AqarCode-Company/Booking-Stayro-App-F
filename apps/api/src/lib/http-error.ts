/** An error with an HTTP status the error handler can pass straight to the client. */
export class HttpError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly details?: unknown;

  constructor(statusCode: number, message: string, options?: { error?: string; details?: unknown }) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.error = options?.error ?? STATUS_TEXT[statusCode] ?? "Error";
    this.details = options?.details;
  }

  static badRequest(message: string, details?: unknown): HttpError {
    return new HttpError(400, message, { details });
  }

  static unauthorized(message = "Authentication required."): HttpError {
    return new HttpError(401, message);
  }

  static forbidden(message = "You do not have access to this resource."): HttpError {
    return new HttpError(403, message);
  }

  static notFound(message = "Not found."): HttpError {
    return new HttpError(404, message);
  }

  static conflict(message: string, details?: unknown): HttpError {
    return new HttpError(409, message, { details });
  }

  static unprocessable(message: string, details?: unknown): HttpError {
    return new HttpError(422, message, { details });
  }

  static badGateway(message = "An upstream service failed."): HttpError {
    return new HttpError(502, message);
  }
}

const STATUS_TEXT: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
};
