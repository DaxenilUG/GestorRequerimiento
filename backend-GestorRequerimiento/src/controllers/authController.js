import {
  createUser,
  findUserByEmail,
  findUserByEmailAndRole
} from "../models/authModel.js";
import { comparePassword, hashPassword } from "../utils/password.js";

export const login = async (req, res) => {
  try {
    const { email, password, rol } = req.body;

    if (!email || !password || !rol) {
      return res.status(400).json({
        success: false,
        message: "Email, password y rol son obligatorios",
        data: null
      });
    }

    const user = await findUserByEmailAndRole(email, rol);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Credenciales invalidas",
        data: null
      });
    }

    if (user.estado !== "Activo") {
      return res.status(403).json({
        success: false,
        message: "El usuario se encuentra inactivo",
        data: null
      });
    }

    const isPasswordValid = comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Credenciales invalidas",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sesion iniciada correctamente",
      data: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado
      }
    });
  } catch (error) {
    console.error("Error en login:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error al iniciar sesion",
      data: null
    });
  }
};

export const register = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({
        success: false,
        message: "Nombre, email, password y rol son obligatorios",
        data: null
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Ya existe un usuario con ese correo",
        data: null
      });
    }

    const passwordHash = hashPassword(password);
    const newUser = await createUser({
      nombre,
      email,
      passwordHash,
      rol
    });

    return res.status(201).json({
      success: true,
      message: "Usuario registrado correctamente",
      data: newUser
    });
  } catch (error) {
    console.error("Error en register:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error al registrar el usuario",
      data: null
    });
  }
};
