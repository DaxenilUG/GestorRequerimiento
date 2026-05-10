"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getMaterials, getMyProjects, getProjects } from "@/services/catalogService";
import { getOrderById, updateOrder } from "@/services/orderService";
import { uploadImageToImgBb } from "@/services/uploadService";
import { formatDateTime } from "@/utils/date";

const emptyDetail = {
  id_material: "",
  nombre_material: "",
  unidad_medida: "",
  cantidad_solicitada: "",
  observacion: "",
  url_imagen_referencia: "",
  uploading_image: false
};

export default function EditarPedidoPage({ params }) {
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
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [projectsResponse, materialsResponse, orderResponse] =
          await Promise.all([
            user?.rol === "Supervisor"
              ? getMyProjects(user.id_usuario)
              : getProjects(),
            getMaterials({ all: true }),
            getOrderById(params.id)
          ]);

        const currentOrder = orderResponse.data;

        setProjects(projectsResponse.data || []);
        setMaterials(materialsResponse.data || []);
        setOrder(currentOrder);
        setForm({
          id_proyecto: currentOrder.id_proyecto.toString(),
          lugar_entrega: currentOrder.lugar_entrega || "",
          link_gps_entrega: currentOrder.link_gps_entrega || "",
          es_urgente: Boolean(currentOrder.es_urgente),
          detalle:
            currentOrder.detalle?.map((item) => ({
              id_material: item.id_material?.toString() || "",
              nombre_material: item.nombre_material || "",
              unidad_medida: item.unidad_medida || "",
              cantidad_solicitada: item.cantidad_solicitada || "",
              observacion: item.observacion || "",
              url_imagen_referencia: item.url_imagen_referencia || "",
              uploading_image: false
            })) || [{ ...emptyDetail }]
        });
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudo cargar el pedido para editar."
        );
      } finally {
        setLoading(false);
      }
    };

    if (user?.id_usuario) {
      loadDependencies();
    }
  }, [params.id, user?.id_usuario, user?.rol]);

  const updateLine = (index, changes) => {
    setForm((previous) => ({
      ...previous,
      detalle: previous.detalle.map((item, currentIndex) =>
        currentIndex === index ? { ...item, ...changes } : item
      )
    }));
  };

  const handleMaterialInput = (index, value) => {
    const matchedMaterial = materials.find(
      (material) => material.nombre_material.toLowerCase() === value.toLowerCase()
    );

    updateLine(index, {
      id_material: matchedMaterial ? String(matchedMaterial.id_material) : "",
      nombre_material: value,
      unidad_medida: matchedMaterial ? matchedMaterial.unidad_medida : ""
    });
  };

  const handleImageUpload = async (index, file) => {
    if (!file) {
      return;
    }

    updateLine(index, { uploading_image: true });
    setError("");

    try {
      const imageUrl = await uploadImageToImgBb(file);
      updateLine(index, {
        url_imagen_referencia: imageUrl,
        uploading_image: false
      });
    } catch (uploadError) {
      updateLine(index, {
        uploading_image: false,
        url_imagen_referencia: ""
      });
      setError(uploadError.message || "No se pudo subir la imagen.");
    }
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
      await updateOrder(params.id, {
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
          observacion: item.observacion || null,
          url_imagen_referencia: item.url_imagen_referencia || null
        }))
      });

      router.push(`/dashboard/pedidos/${params.id}`);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "No se pudo actualizar el pedido."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Cargando pedido...
      </section>
    );
  }

  if (error && !order) {
    return (
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-rose-700 shadow-sm">
        {error}
      </section>
    );
  }

  if (order?.estado_global !== "Sin revisar") {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-amber-800 shadow-sm">
        Este pedido ya no se puede editar porque su estado actual es{" "}
        {order.estado_global}.
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Editar pedido
        </p>
        <h1 className="mt-3 text-4xl font-black">
          Modificar requerimiento #{order.id_pedido}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Solo puedes editar pedidos que todavia se encuentren en estado Sin
          revisar.
        </p>
      </div>

      <form
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Fecha del pedido: </span>
          {formatDateTime(order.fecha_solicitud)}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Proyecto
            </label>
            <select
              value={form.id_proyecto}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  id_proyecto: event.target.value
                }))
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
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Lugar de entrega
            </label>
            <input
              value={form.lugar_entrega}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  lugar_entrega: event.target.value
                }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Link GPS de entrega
            </label>
            <input
              value={form.link_gps_entrega}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  link_gps_entrega: event.target.value
                }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <label className="mt-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.es_urgente}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  es_urgente: event.target.checked
                }))
              }
            />
            Es urgente
          </label>
        </div>

        <div className="mt-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-gradient-to-r from-slate-100 via-white to-slate-100 px-5 py-4">
            <h2 className="text-lg font-black text-slate-900">
              Lista numerada del pedido
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[1180px] table-fixed border-collapse">
              <thead>
                <tr className="bg-slate-950 text-left text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
                  <th className="w-16 border-b border-slate-800 px-4 py-4">N.</th>
                  <th className="border-b border-slate-800 px-4 py-4">Material</th>
                  <th className="w-36 border-b border-slate-800 px-4 py-4">Unidad</th>
                  <th className="w-36 border-b border-slate-800 px-4 py-4">Cantidad</th>
                  <th className="w-72 border-b border-slate-800 px-4 py-4">Observacion</th>
                  <th className="w-72 border-b border-slate-800 px-4 py-4">Imagen referencial</th>
                  <th className="w-32 border-b border-slate-800 px-4 py-4 text-center">Accion</th>
                </tr>
              </thead>
              <tbody>
                {form.detalle.map((line, index) => (
                  <tr
                    key={`${index}-${line.id_material}-${index}`}
                    className="align-top odd:bg-white even:bg-slate-50/80"
                  >
                    <td className="border-b border-slate-200 px-4 py-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-black text-slate-700 shadow-sm">
                        {index + 1}
                      </div>
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        Material
                      </label>
                      <input
                        type="text"
                        value={line.nombre_material}
                        onChange={(event) =>
                          handleMaterialInput(index, event.target.value)
                        }
                        list={`materials-list-${index}`}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        required
                      />
                      <datalist id={`materials-list-${index}`}>
                        {materials.map((material) => (
                          <option
                            key={material.id_material}
                            value={material.nombre_material}
                          >
                            {material.nombre_material} - {material.unidad_medida}
                          </option>
                        ))}
                      </datalist>
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        Unidad
                      </label>
                      <input
                        type="text"
                        value={line.unidad_medida}
                        onChange={(event) =>
                          updateLine(index, {
                            unidad_medida: event.target.value
                          })
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        required
                      />
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        Cantidad
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        value={line.cantidad_solicitada}
                        onChange={(event) =>
                          updateLine(index, {
                            cantidad_solicitada: event.target.value
                          })
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        required
                      />
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        Observacion
                      </label>
                      <input
                        type="text"
                        value={line.observacion}
                        onChange={(event) =>
                          updateLine(index, {
                            observacion: event.target.value
                          })
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      />
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        Imagen
                      </label>
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) =>
                            handleImageUpload(index, event.target.files?.[0])
                          }
                          className="w-full text-sm text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700"
                        />
                        {line.uploading_image ? (
                          <p className="mt-2 text-xs font-semibold text-blue-700">
                            Cargando...
                          </p>
                        ) : null}
                        {line.url_imagen_referencia ? (
                          <a
                            href={line.url_imagen_referencia}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex text-xs font-semibold text-blue-700 hover:text-blue-900"
                          >
                            Ver imagen subida
                          </a>
                        ) : (
                          <p className="mt-2 text-xs text-slate-500">
                            Sin imagen cargada
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="border-b border-slate-200 px-4 py-4">
                      <div className="flex h-full min-h-24 items-center justify-center">
                        <button
                          type="button"
                          onClick={() => removeLine(index)}
                          className="rounded-2xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          Quitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
          {saving ? "Guardando cambios..." : "Actualizar pedido"}
        </button>
      </form>
    </section>
  );
}
