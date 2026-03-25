"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getMaterials, getProjects } from "@/services/catalogService";
import { createOrder } from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

const emptyDetail = {
  id_material: "",
  nombre_material: "",
  unidad_medida: "",
  cantidad_solicitada: "",
  observacion: ""
};

export default function NuevoPedidoPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [form, setForm] = useState({
    id_proyecto: "",
    lugar_entrega: "",
    link_gps_entrega: "",
    es_urgente: false,
    detalle: [{ ...emptyDetail }]
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [projectsResponse, materialsResponse] = await Promise.all([
          getProjects(),
          getMaterials({ all: true })
        ]);

        setProjects(projectsResponse.data || []);
        setMaterials(materialsResponse.data || []);
        setForm((previous) => ({
          ...previous,
          id_proyecto: projectsResponse.data?.[0]?.id_proyecto?.toString() || "",
          lugar_entrega: previous.lugar_entrega || "SANTO DOMINGO"
        }));
      } catch (loadError) {
        setError(loadError.response?.data?.message || "No se pudieron cargar proyectos y materiales.");
      } finally {
        setLoading(false);
      }
    };

    loadDependencies();
  }, []);

  const updateLine = (index, name, value) => {
    setForm((previous) => ({
      ...previous,
      detalle: previous.detalle.map((item, currentIndex) =>
        currentIndex === index ? { ...item, [name]: value } : item
      )
    }));
  };

  const handleMaterialInput = (index, value) => {
    const matchedMaterial = materials.find(
      (material) => material.nombre_material.toLowerCase() === value.toLowerCase()
    );

    setForm((previous) => ({
      ...previous,
      detalle: previous.detalle.map((item, currentIndex) => {
        if (currentIndex !== index) {
          return item;
        }

        return {
          ...item,
          id_material: matchedMaterial ? matchedMaterial.id_material.toString() : "",
          nombre_material: value,
          unidad_medida: matchedMaterial ? matchedMaterial.unidad_medida : ""
        };
      })
    }));
  };

  const addLine = () => {
    setForm((previous) => ({
      ...previous,
      detalle: [...previous.detalle, { ...emptyDetail }]
    }));
  };

  const removeLine = (index) => {
    setForm((previous) => ({
      ...previous,
      detalle:
        previous.detalle.length === 1
          ? [{ ...emptyDetail }]
          : previous.detalle.filter((_, currentIndex) => currentIndex !== index)
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        id_proyecto: Number(form.id_proyecto),
        id_solicitante: user.id_usuario,
        lugar_entrega: form.lugar_entrega,
        link_gps_entrega: form.link_gps_entrega || null,
        es_urgente: form.es_urgente,
        detalle: form.detalle.map((item) => ({
          id_material: item.id_material ? Number(item.id_material) : null,
          nombre_material: item.nombre_material,
          unidad_medida: item.unidad_medida,
          cantidad_solicitada: Number(item.cantidad_solicitada),
          observacion: item.observacion || null
        }))
      };

      const response = await createOrder(payload);
      router.push(`/dashboard/pedidos/${response.data.id_pedido}`);
    } catch (submitError) {
      setError(submitError.response?.data?.message || "No se pudo crear el pedido.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Cargando formulario de pedido...
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Pedido nuevo
        </p>
        <h1 className="mt-3 text-4xl font-black">Registrar requerimiento</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Selecciona el proyecto, agrega los materiales solicitados y genera el pedido para revision.
        </p>
      </div>

      <form className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Fecha del pedido: </span>
          {formatDateTime(new Date())}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="id_proyecto">
            Proyecto
          </label>
          <select
            id="id_proyecto"
            value={form.id_proyecto}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, id_proyecto: event.target.value }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
            required
          >
            {projects.map((project) => (
              <option key={project.id_proyecto} value={project.id_proyecto}>
                {project.codigo_obra} - {project.nombre_obra}
              </option>
            ))}
          </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="lugar_entrega">
              Lugar de entrega
            </label>
            <input
              id="lugar_entrega"
              value={form.lugar_entrega}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, lugar_entrega: event.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="link_gps_entrega">
              Link GPS de entrega
            </label>
            <input
              id="link_gps_entrega"
              value={form.link_gps_entrega}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, link_gps_entrega: event.target.value }))
              }
              placeholder="https://maps.google.com/..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <label className="mt-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.es_urgente}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, es_urgente: event.target.checked }))
              }
            />
            Es urgente
          </label>
        </div>

        <div className="mt-8 space-y-4">
          {form.detalle.map((line, index) => (
            <div key={`${index}-${line.id_material}-${index}`} className="grid gap-4 rounded-2xl border border-slate-200 p-4 lg:grid-cols-[1.1fr_0.45fr_0.45fr_1fr_auto]">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Material
                </label>
                <input
                  type="text"
                  value={line.nombre_material}
                  onChange={(event) => handleMaterialInput(index, event.target.value)}
                  list={`materials-list-${index}`}
                  placeholder="Escribe para buscar o crear"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                  required
                />
                <datalist id={`materials-list-${index}`}>
                  {materials.map((material) => (
                    <option key={material.id_material} value={material.nombre_material}>
                      {material.nombre_material} - {material.unidad_medida}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Unidad
                </label>
                <input
                  type="text"
                  value={line.unidad_medida}
                  onChange={(event) => updateLine(index, "unidad_medida", event.target.value)}
                  placeholder="U, Kg, M3..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={line.cantidad_solicitada}
                  onChange={(event) =>
                    updateLine(index, "cantidad_solicitada", event.target.value)
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Observacion
                </label>
                <input
                  type="text"
                  value={line.observacion}
                  onChange={(event) =>
                    updateLine(index, "observacion", event.target.value)
                  }
                  placeholder="Marca o detalle"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeLine(index)}
                  className="rounded-2xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                >
                  Quitar
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addLine}
          className="mt-5 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Agregar linea
        </button>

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
          {saving ? "Generando pedido..." : "Crear pedido"}
        </button>
      </form>
    </section>
  );
}
