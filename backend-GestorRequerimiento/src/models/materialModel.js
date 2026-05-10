import mysql from "mysql2";
import pool from "../config/db.js";
import { TABLES } from "../utils/tables.js";

export const getMaterials = async ({
  page = 1,
  search = "",
  pageSize = 15,
  all = false
} = {}) => {
  const trimmedSearch = search.trim();
  const filters = [];
  const values = [];

  if (trimmedSearch) {
    filters.push(
      "(nombre_material LIKE ? OR categoria LIKE ? OR unidad_medida LIKE ?)"
    );
    values.push(
      `%${trimmedSearch}%`,
      `%${trimmedSearch}%`,
      `%${trimmedSearch}%`
    );
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const formattedWhereClause = mysql.format(whereClause, values);

  const baseSelect = `
    SELECT
      id_material,
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    FROM ${TABLES.materialesCatalogo}
    ${formattedWhereClause}
    ORDER BY id_material DESC
  `;

  if (all) {
    const [rows] = await pool.query(baseSelect);
    return {
      items: rows,
      total: rows.length,
      page: 1,
      pageSize: rows.length,
      totalPages: 1
    };
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safePageSize = Math.max(Number(pageSize) || 15, 1);
  const offset = (safePage - 1) * safePageSize;

  const [countRows] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM ${TABLES.materialesCatalogo}
      ${formattedWhereClause}
    `
  );

  const [rows] = await pool.query(
    `${baseSelect} LIMIT ${safePageSize} OFFSET ${offset}`
  );

  const total = Number(countRows[0]?.total || 0);

  return {
    items: rows,
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(Math.ceil(total / safePageSize), 1)
  };
};

export const getMaterialById = async (id) => {
  const query = `
    SELECT
      id_material,
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    FROM ${TABLES.materialesCatalogo}
    WHERE id_material = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
};

export const findMaterialByName = async (nombre_material) => {
  const query = `
    SELECT
      id_material,
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    FROM ${TABLES.materialesCatalogo}
    WHERE LOWER(nombre_material) = LOWER(?)
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [nombre_material]);
  return rows[0] || null;
};

export const createMaterialRecord = async ({
  nombre_material,
  categoria,
  unidad_medida,
  precio_promedio_referencial
}) => {
  const query = `
    INSERT INTO ${TABLES.materialesCatalogo} (
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    )
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    nombre_material,
    categoria,
    unidad_medida,
    precio_promedio_referencial
  ]);

  return getMaterialById(result.insertId);
};

export const updateMaterialRecord = async ({
  id,
  nombre_material,
  categoria,
  unidad_medida,
  precio_promedio_referencial
}) => {
  const query = `
    UPDATE ${TABLES.materialesCatalogo}
    SET
      nombre_material = ?,
      categoria = ?,
      unidad_medida = ?,
      precio_promedio_referencial = ?
    WHERE id_material = ?
  `;

  await pool.execute(query, [
    nombre_material,
    categoria,
    unidad_medida,
    precio_promedio_referencial,
    id
  ]);

  return getMaterialById(id);
};

export const deleteMaterialRecord = async (id) => {
  const query = `DELETE FROM ${TABLES.materialesCatalogo} WHERE id_material = ?`;
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};
