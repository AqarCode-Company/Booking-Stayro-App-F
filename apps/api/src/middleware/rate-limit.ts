import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const reject = (message: string) => ({
  handler: (
    _request: unknown,
    response: { status: (code: number) => { json: (body: unknown) => void } },
  ) => {
    response.status(429).json({ statusCode: 429, error: "Too Many Requests", message });
  },
});

/** Broad limiter for the whole API surface. */
export const apiLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.max,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.isTest,
  ...reject("Too many requests. Please slow down."),
});

/** Tighter limiter for sign-up, sign-in and password reset. */
export const authLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.isTest,
  ...reject("Too many authentication attempts. Try again later."),
});
