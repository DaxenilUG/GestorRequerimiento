import { sendError } from "../utils/apiResponse.js";

export const notFoundHandler = (req, res) => {
  return sendError(res, "Ruta no encontrada", 404);
};

export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, error);

  return sendError(
    res,
    error.message || "Error interno del servidor",
    statusCode,
    error.data || null,
    isProduction
      ? {}
      : {
          debug: {
            code: error.code || null,
            stack: error.stack || null
          }
        }
  );
};
