"use client";

import { useEffect, useState } from "react";
import EntityManager from "@/components/catalogs/EntityManager";
import {
  createProject,
  deleteProject,
  getProjects,
  getUsers,
  updateProject
} from "@/services/catalogService";

const columns = [
  { key: "codigo_obra", label: "Codigo" },
  { key: "nombre_obra", label: "Obra" },
  { key: "planta", label: "Planta" },
  { key: "ubicacion", label: "Ubicacion" },
  { key: "supervisor_asignado", label: "Supervisor" },
  { key: "estado", label: "Estado" },
  {
    key: "presupuesto_asignado",
    label: "Presupuesto",
    render: (item) => `$${Number(item.presupuesto_asignado || 0).toFixed(2)}`
  }
];

export default function ProyectosPage() {
  const [fields, setFields] = useState([]);

  useEffect(() => {
    const loadSupervisors = async () => {
      const response = await getUsers();
      const supervisors = (response.data || []).filter(
        (user) => user.rol === "Supervisor"
      );

      setFields([
        { name: "codigo_obra", label: "Codigo de obra", required: true },
        { name: "nombre_obra", label: "Nombre de la obra", required: true },
        { name: "planta", label: "Planta", required: true },
        { name: "ubicacion", label: "Ubicacion" },
        {
          name: "id_supervisor_asignado",
          label: "Supervisor asignado",
          type: "select",
          defaultValue: "",
          options: [
            { value: "", label: "Sin asignar" },
            ...supervisors.map((supervisor) => ({
              value: supervisor.id_usuario,
              label: supervisor.nombre
            }))
          ]
        },
        {
          name: "estado",
          label: "Estado",
          type: "select",
          required: true,
          defaultValue: "En curso",
          options: [
            { value: "En curso", label: "En curso" },
            { value: "Finalizado", label: "Finalizado" },
            { value: "Pausado", label: "Pausado" }
          ]
        },
        {
          name: "presupuesto_asignado",
          label: "Presupuesto",
          type: "number",
          step: "0.01",
          defaultValue: "0"
        },
        { name: "fecha_inicio", label: "Fecha de inicio", type: "date" }
      ]);
    };

    loadSupervisors();
  }, []);

  return (
    <EntityManager
      title="Gestion de Proyectos"
      description="Controla codigo de obra, planta, supervisor asignado, estados y presupuesto."
      fields={fields}
      fetchItems={getProjects}
      createItem={createProject}
      updateItem={updateProject}
      deleteItem={deleteProject}
      getItemKey={(item) => item.id_proyecto}
      columns={columns}
    />
  );
}
