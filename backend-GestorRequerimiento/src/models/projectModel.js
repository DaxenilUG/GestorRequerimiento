import pool from "../config/db.js";
import { TABLES } from "../utils/tables.js";

export const getProjects = async () => {
  const query = `
    SELECT
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio,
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
        proyectos.presupuesto_asignado - COALESCE(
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
    FROM ${TABLES.proyectos} proyectos
    LEFT JOIN ${TABLES.usuarios} supervisor
      ON supervisor.id_usuario = proyectos.id_supervisor_asignado
    LEFT JOIN ${TABLES.pedidos} pedido
      ON pedido.id_proyecto = proyectos.id_proyecto
    GROUP BY
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio
    ORDER BY id_proyecto DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getProjectsBySupervisor = async (id_supervisor) => {
  const query = `
    SELECT
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio,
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
        proyectos.presupuesto_asignado - COALESCE(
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
    FROM ${TABLES.proyectos} proyectos
    LEFT JOIN ${TABLES.usuarios} supervisor
      ON supervisor.id_usuario = proyectos.id_supervisor_asignado
    LEFT JOIN ${TABLES.pedidos} pedido
      ON pedido.id_proyecto = proyectos.id_proyecto
    WHERE proyectos.id_supervisor_asignado = ?
    GROUP BY
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio
    ORDER BY proyectos.id_proyecto DESC
  `;

  const [rows] = await pool.execute(query, [id_supervisor]);
  return rows;
};

export const getProjectHistory = async () => {
  const query = `
    SELECT
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio,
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
        proyectos.presupuesto_asignado - COALESCE(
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
    FROM ${TABLES.proyectos} proyectos
    LEFT JOIN ${TABLES.usuarios} supervisor
      ON supervisor.id_usuario = proyectos.id_supervisor_asignado
    LEFT JOIN ${TABLES.pedidos} pedido
      ON pedido.id_proyecto = proyectos.id_proyecto
    WHERE proyectos.estado = 'Finalizado'
    GROUP BY
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio
    ORDER BY proyectos.id_proyecto DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getPendingProjects = async () => {
  const query = `
    SELECT
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio,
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
        proyectos.presupuesto_asignado - COALESCE(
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
    FROM ${TABLES.proyectos} proyectos
    LEFT JOIN ${TABLES.usuarios} supervisor
      ON supervisor.id_usuario = proyectos.id_supervisor_asignado
    LEFT JOIN ${TABLES.pedidos} pedido
      ON pedido.id_proyecto = proyectos.id_proyecto
    WHERE proyectos.id_supervisor_asignado IS NULL OR proyectos.estado = 'En Planificación'
    GROUP BY
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio
    ORDER BY proyectos.id_proyecto DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getProjectById = async (id) => {
  const query = `
    SELECT
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre AS supervisor_asignado,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio,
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
        proyectos.presupuesto_asignado - COALESCE(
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
    FROM ${TABLES.proyectos} proyectos
    LEFT JOIN ${TABLES.usuarios} supervisor
      ON supervisor.id_usuario = proyectos.id_supervisor_asignado
    LEFT JOIN ${TABLES.pedidos} pedido
      ON pedido.id_proyecto = proyectos.id_proyecto
    WHERE proyectos.id_proyecto = ?
    GROUP BY
      proyectos.id_proyecto,
      proyectos.codigo_obra,
      proyectos.nombre_obra,
      proyectos.planta,
      proyectos.ubicacion,
      proyectos.id_supervisor_asignado,
      supervisor.nombre,
      proyectos.estado,
      proyectos.presupuesto_asignado,
      proyectos.fecha_inicio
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
    INSERT INTO ${TABLES.proyectos} (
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
    UPDATE ${TABLES.proyectos}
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
  const query = `DELETE FROM ${TABLES.proyectos} WHERE id_proyecto = ?`;
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows > 0;
};
