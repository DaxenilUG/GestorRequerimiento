import pool from "../config/db.js";
import { TABLES } from "../utils/tables.js";

const OPERATIONAL_ORDER_SELECT = `
  SELECT
    p.id_pedido,
    p.id_proyecto,
    pr.codigo_obra,
    pr.nombre_obra,
    pr.planta,
    p.id_solicitante,
    u.nombre AS solicitante,
    p.id_autorizador,
    autorizador.nombre AS autorizador,
    p.lugar_entrega,
    p.link_gps_entrega,
    p.es_urgente,
    p.estado_global,
    p.costo_total_estimado,
    p.fecha_solicitud,
    COUNT(dp.id_detalle) AS total_lineas,
    COALESCE(SUM(dp.cantidad_aprobada), 0) AS total_aprobado,
    COALESCE(SUM(dp.cantidad_recibida), 0) AS total_recibido,
    COALESCE(SUM(dp.cantidad_aprobada - dp.cantidad_recibida), 0) AS total_saldo_pendiente
  FROM ${TABLES.pedidos} p
  INNER JOIN ${TABLES.proyectos} pr ON pr.id_proyecto = p.id_proyecto
  INNER JOIN ${TABLES.usuarios} u ON u.id_usuario = p.id_solicitante
  LEFT JOIN ${TABLES.usuarios} autorizador ON autorizador.id_usuario = p.id_autorizador
  LEFT JOIN ${TABLES.detallePedidos} dp ON dp.id_pedido = p.id_pedido
`;

const OPERATIONAL_ORDER_GROUP_BY = `
  GROUP BY
    p.id_pedido,
    p.id_proyecto,
    pr.codigo_obra,
    pr.nombre_obra,
    pr.planta,
    p.id_solicitante,
    u.nombre,
    p.id_autorizador,
    autorizador.nombre,
    p.lugar_entrega,
    p.link_gps_entrega,
    p.es_urgente,
    p.estado_global,
    p.costo_total_estimado,
    p.fecha_solicitud
`;

const appendAuditEntry = async (
  connection,
  id_pedido,
  id_usuario,
  estado_anterior,
  estado_nuevo
) => {
  await connection.execute(
    `
      INSERT INTO ${TABLES.historialAuditoriaPedidos} (
        id_pedido,
        id_usuario,
        estado_anterior,
        estado_nuevo
      )
      VALUES (?, ?, ?, ?)
    `,
    [id_pedido, id_usuario, estado_anterior, estado_nuevo]
  );
};

const getOrderStatusById = async (connection, id_pedido) => {
  const [rows] = await connection.execute(
    `
      SELECT estado_global
      FROM ${TABLES.pedidos}
      WHERE id_pedido = ?
      LIMIT 1
    `,
    [id_pedido]
  );

  return rows[0]?.estado_global || null;
};

