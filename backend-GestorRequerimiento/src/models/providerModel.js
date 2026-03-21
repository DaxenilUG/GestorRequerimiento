import pool from "../config/db.js";

export const getProviders = async () => {
  const query = `
    SELECT
      id_proveedor,
      nombre_empresa,
      contacto,
      telefono,
      email
    FROM Proveedores
    ORDER BY id_proveedor DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getProviderById = async (id) => {
  const query = `
    SELECT
      id_proveedor,
      nombre_empresa,
      contacto,
      telefono,
      email
    FROM Proveedores
    WHERE id_proveedor = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
};

export const createProviderRecord = async ({
  nombre_empresa,
  contacto,
  telefono,
  email
}) => {
  const query = `
    INSERT INTO Proveedores (nombre_empresa, contacto, telefono, email)
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    nombre_empresa,
    contacto,
    telefono,
    email
  ]);

  return getProviderById(result.insertId);
};

export const updateProviderRecord = async ({
  id,
  nombre_empresa,
  contacto,
  telefono,
  email
}) => {
  const query = `
    UPDATE Proveedores
    SET
      nombre_empresa = ?,
      contacto = ?,
      telefono = ?,
      email = ?
    WHERE id_proveedor = ?
  `;

  await pool.execute(query, [
    nombre_empresa,
    contacto,
    telefono,
    email,
    id
  ]);

  return getProviderById(id);
};

export const deleteProviderRecord = async (id) => {
  const query = "DELETE FROM Proveedores WHERE id_proveedor = ?";
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};
