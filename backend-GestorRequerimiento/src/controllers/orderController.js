import {
  createOrderRecord,
  getOrderById,
  getOrdersByRequester,
  getOrderSummaryByRequester
} from "../models/orderModel.js";
import { createMaterialRecord, findMaterialByName, getMaterialById } from "../models/materialModel.js";
import { getProjectById } from "../models/projectModel.js";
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

export const listOrders = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "El userId es obligatorio",
        data: null
      });
    }

    const orders = await getOrdersByRequester(userId);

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
        message: "Proyecto, solicitante, lugar de entrega y detalle son obligatorios",
        data: null
      });
    }

    const project = await getProjectById(id_proyecto);
    const user = await getUserById(id_solicitante);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Proyecto no encontrado",
        data: null
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Solicitante no encontrado",
        data: null
      });
    }

    for (const item of detalle) {
      if (!item.cantidad_solicitada) {
        return res.status(400).json({
          success: false,
          message: "Cada linea debe incluir material y cantidad solicitada",
          data: null
        });
      }

      let material = null;

      if (item.id_material) {
        material = await getMaterialById(item.id_material);

        if (!material) {
          return res.status(404).json({
            success: false,
            message: `Material no encontrado: ${item.id_material}`,
            data: null
          });
        }
      } else {
        if (!item.nombre_material || !item.unidad_medida) {
          return res.status(400).json({
            success: false,
            message: "Si el material no existe, debes ingresar nombre y unidad de medida",
            data: null
          });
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
    return res.status(500).json({
      success: false,
      message: "Error al crear el pedido",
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
