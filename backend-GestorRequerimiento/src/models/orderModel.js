import pool from "../config/db.js";

export const createOrderRecord = async ({
  id_proyecto,
  id_solicitante,
  lugar_entrega,
  link_gps_entrega,
  es_urgente,
  detalle,
  estado_global = "Sin revisar"
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let total = 0;
    detalle.forEach((item) => {
      total += Number(item.cantidad_solicitada || 0) * Number(item.precio_referencial || 0);
    });

    const [orderResult] = await connection.execute(
      `
        INSERT INTO Pedidos (
          id_proyecto,
          id_solicitante,
          lugar_entrega,
          link_gps_entrega,
          estado_global,
          es_urgente,
          costo_total_estimado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        id_proyecto,
        id_solicitante,
        lugar_entrega,
        link_gps_entrega,
        estado_global,
        es_urgente,
        total
      ]
    );

    const id_pedido = orderResult.insertId;

    for (const item of detalle) {
      await connection.execute(
        `
          INSERT INTO Detalle_Pedidos (
            id_pedido,
            id_material,
            cantidad_solicitada,
            cantidad_aprobada,
            cantidad_recibida,
            precio_unitario_real,
            observacion,
            estado_linea
          )
          VALUES (?, ?, ?, 0, 0, 0, ?, 'Pendiente')
        `,
        [
          id_pedido,
          item.id_material,
          item.cantidad_solicitada,
          item.observacion || null
        ]
      );
    }

    await connection.execute(
      `
        INSERT INTO Historial_Auditoria_Pedidos (
          id_pedido,
          id_usuario,
          estado_anterior,
          estado_nuevo
        )
        VALUES (?, ?, ?, ?)
      `,
      [id_pedido, id_solicitante, null, estado_global]
    );

    await connection.commit();

    return id_pedido;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getOrdersByRequester = async (id_solicitante) => {
  const query = `
    SELECT
      p.id_pedido,
      p.id_proyecto,
      pr.nombre_obra,
      p.id_solicitante,
      u.nombre AS solicitante,
      p.lugar_entrega,
      p.link_gps_entrega,
      p.es_urgente,
      p.estado_global,
      p.costo_total_estimado,
      p.fecha_solicitud,
      COUNT(dp.id_detalle) AS total_lineas
    FROM Pedidos p
    INNER JOIN Proyectos pr ON pr.id_proyecto = p.id_proyecto
    INNER JOIN Usuarios u ON u.id_usuario = p.id_solicitante
    LEFT JOIN Detalle_Pedidos dp ON dp.id_pedido = p.id_pedido
    WHERE p.id_solicitante = ?
    GROUP BY
      p.id_pedido,
      p.id_proyecto,
      pr.nombre_obra,
      p.id_solicitante,
      u.nombre,
      p.lugar_entrega,
      p.link_gps_entrega,
      p.es_urgente,
      p.estado_global,
      p.costo_total_estimado,
      p.fecha_solicitud
    ORDER BY p.id_pedido DESC
  `;

  const [rows] = await pool.execute(query, [id_solicitante]);
  return rows;
};

export const getOrderById = async (id_pedido) => {
  const [orderRows] = await pool.execute(
    `
      SELECT
        p.id_pedido,
        p.id_proyecto,
        pr.nombre_obra,
        pr.codigo_obra,
        pr.planta,
        pr.ubicacion,
        p.id_solicitante,
        u.nombre AS solicitante,
        u.email AS solicitante_email,
        p.lugar_entrega,
        p.link_gps_entrega,
        p.es_urgente,
        p.estado_global,
        p.costo_total_estimado,
        p.fecha_solicitud
      FROM Pedidos p
      INNER JOIN Proyectos pr ON pr.id_proyecto = p.id_proyecto
      INNER JOIN Usuarios u ON u.id_usuario = p.id_solicitante
      WHERE p.id_pedido = ?
      LIMIT 1
    `,
    [id_pedido]
  );

  const order = orderRows[0];

  if (!order) {
    return null;
  }

  const [detailRows] = await pool.execute(
    `
      SELECT
        dp.id_detalle,
        dp.id_material,
        mc.nombre_material,
        mc.unidad_medida,
        dp.cantidad_solicitada,
        dp.cantidad_aprobada,
        dp.cantidad_recibida,
        dp.precio_unitario_real,
        dp.observacion,
        dp.fecha_recepcion,
        dp.estado_linea
      FROM Detalle_Pedidos dp
      INNER JOIN Materiales_Catalogo mc ON mc.id_material = dp.id_material
      WHERE dp.id_pedido = ?
      ORDER BY dp.id_detalle ASC
    `,
    [id_pedido]
  );

  const [auditRows] = await pool.execute(
    `
      SELECT
        h.id_auditoria,
        h.estado_anterior,
        h.estado_nuevo,
        h.fecha_cambio,
        u.nombre AS usuario
      FROM Historial_Auditoria_Pedidos h
      INNER JOIN Usuarios u ON u.id_usuario = h.id_usuario
      WHERE h.id_pedido = ?
      ORDER BY h.id_auditoria DESC
    `,
    [id_pedido]
  );

  return {
    ...order,
    detalle: detailRows,
    auditoria: auditRows
  };
};

export const getOrderSummaryByRequester = async (id_solicitante) => {
  const [summaryRows] = await pool.execute(
    `
      SELECT
        COUNT(*) AS total_pedidos,
        COALESCE(SUM(costo_total_estimado), 0) AS total_estimado
      FROM Pedidos
      WHERE id_solicitante = ?
    `,
    [id_solicitante]
  );

  const [statusRows] = await pool.execute(
    `
      SELECT
        estado_global,
        COUNT(*) AS cantidad
      FROM Pedidos
      WHERE id_solicitante = ?
      GROUP BY estado_global
    `,
    [id_solicitante]
  );

  const recentOrders = await getOrdersByRequester(id_solicitante);

  return {
    metrics: summaryRows[0],
    by_status: statusRows,
    recent: recentOrders.slice(0, 5)
  };
};
