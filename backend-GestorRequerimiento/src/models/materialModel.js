import pool from "../config/db.js";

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

  const baseSelect = `
    SELECT
      id_material,
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    FROM Materiales_Catalogo
    ${whereClause}
    ORDER BY id_material DESC
  `;

  if (all) {
    const [rows] = await pool.execute(baseSelect, values);
    return {
      items: rows,
      total: rows.length,
      page: 1,
      pageSize: rows.length,
      totalPages: 1
    };
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * pageSize;

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM Materiales_Catalogo
      ${whereClause}
    `,
    values
  );

  const [rows] = await pool.execute(
    `${baseSelect} LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  );

  const total = Number(countRows[0]?.total || 0);

  return {
    items: rows,
    total,
    page: safePage,
    pageSize,
    totalPages: Math.max(Math.ceil(total / pageSize), 1)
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
    FROM Materiales_Catalogo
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
    FROM Materiales_Catalogo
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
    INSERT INTO Materiales_Catalogo (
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
    UPDATE Materiales_Catalogo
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
  const query = "DELETE FROM Materiales_Catalogo WHERE id_material = ?";
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};
