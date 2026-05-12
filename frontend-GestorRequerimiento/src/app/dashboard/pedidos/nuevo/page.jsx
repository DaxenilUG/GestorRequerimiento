"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getMaterials, getMyProjects, getProjects } from "@/services/catalogService";
import { createOrder } from "@/services/orderService";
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

export default function NuevoPedidoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [projectsResponse, materialsResponse] = await Promise.all([
          user?.rol === "Supervisor"
            ? getMyProjects(user.id_usuario)
            : getProjects(),
          getMaterials({ all: true })
        ]);

        const projectIdFromUrl = searchParams.get("projectId");
        const availableProjects = projectsResponse.data || [];

        setProjects(availableProjects);
        setMaterials(materialsResponse.data || []);
        setForm((previous) => ({
          ...previous,
          id_proyecto:
            projectIdFromUrl ||
            availableProjects[0]?.id_proyecto?.toString() ||
            "",
          lugar_entrega: previous.lugar_entrega || "SANTO DOMINGO"
        }));
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudieron cargar proyectos y materiales."
        );
      } finally {
        setLoading(false);
      }
    };

    if (user?.id_usuario) {
      loadDependencies();
    }
  }, [searchParams, user?.id_usuario, user?.rol]);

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

  const getOrderPayload = () => ({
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

  const summarizedDetails = form.detalle.filter(
    (item) => item.nombre_material && item.unidad_medida && item.cantidad_solicitada
  );

  const handleOpenConfirmModal = (event) => {
    event.preventDefault();
    setError("");

    const hasUploadingImage = form.detalle.some((item) => item.uploading_image);

    if (hasUploadingImage) {
      setError("Espera a que termine la carga de las imagenes antes de confirmar.");
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmCreateOrder = async () => {
    setSaving(true);
    setError("");

    try {
      const response = await createOrder(getOrderPayload());
      setShowConfirmModal(false);
      router.push(`/dashboard/pedidos/${response.data.id_pedido}`);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message || "No se pudo crear el pedido."
      );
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
          Selecciona el proyecto, agrega los materiales solicitados y genera el
          pedido para revision.
        </p>
      </div>

      <form
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={handleOpenConfirmModal}
      >
        <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Fecha del pedido: </span>
          {formatDateTime(new Date())}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label
              className="mb-2 block text-sm font-semibold text-slate-700"
              htmlFor="id_proyecto"
            >
              Proyecto
            </label>
            <select
              id="id_proyecto"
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
            <label
              className="mb-2 block text-sm font-semibold text-slate-700"
              htmlFor="lugar_entrega"
            >
              Lugar de entrega
            </label>
            <input
              id="lugar_entrega"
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
            <label
              className="mb-2 block text-sm font-semibold text-slate-700"
              htmlFor="link_gps_entrega"
            >
              Link GPS de entrega
            </label>
            <input
              id="link_gps_entrega"
              value={form.link_gps_entrega}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  link_gps_entrega: event.target.value
                }))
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
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">
                  Matriz de materiales
                </p>
                <h2 className="mt-1 text-lg font-black text-slate-900">
                  Lista numerada del pedido
                </h2>
              </div>
              <p className="text-sm text-slate-600">
                Cada fila representa una linea del requerimiento.
              </p>
            </div>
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
                        placeholder="Escribe para buscar o crear"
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
                        placeholder="U, Kg, M3..."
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
                        placeholder="Marca o detalle"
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
          className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Agregar fila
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

      {showConfirmModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4">
          <div className="w-full max-w-3xl rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
                  Confirmacion
                </p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">
                  Revisar pedido antes de guardar
                </h2>
                <p className="mt-3 text-sm text-slate-600">
                  ¿Estas seguro de que deseas generar este pedido?
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cerrar
              </button>
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-950 text-left text-xs font-bold uppercase tracking-[0.2em] text-slate-200">
                  <tr>
                    <th className="px-4 py-4">Material</th>
                    <th className="px-4 py-4">Unidad</th>
                    <th className="px-4 py-4">Cantidad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {summarizedDetails.map((item, index) => (
                    <tr key={`${item.nombre_material}-${index}`}>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {item.nombre_material}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {item.unidad_medida}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                        {item.cantidad_solicitada}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmCreateOrder}
                disabled={saving}
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? "Guardando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
