import pool from "../config/db.js";

export const getMaterials = async () => {
  const query = `
    SELECT
      id_material,
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    FROM Materiales_Catalogo
    ORDER BY id_material DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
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
