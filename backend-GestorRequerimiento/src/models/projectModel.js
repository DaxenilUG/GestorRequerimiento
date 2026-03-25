import pool from "../config/db.js";

export const getProjects = async () => {
  const query = `
    SELECT
      Proyectos.id_proyecto,
      Proyectos.codigo_obra,
      Proyectos.nombre_obra,
      Proyectos.planta,
      Proyectos.ubicacion,
      Proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      Proyectos.estado,
      Proyectos.presupuesto_asignado,
      Proyectos.fecha_inicio,
      COALESCE(
        SUM(
          CASE
            WHEN pedido.estado_global IN ('Aprobado', 'Comprado', 'Enviado', 'Cerrado')
              THEN pedido.costo_total_estimado
            ELSE 0
          END
        ),
        0
      ) AS total_invertido,
      (
        Proyectos.presupuesto_asignado - COALESCE(
          SUM(
            CASE
              WHEN pedido.estado_global IN ('Aprobado', 'Comprado', 'Enviado', 'Cerrado')
                THEN pedido.costo_total_estimado
              ELSE 0
            END
          ),
          0
        )
      ) AS presupuesto_restante
    FROM Proyectos
    LEFT JOIN Usuarios supervisor
      ON supervisor.id_usuario = Proyectos.id_supervisor_asignado
    LEFT JOIN Pedidos pedido
      ON pedido.id_proyecto = Proyectos.id_proyecto
    GROUP BY
      Proyectos.id_proyecto,
      Proyectos.codigo_obra,
      Proyectos.nombre_obra,
      Proyectos.planta,
      Proyectos.ubicacion,
      Proyectos.id_supervisor_asignado,
      supervisor.nombre,
      Proyectos.estado,
      Proyectos.presupuesto_asignado,
      Proyectos.fecha_inicio
    ORDER BY id_proyecto DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getProjectById = async (id) => {
  const query = `
    SELECT
      Proyectos.id_proyecto,
      Proyectos.codigo_obra,
      Proyectos.nombre_obra,
      Proyectos.planta,
      Proyectos.ubicacion,
      Proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      Proyectos.estado,
      Proyectos.presupuesto_asignado,
      Proyectos.fecha_inicio,
      COALESCE(
        SUM(
          CASE
            WHEN pedido.estado_global IN ('Aprobado', 'Comprado', 'Enviado', 'Cerrado')
              THEN pedido.costo_total_estimado
            ELSE 0
          END
        ),
        0
      ) AS total_invertido,
      (
        Proyectos.presupuesto_asignado - COALESCE(
          SUM(
            CASE
              WHEN pedido.estado_global IN ('Aprobado', 'Comprado', 'Enviado', 'Cerrado')
                THEN pedido.costo_total_estimado
              ELSE 0
            END
          ),
          0
        )
      ) AS presupuesto_restante
    FROM Proyectos
    LEFT JOIN Usuarios supervisor
      ON supervisor.id_usuario = Proyectos.id_supervisor_asignado
    LEFT JOIN Pedidos pedido
      ON pedido.id_proyecto = Proyectos.id_proyecto
    WHERE id_proyecto = ?
    GROUP BY
      Proyectos.id_proyecto,
      Proyectos.codigo_obra,
      Proyectos.nombre_obra,
      Proyectos.planta,
      Proyectos.ubicacion,
      Proyectos.id_supervisor_asignado,
      supervisor.nombre,
      Proyectos.estado,
      Proyectos.presupuesto_asignado,
      Proyectos.fecha_inicio
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
};

export const createProjectRecord = async ({
  codigo_obra,
  nombre_obra,
  planta,
  ubicacion,
  id_supervisor_asignado,
  estado,
  presupuesto_asignado,
  fecha_inicio
}) => {
  const query = `
    INSERT INTO Proyectos (
      codigo_obra,
      nombre_obra,
      planta,
      ubicacion,
      id_supervisor_asignado,
      estado,
      presupuesto_asignado,
      fecha_inicio
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    codigo_obra,
    nombre_obra,
    planta,
    ubicacion,
    id_supervisor_asignado,
    estado,
    presupuesto_asignado,
    fecha_inicio
  ]);

  return getProjectById(result.insertId);
};

export const updateProjectRecord = async ({
  id,
  codigo_obra,
  nombre_obra,
  planta,
  ubicacion,
  id_supervisor_asignado,
  estado,
  presupuesto_asignado,
  fecha_inicio
}) => {
  const query = `
    UPDATE Proyectos
    SET
      codigo_obra = ?,
      nombre_obra = ?,
      planta = ?,
      ubicacion = ?,
      id_supervisor_asignado = ?,
      estado = ?,
      presupuesto_asignado = ?,
      fecha_inicio = ?
    WHERE id_proyecto = ?
  `;

  await pool.execute(query, [
    codigo_obra,
    nombre_obra,
    planta,
    ubicacion,
    id_supervisor_asignado,
    estado,
    presupuesto_asignado,
    fecha_inicio,
    id
  ]);

  return getProjectById(id);
};

export const deleteProjectRecord = async (id) => {
  const query = "DELETE FROM Proyectos WHERE id_proyecto = ?";
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};