const getOrderLineSnapshot = async (connection, id_pedido) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id_detalle,
        cantidad_aprobada,
        cantidad_recibida
      FROM ${TABLES.detallePedidos}
      WHERE id_pedido = ?
    `,
    [id_pedido]
  );

  return rows;
};

const replaceOrderDetailRecords = async (connection, id_pedido, detalle) => {
  await connection.execute(
    `
      DELETE FROM ${TABLES.detallePedidos}
      WHERE id_pedido = ?
    `,
    [id_pedido]
  );

  for (const item of detalle) {
    await connection.execute(
      `
        INSERT INTO ${TABLES.detallePedidos} (
          id_pedido,
          id_material,
          cantidad_solicitada,
          cantidad_aprobada,
          cantidad_recibida,
          precio_unitario_real,
          url_imagen_referencia,
          observacion,
          estado_linea
        )
        VALUES (?, ?, ?, 0, 0, 0, ?, ?, 'Pendiente')
      `,
      [
        id_pedido,
        item.id_material,
        item.cantidad_solicitada,
        item.url_imagen_referencia || null,
        item.observacion || null
      ]
    );
  }
};

const resolveDeliveryOrderStatus = (lines) => {
  const approvedLines = lines.filter(
    (line) => Number(line.cantidad_aprobada || 0) > 0
  );

  if (!approvedLines.length) {
    return "Comprado";
  }

  const fullyReceived = approvedLines.every(
    (line) =>
      Number(line.cantidad_recibida || 0) >= Number(line.cantidad_aprobada || 0)
  );

  if (fullyReceived) {
    return "Cerrado";
  }

  const anyReceived = approvedLines.some(
    (line) => Number(line.cantidad_recibida || 0) > 0
  );

  if (anyReceived) {
    return "Enviado";
  }

  return "Comprado";
};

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
        INSERT INTO ${TABLES.pedidos} (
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

    await replaceOrderDetailRecords(connection, id_pedido, detalle);

    await appendAuditEntry(
      connection,
      id_pedido,
      id_solicitante,
      null,
      estado_global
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

export const updateOrderRecord = async ({
  id_pedido,
  id_usuario,
  id_proyecto,
  lugar_entrega,
  link_gps_entrega,
  es_urgente,
  detalle
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let total = 0;
    detalle.forEach((item) => {
      total += Number(item.cantidad_solicitada || 0) * Number(item.precio_referencial || 0);
    });

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET
          id_proyecto = ?,
          lugar_entrega = ?,
          link_gps_entrega = ?,
          es_urgente = ?,
          costo_total_estimado = ?
        WHERE id_pedido = ?
      `,
      [
        id_proyecto,
        lugar_entrega,
        link_gps_entrega,
        es_urgente,
        total,
        id_pedido
      ]
    );

    await replaceOrderDetailRecords(connection, id_pedido, detalle);

    await appendAuditEntry(
      connection,
      id_pedido,
      id_usuario,
      "Sin revisar",
      "Sin revisar"
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getOrdersByRequester = async (id_solicitante, options = {}) => {
  const filters = ["p.id_solicitante = ?"];
  const values = [id_solicitante];

  if (options.projectId) {
    filters.push("p.id_proyecto = ?");
    values.push(options.projectId);
  }

  const query = `
    ${OPERATIONAL_ORDER_SELECT}
    WHERE ${filters.join(" AND ")}
    ${OPERATIONAL_ORDER_GROUP_BY}
    ORDER BY p.id_pedido DESC
  `;

  const [rows] = await pool.execute(query, values);
  return rows;
};

export const getGlobalOrderHistory = async () => {
  const query = `
    ${OPERATIONAL_ORDER_SELECT}
    ${OPERATIONAL_ORDER_GROUP_BY}
    ORDER BY p.fecha_solicitud DESC, p.id_pedido DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getPurchaseQueue = async () => {
  const query = `
    ${OPERATIONAL_ORDER_SELECT}
    WHERE p.estado_global IN (
      'Sin revisar',
      'Cotizando',
      'Rechazado/Devuelto',
      'Por aprobación',
      'Aprobado',
      'Comprado',
      'Enviado'
    )
    ${OPERATIONAL_ORDER_GROUP_BY}
    ORDER BY
      p.es_urgente DESC,
      FIELD(
        p.estado_global,
        'Sin revisar',
        'Cotizando',
        'Rechazado/Devuelto',
        'Por aprobación',
        'Aprobado',
        'Comprado',
        'Enviado'
      ),
      p.id_pedido DESC
  `;

  const [rows] = await pool.query(query);
  return rows;
};

export const getApprovalQueue = async () => {
  const query = `
    ${OPERATIONAL_ORDER_SELECT}
    WHERE p.estado_global = 'Por aprobación'
    ${OPERATIONAL_ORDER_GROUP_BY}
    ORDER BY p.es_urgente DESC, p.id_pedido DESC
  `;

  const [rows] = await pool.query(query);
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
        p.id_autorizador,
        autorizador.nombre AS autorizador,
        p.lugar_entrega,
        p.link_gps_entrega,
        p.es_urgente,
        p.estado_global,
        p.costo_total_estimado,
        p.fecha_solicitud
      FROM ${TABLES.pedidos} p
      INNER JOIN ${TABLES.proyectos} pr ON pr.id_proyecto = p.id_proyecto
      INNER JOIN ${TABLES.usuarios} u ON u.id_usuario = p.id_solicitante
      LEFT JOIN ${TABLES.usuarios} autorizador ON autorizador.id_usuario = p.id_autorizador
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
        mc.categoria,
        mc.unidad_medida,
        dp.id_proveedor,
        pr.nombre_empresa AS proveedor,
        dp.cantidad_solicitada,
        dp.cantidad_aprobada,
        dp.cantidad_recibida,
        (dp.cantidad_aprobada - dp.cantidad_recibida) AS saldo_pendiente,
        dp.precio_unitario_real,
        (dp.cantidad_aprobada * dp.precio_unitario_real) AS subtotal_cotizado,
        dp.url_imagen_referencia,
        dp.observacion,
        dp.fecha_recepcion,
        dp.estado_linea
      FROM ${TABLES.detallePedidos} dp
      INNER JOIN ${TABLES.materialesCatalogo} mc ON mc.id_material = dp.id_material
      LEFT JOIN ${TABLES.proveedores} pr ON pr.id_proveedor = dp.id_proveedor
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
      FROM ${TABLES.historialAuditoriaPedidos} h
      INNER JOIN ${TABLES.usuarios} u ON u.id_usuario = h.id_usuario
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
      FROM ${TABLES.pedidos}
      WHERE id_solicitante = ?
    `,
    [id_solicitante]
  );

  const [statusRows] = await pool.execute(
    `
      SELECT
        estado_global,
        COUNT(*) AS cantidad
      FROM ${TABLES.pedidos}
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

export const saveOrderQuotation = async ({
  id_pedido,
  id_usuario,
  detalle
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const estadoAnterior = await getOrderStatusById(connection, id_pedido);

    let totalCotizado = 0;

    for (const item of detalle) {
      const cantidadAprobada = Number(item.cantidad_aprobada || 0);
      const precioUnitario = Number(item.precio_unitario_real || 0);
      const cantidadSolicitada = Number(item.cantidad_solicitada || 0);

      await connection.execute(
        `
          UPDATE ${TABLES.detallePedidos}
          SET
            id_proveedor = ?,
            cantidad_aprobada = ?,
            precio_unitario_real = ?,
            observacion = ?,
            estado_linea = CASE
              WHEN ? >= ? AND ? > 0 THEN 'Completo'
              ELSE 'Pendiente'
            END
          WHERE id_detalle = ? AND id_pedido = ?
        `,
        [
          item.id_proveedor,
          cantidadAprobada,
          precioUnitario,
          item.observacion || null,
          cantidadAprobada,
          cantidadSolicitada,
          cantidadSolicitada,
          item.id_detalle,
          id_pedido
        ]
      );

      totalCotizado += cantidadAprobada * precioUnitario;
    }

    const nuevoEstado = "Por aprobación";

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET
          costo_total_estimado = ?,
          estado_global = ?
        WHERE id_pedido = ?
      `,
      [totalCotizado, nuevoEstado, id_pedido]
    );

    await appendAuditEntry(
      connection,
      id_pedido,
      id_usuario,
      estadoAnterior,
      nuevoEstado
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const approveOrderFinancially = async ({
  id_pedido,
  id_autorizador
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const estadoAnterior = await getOrderStatusById(connection, id_pedido);
    const nuevoEstado = "Aprobado";

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET
          id_autorizador = ?,
          estado_global = ?
        WHERE id_pedido = ?
      `,
      [id_autorizador, nuevoEstado, id_pedido]
    );

    await appendAuditEntry(
      connection,
      id_pedido,
      id_autorizador,
      estadoAnterior,
      nuevoEstado
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const rejectOrderByManagement = async ({
  id_pedido,
  id_usuario,
  motivo = ""
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const estadoAnterior = await getOrderStatusById(connection, id_pedido);
    const nuevoEstado = "Rechazado/Devuelto";

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET estado_global = ?
        WHERE id_pedido = ?
      `,
      [nuevoEstado, id_pedido]
    );

    const estadoAnteriorConMotivo = motivo
      ? `${estadoAnterior} | Motivo: ${motivo}`
      : estadoAnterior;

    await appendAuditEntry(
      connection,
      id_pedido,
      id_usuario,
      estadoAnteriorConMotivo,
      nuevoEstado
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const markOrderAsPurchased = async ({
  id_pedido,
  id_usuario
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const estadoAnterior = await getOrderStatusById(connection, id_pedido);
    const nuevoEstado = "Comprado";

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET estado_global = ?
        WHERE id_pedido = ?
      `,
      [nuevoEstado, id_pedido]
    );

    await appendAuditEntry(
      connection,
      id_pedido,
      id_usuario,
      estadoAnterior,
      nuevoEstado
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const registerOrderDeliveries = async ({
  id_pedido,
  id_usuario,
  detalle
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const estadoAnterior = await getOrderStatusById(connection, id_pedido);

    for (const item of detalle) {
      const cantidadRecepcion = Number(item.cantidad_recibida_actual || 0);

      if (cantidadRecepcion <= 0) {
        continue;
      }

      await connection.execute(
        `
          UPDATE ${TABLES.detallePedidos}
          SET
            cantidad_recibida = cantidad_recibida + ?,
            fecha_recepcion = CURRENT_TIMESTAMP,
            estado_linea = CASE
              WHEN (cantidad_recibida + ?) >= cantidad_aprobada AND cantidad_aprobada > 0
                THEN 'Completo'
              ELSE 'Pendiente'
            END
          WHERE id_detalle = ? AND id_pedido = ?
        `,
        [cantidadRecepcion, cantidadRecepcion, item.id_detalle, id_pedido]
      );
    }

    const lineSnapshot = await getOrderLineSnapshot(connection, id_pedido);
    const nuevoEstado = resolveDeliveryOrderStatus(lineSnapshot);

    await connection.execute(
      `
        UPDATE ${TABLES.pedidos}
        SET estado_global = ?
        WHERE id_pedido = ?
      `,
      [nuevoEstado, id_pedido]
    );

    await appendAuditEntry(
      connection,
      id_pedido,
      id_usuario,
      estadoAnterior,
      nuevoEstado
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getManagementKpis = async () => {
  const [spentRows] = await pool.query(
    `
      SELECT
        COALESCE(SUM(costo_total_estimado), 0) AS total_gastado_mes
      FROM ${TABLES.pedidos}
      WHERE
        estado_global IN ('Aprobado', 'Comprado', 'Enviado', 'Cerrado')
        AND YEAR(fecha_solicitud) = YEAR(CURRENT_DATE())
        AND MONTH(fecha_solicitud) = MONTH(CURRENT_DATE())
    `
  );

  const [approvalRows] = await pool.query(
    `
      SELECT COUNT(*) AS pendientes_aprobacion
      FROM ${TABLES.pedidos}
      WHERE estado_global = 'Por aprobación'
    `
  );

  return {
    total_gastado_mes: Number(spentRows[0]?.total_gastado_mes || 0),
    pendientes_aprobacion: Number(approvalRows[0]?.pendientes_aprobacion || 0)
  };
};
