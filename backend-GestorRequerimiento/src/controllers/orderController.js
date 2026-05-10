import {
  approveOrderFinancially,
  createOrderRecord,
  getApprovalQueue,
  getGlobalOrderHistory,
  getManagementKpis,
  getOrderById,
  getOrdersByRequester,
  getOrderSummaryByRequester,
  getPurchaseQueue,
  markOrderAsPurchased,
  registerOrderDeliveries,
  rejectOrderByManagement,
  saveOrderQuotation,
  updateOrderRecord
} from "../models/orderModel.js";
import {
  createMaterialRecord,
  findMaterialByName,
  getMaterialById
} from "../models/materialModel.js";
import { getProjectById } from "../models/projectModel.js";
import { getProviderById } from "../models/providerModel.js";
import { getUserById } from "../models/userModel.js";
import { buildOrderWorkbook } from "../utils/excelOrderTemplate.js";

const formatExcelDate = (value) => {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
};

const validateOrderExists = async (id, res) => {
  const order = await getOrderById(id);

  if (!order) {
    res.status(404).json({
      success: false,
      message: "Pedido no encontrado",
      data: null
    });

    return null;
  }

  return order;
};

const normalizeOrderDetails = async (detalle) => {
  for (const item of detalle) {
    if (!item.cantidad_solicitada) {
      const error = new Error(
        "Cada linea debe incluir material y cantidad solicitada"
      );
      error.statusCode = 400;
      throw error;
    }

    let material = null;

    if (item.id_material) {
      material = await getMaterialById(item.id_material);

      if (!material) {
        const error = new Error(`Material no encontrado: ${item.id_material}`);
        error.statusCode = 404;
        throw error;
      }
    } else {
      if (!item.nombre_material || !item.unidad_medida) {
        const error = new Error(
          "Si el material no existe, debes ingresar nombre y unidad de medida"
        );
        error.statusCode = 400;
        throw error;
      }

      material = await findMaterialByName(item.nombre_material);

      if (!material) {
        material = await createMaterialRecord({
          nombre_material: item.nombre_material,
          categoria: item.categoria || "General",
          unidad_medida: item.unidad_medida,
          precio_promedio_referencial: 0
        });
      }
    }

    item.id_material = material.id_material;
    item.nombre_material = material.nombre_material;
    item.unidad_medida = material.unidad_medida;
    item.precio_referencial = material.precio_promedio_referencial;
  }
};

const validateProjectAndRequester = async (id_proyecto, id_solicitante) => {
  const [project, user] = await Promise.all([
    getProjectById(id_proyecto),
    getUserById(id_solicitante)
  ]);

  if (!project) {
    const error = new Error("Proyecto no encontrado");
    error.statusCode = 404;
    throw error;
  }

  if (!user) {
    const error = new Error("Solicitante no encontrado");
    error.statusCode = 404;
    throw error;
  }

  if (
    user.rol === "Supervisor" &&
    Number(project.id_supervisor_asignado || 0) !== Number(id_solicitante)
  ) {
    const error = new Error(
      "No puedes crear o editar pedidos para un proyecto que no tienes asignado"
    );
    error.statusCode = 403;
    throw error;
  }
};

export const listOrders = async (req, res) => {
  try {
    const { userId, projectId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    const orders = await getOrdersByRequester(userId, {
      projectId: projectId ? Number(projectId) : null
    });

    return res.status(200).json({
      success: true,
      message: "Pedidos obtenidos correctamente",
      data: orders
    });
  } catch (error) {
    console.error("Error en listOrders:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener pedidos",
      data: null
    });
  }
};

export const listGlobalOrders = async (req, res) => {
  try {
    const orders = await getGlobalOrderHistory();

    return res.status(200).json({
      success: true,
      message: "Historial global de pedidos obtenido correctamente",
      data: orders
    });
  } catch (error) {
    console.error("Error en listGlobalOrders:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener el historial global de pedidos",
      data: null
    });
  }
};

export const getPurchaseBoard = async (req, res) => {
  try {
    const orders = await getPurchaseQueue();

    return res.status(200).json({
      success: true,
      message: "Bandeja de compras obtenida correctamente",
      data: orders
    });
  } catch (error) {
    console.error("Error en getPurchaseBoard:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener la bandeja de compras",
      data: null
    });
  }
};

export const getApprovalBoard = async (req, res) => {
  try {
    const orders = await getApprovalQueue();

    return res.status(200).json({
      success: true,
      message: "Bandeja de aprobaciones obtenida correctamente",
      data: orders
    });
  } catch (error) {
    console.error("Error en getApprovalBoard:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener la bandeja de aprobaciones",
      data: null
    });
  }
};

export const getManagementDashboard = async (req, res) => {
  try {
    const metrics = await getManagementKpis();

    return res.status(200).json({
      success: true,
      message: "KPIs de gerencia obtenidos correctamente",
      data: metrics
    });
  } catch (error) {
    console.error("Error en getManagementDashboard:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener los KPIs de gerencia",
      data: null
    });
  }
};

