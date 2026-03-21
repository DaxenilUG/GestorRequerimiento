"use client";

import { useEffect, useState } from "react";

const inputClassName =
  "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white";

export default function EntityManager({
  title,
  description,
  fields,
  fetchItems,
  createItem,
  updateItem,
  deleteItem,
  getItemKey,
  columns
}) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(
    fields.reduce((accumulator, field) => {
      accumulator[field.name] = field.defaultValue ?? "";
      return accumulator;
    }, {})
  );
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    resetForm();
  }, [fields]);

  const resetForm = () => {
    setForm(
      fields.reduce((accumulator, field) => {
        accumulator[field.name] = field.defaultValue ?? "";
        return accumulator;
      }, {})
    );
    setEditingId(null);
  };

  const loadItems = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetchItems();
      setItems(response.data || []);
    } catch (loadError) {
      setError(loadError.response?.data?.message || "No se pudieron cargar los registros.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updateItem(editingId, form);
        setMessage("Registro actualizado correctamente.");
      } else {
        await createItem(form);
        setMessage("Registro creado correctamente.");
      }

      resetForm();
      await loadItems();
    } catch (submitError) {
      setError(submitError.response?.data?.message || "No se pudo guardar el registro.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    const nextForm = {};

    fields.forEach((field) => {
      nextForm[field.name] = item[field.name] ?? field.defaultValue ?? "";
    });

    setForm(nextForm);
    setEditingId(getItemKey(item));
    setMessage("");
    setError("");
  };

  const handleDelete = async (item) => {
    const itemId = getItemKey(item);

    setError("");
    setMessage("");

    try {
      await deleteItem(itemId);
      setMessage("Registro eliminado correctamente.");

      if (editingId === itemId) {
        resetForm();
      }

      await loadItems();
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || "No se pudo eliminar el registro.");
    }
  };

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Sprint 2
        </p>
        <h1 className="mt-3 text-4xl font-black">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          {description}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <form className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">
                {editingId ? "Editar registro" : "Nuevo registro"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Completa la informacion para gestionar este catalogo.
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
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor={field.name}>
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    id={field.name}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    className={inputClassName}
                    required={field.required}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type || "text"}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder || ""}
                    className={inputClassName}
                    required={field.required}
                    step={field.step}
                  />
                )}
              </div>
            ))}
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
              <h2 className="text-2xl font-black text-slate-950">Registros</h2>
              <p className="mt-2 text-sm text-slate-500">
                Visualiza, edita y elimina informacion registrada.
              </p>
            </div>

            <button
              type="button"
              onClick={loadItems}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Recargar
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            {loading ? (
              <div className="rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
                Cargando registros...
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.length ? (
                    items.map((item) => (
                      <tr key={getItemKey(item)}>
                        {columns.map((column) => (
                          <td key={column.key} className="px-4 py-4 text-sm text-slate-700">
                            {column.render ? column.render(item) : item[column.key] ?? "-"}
                          </td>
                        ))}
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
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
                        colSpan={columns.length + 1}
                        className="px-4 py-8 text-center text-sm text-slate-500"
                      >
                        No hay registros disponibles.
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
