import {
  createMaterialRecord,
  deleteMaterialRecord,
  getMaterialById,
  getMaterials,
  updateMaterialRecord
} from "../models/materialModel.js";

export const listMaterials = async (req, res) => {
  try {
    const { page = 1, search = "", all = "false" } = req.query;
    const materials = await getMaterials({
      page: Number(page),
      search,
      all: all === "true"
    });

    return res.status(200).json({
      success: true,
      message: "Materiales obtenidos correctamente",
      data: materials.items,
      pagination: {
        total: materials.total,
        page: materials.page,
        pageSize: materials.pageSize,
        totalPages: materials.totalPages
      }
    });
  } catch (error) {
    console.error("Error en listMaterials:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener materiales", data: null });
  }
};

export const createMaterial = async (req, res) => {
  try {
    const {
      nombre_material,
      categoria = "General",
      unidad_medida,
      precio_promedio_referencial = 0
    } = req.body;

    if (!nombre_material || !unidad_medida) {
      return res.status(400).json({ success: false, message: "Nombre y unidad de medida son obligatorios", data: null });
    }

    const material = await createMaterialRecord({
      nombre_material,
      categoria,
      unidad_medida,
      precio_promedio_referencial
    });

    return res.status(201).json({ success: true, message: "Material creado correctamente", data: material });
  } catch (error) {
    console.error("Error en createMaterial:", error.message);
    return res.status(500).json({ success: false, message: "Error al crear material", data: null });
  }
};

export const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const currentMaterial = await getMaterialById(id);

    if (!currentMaterial) {
      return res.status(404).json({ success: false, message: "Material no encontrado", data: null });
    }

    const material = await updateMaterialRecord({
      id,
      nombre_material: req.body.nombre_material ?? currentMaterial.nombre_material,
      categoria: req.body.categoria ?? currentMaterial.categoria,
      unidad_medida: req.body.unidad_medida ?? currentMaterial.unidad_medida,
      precio_promedio_referencial:
        req.body.precio_promedio_referencial ?? currentMaterial.precio_promedio_referencial
    });

    return res.status(200).json({ success: true, message: "Material actualizado correctamente", data: material });
  } catch (error) {
    console.error("Error en updateMaterial:", error.message);
    return res.status(500).json({ success: false, message: "Error al actualizar material", data: null });
  }
};

export const removeMaterial = async (req, res) => {
  try {
    const deleted = await deleteMaterialRecord(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Material no encontrado", data: null });
    }

    return res.status(200).json({ success: true, message: "Material eliminado correctamente", data: null });
  } catch (error) {
    console.error("Error en removeMaterial:", error.message);
    return res.status(500).json({ success: false, message: "Error al eliminar material", data: null });
  }
};
