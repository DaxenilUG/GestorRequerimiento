import pool from "../config/db.js";
import { TABLES } from "../utils/tables.js";

export const getUsers = async () => {
  const query = `
    SELECT
      id_usuario,
      nombre,
      email,
      rol,
      estado,
      fecha_creacion
    FROM ${TABLES.usuarios}
    ORDER BY id_usuario DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getUserById = async (id) => {
  const query = `
    SELECT
      id_usuario,
      nombre,
      email,
      rol,
      estado,
      fecha_creacion
    FROM ${TABLES.usuarios}
    WHERE id_usuario = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
};

export const createUserRecord = async ({
  nombre,
  email,
  passwordHash,
  rol,
  estado
}) => {
  const query = `
    INSERT INTO ${TABLES.usuarios} (nombre, email, password_hash, rol, estado)
    VALUES (?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    nombre,
    email,
    passwordHash,
    rol,
    estado
  ]);

  return getUserById(result.insertId);
};

export const updateUserRecord = async ({
  id,
  nombre,
  email,
  passwordHash,
  rol,
  estado
}) => {
  const fields = [];
  const values = [];

  if (nombre !== undefined) {
    fields.push("nombre = ?");
    values.push(nombre);
  }

  if (email !== undefined) {
    fields.push("email = ?");
    values.push(email);
  }

  if (passwordHash !== undefined) {
    fields.push("password_hash = ?");
    values.push(passwordHash);
  }

  if (rol !== undefined) {
    fields.push("rol = ?");
    values.push(rol);
  }

  if (estado !== undefined) {
    fields.push("estado = ?");
    values.push(estado);
  }

  if (!fields.length) {
    return getUserById(id);
  }

  const query = `UPDATE ${TABLES.usuarios} SET ${fields.join(", ")} WHERE id_usuario = ?`;
  values.push(id);

  await pool.execute(query, values);
  return getUserById(id);
};

export const deleteUserRecord = async (id) => {
  const query = `DELETE FROM ${TABLES.usuarios} WHERE id_usuario = ?`;
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};

export const findUserByEmailExcludingId = async (email, id) => {
  const query = `
    SELECT id_usuario
    FROM ${TABLES.usuarios}
    WHERE email = ? AND id_usuario <> ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [email, id]);
  return rows[0] || null;
};
