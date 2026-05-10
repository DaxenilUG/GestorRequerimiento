import pool from "../config/db.js";
import { TABLES } from "../utils/tables.js";

export const findUserByEmailAndRole = async (email, rol) => {
  const query = `
    SELECT
      id_usuario,
      nombre,
      email,
      password_hash,
      rol,
      estado
    FROM ${TABLES.usuarios}
    WHERE email = ? AND rol = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [email, rol]);

  return rows[0] || null;
};

export const findUserByEmail = async (email) => {
  const query = `
    SELECT
      id_usuario,
      nombre,
      email,
      rol,
      estado
    FROM ${TABLES.usuarios}
    WHERE email = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [email]);

  return rows[0] || null;
};

export const createUser = async ({ nombre, email, passwordHash, rol }) => {
  const query = `
    INSERT INTO ${TABLES.usuarios} (nombre, email, password_hash, rol, estado)
    VALUES (?, ?, ?, ?, 'Activo')
  `;

  const [result] = await pool.execute(query, [nombre, email, passwordHash, rol]);

  return {
    id_usuario: result.insertId,
    nombre,
    email,
    rol,
    estado: "Activo"
  };
};
