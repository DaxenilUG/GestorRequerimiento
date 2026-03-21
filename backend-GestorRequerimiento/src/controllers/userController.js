import {
  createUserRecord,
  deleteUserRecord,
  findUserByEmailExcludingId,
  getUserById,
  getUsers,
  updateUserRecord
} from "../models/userModel.js";
import { findUserByEmail } from "../models/authModel.js";
import { hashPassword } from "../utils/password.js";

export const listUsers = async (req, res) => {
  try {
    const users = await getUsers();
    return res.status(200).json({
      success: true,
      message: "Usuarios obtenidos correctamente",
      data: users
    });
  } catch (error) {
    console.error("Error en listUsers:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener usuarios", data: null });
  }
};

export const createUser = async (req, res) => {
  try {
    const { nombre, email, password, rol, estado = "Activo" } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ success: false, message: "Nombre, email, password y rol son obligatorios", data: null });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Ya existe un usuario con ese correo", data: null });
    }

    const user = await createUserRecord({
      nombre,
      email,
      passwordHash: hashPassword(password),
      rol,
      estado
    });

    return res.status(201).json({ success: true, message: "Usuario creado correctamente", data: user });
  } catch (error) {
    console.error("Error en createUser:", error.message);
    return res.status(500).json({ success: false, message: "Error al crear usuario", data: null });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = await getUserById(id);

    if (!currentUser) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado", data: null });
    }

    const { nombre, email, password, rol, estado } = req.body;

    if (email) {
      const duplicated = await findUserByEmailExcludingId(email, id);
      if (duplicated) {
        return res.status(409).json({ success: false, message: "Ya existe un usuario con ese correo", data: null });
      }
    }

    const user = await updateUserRecord({
      id,
      nombre,
      email,
      passwordHash: password ? hashPassword(password) : undefined,
      rol,
      estado
    });

    return res.status(200).json({ success: true, message: "Usuario actualizado correctamente", data: user });
  } catch (error) {
    console.error("Error en updateUser:", error.message);
    return res.status(500).json({ success: false, message: "Error al actualizar usuario", data: null });
  }
};

export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteUserRecord(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado", data: null });
    }

    return res.status(200).json({ success: true, message: "Usuario eliminado correctamente", data: null });
  } catch (error) {
    console.error("Error en removeUser:", error.message);
    return res.status(500).json({ success: false, message: "Error al eliminar usuario", data: null });
  }
};
