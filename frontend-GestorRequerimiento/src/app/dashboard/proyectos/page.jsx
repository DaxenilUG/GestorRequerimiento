"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createProject,
  deleteProject,
  getProjects,
  getUsers,
  updateProject
} from "@/services/catalogService";

const emptyForm = {
  codigo_obra: "",
  nombre_obra: "",
  planta: "",
  ubicacion: "",
  id_supervisor_asignado: "",
  estado: "En curso",
  presupuesto_asignado: "0",
  fecha_inicio: ""
};

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white";

export default function ProyectosPage() {
  const [projects, setProjects] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const [projectsResponse, usersResponse] = await Promise.all([
        getProjects(),
        getUsers()
      ]);

      setProjects(projectsResponse.data || []);
      setSupervisors(
        (usersResponse.data || []).filter((user) => user.rol === "Supervisor")
      );
    } catch (loadError) {
      setError(
        loadError.response?.data?.message ||
          "No se pudieron cargar los proyectos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const summary = useMemo(() => {
    return projects.reduce(
      (accumulator, project) => {
        accumulator.total += 1;
        accumulator.presupuesto += Number(project.presupuesto_asignado || 0);
        accumulator.invertido += Number(project.total_invertido || 0);
        accumulator.restante += Number(project.presupuesto_restante || 0);
        return accumulator;
      },
      { total: 0, presupuesto: 0, invertido: 0, restante: 0 }
    );
  }, [projects]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updateProject(editingId, form);
        setMessage("Proyecto actualizado correctamente.");
      } else {
        await createProject(form);
        setMessage("Proyecto creado correctamente.");
      }

      resetForm();
      await loadProjects();
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "No se pudo guardar el proyecto."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      setMessage("");
      await deleteProject(id);
      setMessage("Proyecto eliminado correctamente.");
      await loadProjects();
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
          "No se pudo eliminar el proyecto."
      );
    }
  };

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Proyectos
        </p>
        <h1 className="mt-3 text-4xl font-black">Control de obras</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Supervisa presupuesto, inversion acumulada y saldo restante por obra
          sobre los pedidos ya aprobados o ejecutados.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total de obras</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            {summary.total}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Presupuesto acumulado</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            ${summary.presupuesto.toFixed(2)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Inversion acumulada</p>
          <p className="mt-3 text-3xl font-black text-amber-700">
            ${summary.invertido.toFixed(2)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Presupuesto restante</p>
          <p className="mt-3 text-3xl font-black text-blue-700">
            ${summary.restante.toFixed(2)}
          </p>
        </article>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <form
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          onSubmit={handleSubmit}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">
                {editingId ? "Editar proyecto" : "Nuevo proyecto"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Registra codigo, planta, supervisor y presupuesto base.
              </p>
            </div>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancelar
              </button>
            ) : null}
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Codigo de obra
              </label>
              <input
                value={form.codigo_obra}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    codigo_obra: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Nombre de la obra
              </label>
              <input
                value={form.nombre_obra}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    nombre_obra: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Planta
              </label>
              <input
                value={form.planta}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    planta: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Ubicacion
              </label>
              <input
                value={form.ubicacion}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    ubicacion: event.target.value
                  }))
                }
                className={inputClassName}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Supervisor asignado
              </label>
              <select
                value={form.id_supervisor_asignado}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    id_supervisor_asignado: event.target.value
                  }))
                }
                className={inputClassName}
              >
                <option value="">Sin asignar</option>
                {supervisors.map((supervisor) => (
                  <option
                    key={supervisor.id_usuario}
                    value={supervisor.id_usuario}
                  >
                    {supervisor.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Estado
              </label>
              <select
                value={form.estado}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    estado: event.target.value
                  }))
                }
                className={inputClassName}
              >
                <option value="En curso">En curso</option>
                <option value="Finalizado">Finalizado</option>
                <option value="Pausado">Pausado</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Presupuesto
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.presupuesto_asignado}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    presupuesto_asignado: event.target.value
                  }))
                }
                className={inputClassName}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Fecha de inicio
              </label>
              <input
                type="date"
                value={form.fecha_inicio}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    fecha_inicio: event.target.value
                  }))
                }
                className={inputClassName}
              />
            </div>
          </div>

          {message ? (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          ) : null}

          {error ? (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear"}
          </button>
        </form>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">Obras</h2>
              <p className="mt-2 text-sm text-slate-500">
                Sigue el presupuesto y la inversion ya comprometida.
              </p>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            {loading ? (
              <div className="rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
                Cargando proyectos...
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Codigo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Obra
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Planta
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Supervisor
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Presupuesto
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Inversion Acumulada
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Restante
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.length ? (
                    projects.map((project) => (
                      <tr key={project.id_proyecto}>
                        <td className="px-4 py-4 text-sm text-slate-900">
                          {project.codigo_obra}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {project.nombre_obra}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {project.planta}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {project.supervisor_asignado || "Sin asignar"}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          ${Number(project.presupuesto_asignado || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-amber-700">
                          ${Number(project.total_invertido || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-blue-700">
                          ${Number(project.presupuesto_restante || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(project.id_proyecto);
                                setForm({
                                  codigo_obra: project.codigo_obra,
                                  nombre_obra: project.nombre_obra,
                                  planta: project.planta,
                                  ubicacion: project.ubicacion || "",
                                  id_supervisor_asignado:
                                    project.id_supervisor_asignado?.toString() || "",
                                  estado: project.estado,
                                  presupuesto_asignado:
                                    project.presupuesto_asignado || "0",
                                  fecha_inicio: project.fecha_inicio
                                    ? String(project.fecha_inicio).slice(0, 10)
                                    : ""
                                });
                              }}
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(project.id_proyecto)}
                              className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-8 text-center text-sm text-slate-500"
                      >
                        No hay proyectos registrados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
