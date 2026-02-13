import { ZodError } from "zod";

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.errors,
    });
  }

  const status = err.status || 500;
  return res.status(status).json({ message: err.message || "Server error" });
}
