import {
  createProviderRecord,
  deleteProviderRecord,
  getProviderById,
  getProviders,
  updateProviderRecord
} from "../models/providerModel.js";

export const listProviders = async (req, res) => {
  try {
    const providers = await getProviders();
    return res.status(200).json({ success: true, message: "Proveedores obtenidos correctamente", data: providers });
  } catch (error) {
    console.error("Error en listProviders:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener proveedores", data: null });
  }
};

export const createProvider = async (req, res) => {
  try {
    const {
      nombre_empresa,
      contacto = null,
      telefono = null,
      email = null
    } = req.body;

    if (!nombre_empresa) {
      return res.status(400).json({ success: false, message: "El nombre de la empresa es obligatorio", data: null });
    }

    const provider = await createProviderRecord({
      nombre_empresa,
      contacto,
      telefono,
      email
    });

    return res.status(201).json({ success: true, message: "Proveedor creado correctamente", data: provider });
  } catch (error) {
    console.error("Error en createProvider:", error.message);
    return res.status(500).json({ success: false, message: "Error al crear proveedor", data: null });
  }
};

export const updateProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const currentProvider = await getProviderById(id);

    if (!currentProvider) {
      return res.status(404).json({ success: false, message: "Proveedor no encontrado", data: null });
    }

    const provider = await updateProviderRecord({
      id,
      nombre_empresa: req.body.nombre_empresa ?? currentProvider.nombre_empresa,
      contacto: req.body.contacto ?? currentProvider.contacto,
      telefono: req.body.telefono ?? currentProvider.telefono,
      email: req.body.email ?? currentProvider.email
    });

    return res.status(200).json({ success: true, message: "Proveedor actualizado correctamente", data: provider });
  } catch (error) {
    console.error("Error en updateProvider:", error.message);
    return res.status(500).json({ success: false, message: "Error al actualizar proveedor", data: null });
  }
};

export const removeProvider = async (req, res) => {
  try {
    const deleted = await deleteProviderRecord(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Proveedor no encontrado", data: null });
    }

    return res.status(200).json({ success: true, message: "Proveedor eliminado correctamente", data: null });
  } catch (error) {
    console.error("Error en removeProvider:", error.message);
    return res.status(500).json({ success: false, message: "Error al eliminar proveedor", data: null });
  }
};