export const getOrderDetail = async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Pedido no encontrado",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detalle del pedido obtenido correctamente",
      data: order
    });
  } catch (error) {
    console.error("Error en getOrderDetail:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener el detalle del pedido",
      data: null
    });
  }
};

export const downloadOrderExcel = async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Pedido no encontrado",
        data: null
      });
    }

    const workbook = await buildOrderWorkbook({
      ...order,
      fecha_solicitud_excel: formatExcelDate(order.fecha_solicitud),
      fecha_entrega_excel: formatExcelDate(order.fecha_solicitud)
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=requerimiento-pedido-${order.id_pedido}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error en downloadOrderExcel:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al generar el Excel del pedido",
      data: null
    });
  }
};

export const createOrder = async (req, res) => {
  try {
    const {
      id_proyecto,
      id_solicitante,
      lugar_entrega,
      link_gps_entrega = null,
      es_urgente = false,
      detalle
    } = req.body;

    if (
      !id_proyecto ||
      !id_solicitante ||
      !lugar_entrega ||
      !Array.isArray(detalle) ||
      !detalle.length
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Proyecto, solicitante, lugar de entrega y detalle son obligatorios",
        data: null
      });
    }

    await validateProjectAndRequester(id_proyecto, id_solicitante);
    await normalizeOrderDetails(detalle);

    const orderId = await createOrderRecord({
      id_proyecto,
      id_solicitante,
      lugar_entrega,
      link_gps_entrega,
      es_urgente,
      detalle
    });

    const order = await getOrderById(orderId);

    return res.status(201).json({
      success: true,
      message: "Pedido creado correctamente",
      data: order
    });
  } catch (error) {
    console.error("Error en createOrder:", error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Error al crear el pedido",
      data: null
    });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const {
      id_proyecto,
      id_solicitante,
      lugar_entrega,
      link_gps_entrega = null,
      es_urgente = false,
      detalle
    } = req.body;

    const currentOrder = await validateOrderExists(req.params.id, res);

    if (!currentOrder) {
      return null;
    }

    if (currentOrder.estado_global !== "Sin revisar") {
      return res.status(400).json({
        success: false,
        message: "Solo se puede editar un pedido en estado Sin revisar",
        data: null
      });
    }

    if (Number(currentOrder.id_solicitante) !== Number(id_solicitante)) {
      return res.status(403).json({
        success: false,
        message: "Solo el solicitante original puede editar este pedido",
        data: null
      });
    }

    if (
      !id_proyecto ||
      !id_solicitante ||
      !lugar_entrega ||
      !Array.isArray(detalle) ||
      !detalle.length
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Proyecto, solicitante, lugar de entrega y detalle son obligatorios",
        data: null
      });
    }

    await validateProjectAndRequester(id_proyecto, id_solicitante);
    await normalizeOrderDetails(detalle);

    await updateOrderRecord({
      id_pedido: Number(req.params.id),
      id_usuario: Number(id_solicitante),
      id_proyecto,
      lugar_entrega,
      link_gps_entrega,
      es_urgente,
      detalle
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Pedido actualizado correctamente",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en updateOrder:", error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Error al actualizar el pedido",
      data: null
    });
  }
};

export const quoteOrder = async (req, res) => {
  try {
    const { userId, detalle } = req.body;
    const order = await validateOrderExists(req.params.id, res);

    if (!order) {
      return null;
    }

    if (!userId || !Array.isArray(detalle) || !detalle.length) {
      return res.status(400).json({
        success: false,
        message: "El usuario y el detalle de cotizacion son obligatorios",
        data: null
      });
    }

    if (
      !["Sin revisar", "Cotizando", "Rechazado/Devuelto", "Por aprobación"].includes(
        order.estado_global
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "El pedido ya no se encuentra en una etapa editable de cotizacion",
        data: null
      });
    }

    const buyer = await getUserById(userId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Usuario de compras no encontrado",
        data: null
      });
    }

    for (const item of detalle) {
      const existingLine = order.detalle.find(
        (detailItem) => detailItem.id_detalle === Number(item.id_detalle)
      );

      if (!existingLine) {
        return res.status(400).json({
          success: false,
          message: "Una de las lineas no pertenece al pedido",
          data: null
        });
      }

      if (!item.id_proveedor) {
        return res.status(400).json({
          success: false,
          message: "Cada linea debe incluir proveedor",
          data: null
        });
      }

      const provider = await getProviderById(item.id_proveedor);

      if (!provider) {
        return res.status(404).json({
          success: false,
          message: `Proveedor no encontrado: ${item.id_proveedor}`,
          data: null
        });
      }

      const cantidadAprobada = Number(item.cantidad_aprobada || 0);
      const cantidadSolicitada = Number(existingLine.cantidad_solicitada || 0);
      const precioUnitario = Number(item.precio_unitario_real || 0);

      if (cantidadAprobada < 0 || cantidadAprobada > cantidadSolicitada) {
        return res.status(400).json({
          success: false,
          message:
            "La cantidad aprobada debe ser valida y no superar la solicitada",
          data: null
        });
      }

      if (precioUnitario < 0) {
        return res.status(400).json({
          success: false,
          message: "El precio unitario no puede ser negativo",
          data: null
        });
      }
    }

    await saveOrderQuotation({
      id_pedido: Number(req.params.id),
      id_usuario: Number(userId),
      detalle
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Cotizacion guardada correctamente",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en quoteOrder:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al guardar la cotizacion",
      data: null
    });
  }
};

