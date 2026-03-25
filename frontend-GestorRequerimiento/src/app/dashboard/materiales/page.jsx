"use client";

import { useEffect, useState } from "react";
import {
  createMaterial,
  deleteMaterial,
  getMaterials,
  updateMaterial
} from "@/services/catalogService";

const emptyForm = {
  nombre_material: "",
  categoria: "General",
  unidad_medida: "",
  precio_promedio_referencial: "0"
};

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white";

export default function MaterialesPage() {
  const [materials, setMaterials] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 15,
    totalPages: 1
  });
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadMaterials = async (page = pagination.page, currentSearch = search) => {
    setLoading(true);
    setError("");

    try {
      const response = await getMaterials({
        page,
        search: currentSearch
      });

      setMaterials(response.data || []);
      setPagination(
        response.pagination || {
          total: 0,
          page: 1,
          pageSize: 15,
          totalPages: 1
        }
      );
    } catch (loadError) {
      setError(
        loadError.response?.data?.message ||
          "No se pudieron cargar los materiales."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials(1, search);
  }, [search]);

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
        await updateMaterial(editingId, form);
        setMessage("Material actualizado correctamente.");
      } else {
        await createMaterial(form);
        setMessage("Material creado correctamente.");
      }

      resetForm();
      await loadMaterials(pagination.page, search);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "No se pudo guardar el material."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      setMessage("");
      await deleteMaterial(id);
      setMessage("Material eliminado correctamente.");
      await loadMaterials(pagination.page, search);
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
          "No se pudo eliminar el material."
      );
    }
  };

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Catalogo
        </p>
        <h1 className="mt-3 text-4xl font-black">Materiales</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Busca rapido en el catalogo y administra materiales con paginacion
          para mantener una carga liviana.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <form
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          onSubmit={handleSubmit}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">
                {editingId ? "Editar material" : "Nuevo material"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Registra nombre, categoria, unidad y precio referencial.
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
                Material
              </label>
              <input
                value={form.nombre_material}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    nombre_material: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Categoria
              </label>
              <input
                value={form.categoria}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    categoria: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Unidad de medida
              </label>
              <input
                value={form.unidad_medida}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    unidad_medida: event.target.value
                  }))
                }
                className={inputClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Precio referencial
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.precio_promedio_referencial}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    precio_promedio_referencial: event.target.value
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">Catalogo</h2>
              <p className="mt-2 text-sm text-slate-500">
                Total registrados: {pagination.total}
              </p>
            </div>

            <input
              value={search}
              onChange={(event) => {
                setPagination((previous) => ({ ...previous, page: 1 }));
                setSearch(event.target.value);
              }}
              placeholder="Buscar material, categoria o unidad"
              className="w-full max-w-sm rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="mt-6 overflow-x-auto">
            {loading ? (
              <div className="rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
                Cargando materiales...
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Material
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Categoria
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Unidad
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Precio
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {materials.length ? (
                    materials.map((material) => (
                      <tr key={material.id_material}>
                        <td className="px-4 py-4 text-sm text-slate-900">
                          {material.nombre_material}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {material.categoria}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          {material.unidad_medida}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-700">
                          $
                          {Number(
                            material.precio_promedio_referencial || 0
                          ).toFixed(2)}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(material.id_material);
                                setForm({
                                  nombre_material: material.nombre_material,
                                  categoria: material.categoria,
                                  unidad_medida: material.unidad_medida,
                                  precio_promedio_referencial:
                                    material.precio_promedio_referencial
                                });
                              }}
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(material.id_material)}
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
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-slate-500"
                      >
                        No hay materiales para el filtro actual.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => loadMaterials(pagination.page - 1, search)}
              disabled={pagination.page <= 1 || loading}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Anterior
            </button>

            <p className="text-sm font-semibold text-slate-600">
              Pagina {pagination.page} de {pagination.totalPages}
            </p>

            <button
              type="button"
              onClick={() => loadMaterials(pagination.page + 1, search)}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
