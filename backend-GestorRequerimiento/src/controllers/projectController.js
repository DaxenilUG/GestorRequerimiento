import {
  createProjectRecord,
  deleteProjectRecord,
  getPendingProjects,
  getProjectById,
  getProjectHistory,
  getProjects,
  getProjectsBySupervisor,
  updateProjectRecord
} from "../models/projectModel.js";

export const listProjects = async (req, res) => {
  try {
    const projects = await getProjects();
    return res.status(200).json({ success: true, message: "Proyectos obtenidos correctamente", data: projects });
  } catch (error) {
    console.error("Error en listProjects:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener proyectos", data: null });
  }
};

export const listMyProjects = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, message: "El userId es obligatorio", data: null });
    }

    const projects = await getProjectsBySupervisor(Number(userId));
    return res.status(200).json({ success: true, message: "Mis proyectos obtenidos correctamente", data: projects });
  } catch (error) {
    console.error("Error en listMyProjects:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener Mis Proyectos", data: null });
  }
};

export const listProjectHistory = async (req, res) => {
  try {
    const projects = await getProjectHistory();
    return res.status(200).json({ success: true, message: "Historial global obtenido correctamente", data: projects });
  } catch (error) {
    console.error("Error en listProjectHistory:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener historial global", data: null });
  }
};

export const listPendingProjects = async (req, res) => {
  try {
    const projects = await getPendingProjects();
    return res.status(200).json({ success: true, message: "Proyectos por aprobacion obtenidos correctamente", data: projects });
  } catch (error) {
    console.error("Error en listPendingProjects:", error.message);
    return res.status(500).json({ success: false, message: "Error al obtener proyectos por aprobacion", data: null });
  }
};

export const createProject = async (req, res) => {
  try {
    const {
      codigo_obra,
      nombre_obra,
      planta,
      ubicacion = null,
      id_supervisor_asignado = null,
      estado = "En curso",
      presupuesto_asignado = 0,
      fecha_inicio = null
    } = req.body;

    const supervisorAsignado =
      id_supervisor_asignado === "" || id_supervisor_asignado === null
        ? null
        : Number(id_supervisor_asignado);

    if (!codigo_obra || !nombre_obra || !planta) {
      return res.status(400).json({ success: false, message: "Codigo de obra, nombre de obra y planta son obligatorios", data: null });
    }

    const project = await createProjectRecord({
      codigo_obra,
      nombre_obra,
      planta,
      ubicacion,
      id_supervisor_asignado: supervisorAsignado,
      estado,
      presupuesto_asignado,
      fecha_inicio
    });

    return res.status(201).json({ success: true, message: "Proyecto creado correctamente", data: project });
  } catch (error) {
    console.error("Error en createProject:", error.message);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "El codigo de obra ya existe", data: null });
    }
    return res.status(500).json({ success: false, message: "Error al crear proyecto", data: null });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const currentProject = await getProjectById(id);

    if (!currentProject) {
      return res.status(404).json({ success: false, message: "Proyecto no encontrado", data: null });
    }

    const supervisorAsignado =
      req.body.id_supervisor_asignado === ""
        ? null
        : req.body.id_supervisor_asignado ?? currentProject.id_supervisor_asignado;

    const project = await updateProjectRecord({
      id,
      codigo_obra: req.body.codigo_obra ?? currentProject.codigo_obra,
      nombre_obra: req.body.nombre_obra ?? currentProject.nombre_obra,
      planta: req.body.planta ?? currentProject.planta,
      ubicacion: req.body.ubicacion ?? currentProject.ubicacion,
      id_supervisor_asignado:
        supervisorAsignado === null ? null : Number(supervisorAsignado),
      estado: req.body.estado ?? currentProject.estado,
      presupuesto_asignado:
        req.body.presupuesto_asignado ?? currentProject.presupuesto_asignado,
      fecha_inicio: req.body.fecha_inicio ?? currentProject.fecha_inicio
    });

    return res.status(200).json({ success: true, message: "Proyecto actualizado correctamente", data: project });
  } catch (error) {
    console.error("Error en updateProject:", error.message);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "El codigo de obra ya existe", data: null });
    }
    return res.status(500).json({ success: false, message: "Error al actualizar proyecto", data: null });
  }
};

export const removeProject = async (req, res) => {
  try {
    const deleted = await deleteProjectRecord(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Proyecto no encontrado", data: null });
    }

    return res.status(200).json({ success: true, message: "Proyecto eliminado correctamente", data: null });
  } catch (error) {
    console.error("Error en removeProject:", error.message);
    return res.status(500).json({ success: false, message: "Error al eliminar proyecto", data: null });
  }
};