export const approveOrder = async (req, res) => {
  try {
    const { userId } = req.body;
    const order = await validateOrderExists(req.params.id, res);

    if (!order) {
      return null;
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    if (order.estado_global !== "Por aprobación") {
      return res.status(400).json({
        success: false,
        message: "Solo se pueden aprobar pedidos en estado Por aprobación",
        data: null
      });
    }

    const manager = await getUserById(userId);

    if (!manager) {
      return res.status(404).json({
        success: false,
        message: "Usuario de gerencia no encontrado",
        data: null
      });
    }

    await approveOrderFinancially({
      id_pedido: Number(req.params.id),
      id_autorizador: Number(userId)
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Pedido aprobado correctamente",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en approveOrder:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al aprobar el pedido",
      data: null
    });
  }
};

export const rejectOrder = async (req, res) => {
  try {
    const { userId, motivo = "" } = req.body;
    const order = await validateOrderExists(req.params.id, res);

    if (!order) {
      return null;
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    if (order.estado_global !== "Por aprobación") {
      return res.status(400).json({
        success: false,
        message: "Solo se pueden devolver pedidos en estado Por aprobación",
        data: null
      });
    }

    const manager = await getUserById(userId);

    if (!manager) {
      return res.status(404).json({
        success: false,
        message: "Usuario de gerencia no encontrado",
        data: null
      });
    }

    await rejectOrderByManagement({
      id_pedido: Number(req.params.id),
      id_usuario: Number(userId),
      motivo
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Pedido devuelto correctamente",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en rejectOrder:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al devolver el pedido",
      data: null
    });
  }
};

export const markPurchasedOrder = async (req, res) => {
  try {
    const { userId } = req.body;
    const order = await validateOrderExists(req.params.id, res);

    if (!order) {
      return null;
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    if (!["Aprobado", "Comprado", "Enviado"].includes(order.estado_global)) {
      return res.status(400).json({
        success: false,
        message: "El pedido debe estar aprobado para marcarlo como comprado",
        data: null
      });
    }

    const buyer = await getUserById(userId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Usuario de compras no encontrado",
        data: null
      });
    }

    await markOrderAsPurchased({
      id_pedido: Number(req.params.id),
      id_usuario: Number(userId)
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Pedido marcado como comprado",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en markPurchasedOrder:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al marcar el pedido como comprado",
      data: null
    });
  }
};

export const registerDeliveries = async (req, res) => {
  try {
    const { userId, detalle } = req.body;
    const order = await validateOrderExists(req.params.id, res);

    if (!order) {
      return null;
    }

    if (!userId || !Array.isArray(detalle) || !detalle.length) {
      return res.status(400).json({
        success: false,
        message: "El usuario y el detalle de recepcion son obligatorios",
        data: null
      });
    }

    if (!["Aprobado", "Comprado", "Enviado"].includes(order.estado_global)) {
      return res.status(400).json({
        success: false,
        message:
          "El pedido debe estar aprobado o en proceso logistico para registrar entregas",
        data: null
      });
    }

    const buyer = await getUserById(userId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Usuario de compras no encontrado",
        data: null
      });
    }

    for (const item of detalle) {
      const existingLine = order.detalle.find(
        (detailItem) => detailItem.id_detalle === Number(item.id_detalle)
      );

      if (!existingLine) {
        return res.status(400).json({
          success: false,
          message: "Una de las lineas no pertenece al pedido",
          data: null
        });
      }

      const cantidadRecibidaActual = Number(item.cantidad_recibida_actual || 0);
      const saldoPendiente = Number(existingLine.saldo_pendiente || 0);

      if (cantidadRecibidaActual < 0 || cantidadRecibidaActual > saldoPendiente) {
        return res.status(400).json({
          success: false,
          message:
            "La recepcion no puede ser negativa ni superar el saldo pendiente",
          data: null
        });
      }
    }

    await registerOrderDeliveries({
      id_pedido: Number(req.params.id),
      id_usuario: Number(userId),
      detalle
    });

    const updatedOrder = await getOrderById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Recepcion registrada correctamente",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error en registerDeliveries:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al registrar la entrega",
      data: null
    });
  }
};

export const getOrderSummary = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    const summary = await getOrderSummaryByRequester(userId);

    return res.status(200).json({
      success: true,
      message: "Resumen de pedidos obtenido correctamente",
      data: summary
    });
  } catch (error) {
    console.error("Error en getOrderSummary:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error al obtener el resumen de pedidos",
      data: null
    });
  }
};
