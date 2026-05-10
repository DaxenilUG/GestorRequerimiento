import { sendError } from "../utils/apiResponse.js";
import { verifyAccessToken } from "../utils/authToken.js";

export const requireAuth = (req, res, next) => {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return sendError(res, "No autorizado", 401);
    }

    const token = authorization.replace("Bearer ", "").trim();
    const payload = verifyAccessToken(token);

    req.user = {
      id_usuario: Number(payload.sub),
      rol: payload.rol,
      email: payload.email,
      nombre: payload.nombre
    };

    return next();
  } catch (error) {
    return sendError(res, "Token invalido o expirado", 401);
  }
};
