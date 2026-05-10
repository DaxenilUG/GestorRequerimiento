import {
  createUser,
  findUserByEmail,
  findUserByEmailAndRole
} from "../models/authModel.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { signAccessToken } from "../utils/authToken.js";
import { comparePassword, hashPassword } from "../utils/password.js";

export const login = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    const rol = req.body.rol?.trim();

    if (!email || !password || !rol) {
      return sendError(res, "Email, password y rol son obligatorios", 400);
    }

    const user = await findUserByEmailAndRole(email, rol);

    if (!user) {
      return sendError(res, "Credenciales invalidas", 401);
    }

    if (user.estado !== "Activo") {
      return sendError(res, "El usuario se encuentra inactivo", 403);
    }

    const isPasswordValid = comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return sendError(res, "Credenciales invalidas", 401);
    }

    const safeUser = {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado
      };

    const token = signAccessToken(safeUser);

    return sendSuccess(
      res,
      "Sesion iniciada correctamente",
      {
        token,
        user: safeUser
      }
    );
  } catch (error) {
    console.error("Error en login:", error.message);
    return sendError(res, "Error al iniciar sesion", 500);
  }
};

export const register = async (req, res) => {
  try {
    const nombre = req.body.nombre?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    const rol = req.body.rol?.trim();

    if (!nombre || !email || !password || !rol) {
      return sendError(res, "Nombre, email, password y rol son obligatorios", 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendError(res, "El correo no tiene un formato valido", 400);
    }

    if (password.length < 8) {
      return sendError(res, "La password debe tener al menos 8 caracteres", 400);
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return sendError(res, "Ya existe un usuario con ese correo", 409);
    }

    const passwordHash = hashPassword(password);
    const newUser = await createUser({
      nombre,
      email,
      passwordHash,
      rol
    });

    return sendSuccess(res, "Usuario registrado correctamente", newUser, 201);
  } catch (error) {
    console.error("Error en register:", error.message);
    return sendError(res, "Error al registrar el usuario", 500);
  }
};

export const me = async (req, res) => {
  return sendSuccess(res, "Sesion validada correctamente", req.user);
};
