"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getProviders } from "@/services/catalogService";
import { getOrderById, quoteOrder } from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function CotizarPedidoPage({ params }) {
  const router = useRouter();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [providers, setProviders] = useState([]);
  const [form, setForm] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [orderResponse, providersResponse] = await Promise.all([
          getOrderById(params.id),
          getProviders()
        ]);

        const nextOrder = orderResponse.data;
        setOrder(nextOrder);
        setProviders(providersResponse.data || []);
        setForm(
          (nextOrder.detalle || []).map((item) => ({
            id_detalle: item.id_detalle,
            id_proveedor: item.id_proveedor ? item.id_proveedor.toString() : "",
            cantidad_aprobada: item.cantidad_aprobada || item.cantidad_solicitada,
            precio_unitario_real: item.precio_unitario_real || "",
            observacion: item.observacion || ""
          }))
        );
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudo cargar la informacion del pedido."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleChange = (index, name, value) => {
    setForm((previous) =>
      previous.map((item, currentIndex) =>
        currentIndex === index ? { ...item, [name]: value } : item
      )
    );
  };

  const autocompleteApprovedQuantities = () => {
    setForm((previous) =>
      previous.map((item, index) => ({
        ...item,
        cantidad_aprobada: order.detalle[index]?.cantidad_solicitada || 0
      }))
    );
  };

  const clearApprovedQuantities = () => {
    setForm((previous) =>
      previous.map((item) => ({
        ...item,
        cantidad_aprobada: 0
      }))
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await quoteOrder(params.id, {
        userId: user.id_usuario,
        detalle: form.map((item) => ({
          id_detalle: item.id_detalle,
          id_proveedor: Number(item.id_proveedor),
          cantidad_aprobada: Number(item.cantidad_aprobada),
          precio_unitario_real: Number(item.precio_unitario_real),
          observacion: item.observacion || null
        }))
      });

      router.push("/dashboard/compras/bandeja");
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "No se pudo guardar la cotizacion."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Cargando pedido para cotizar...
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-rose-700 shadow-sm">
        {error || "Pedido no encontrado."}
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Compras
        </p>
        <h1 className="mt-3 text-4xl font-black">
          Cotizar pedido #{order.id_pedido}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Asigna proveedor, cantidad aprobada y precio unitario por cada linea
          para enviar el pedido a aprobacion financiera.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Proyecto</p>
          <p className="mt-3 text-2xl font-black text-slate-950">
            {order.codigo_obra}
          </p>
          <p className="mt-2 text-sm text-slate-500">{order.nombre_obra}</p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Supervisor</p>
          <p className="mt-3 text-2xl font-black text-slate-950">
            {order.solicitante}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Fecha de solicitud</p>
          <p className="mt-3 text-lg font-bold text-slate-950">
            {formatDateTime(order.fecha_solicitud)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Lugar de entrega</p>
          <p className="mt-3 text-lg font-bold text-slate-950">
            {order.lugar_entrega}
          </p>
        </article>
      </div>

      <form
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-950">
              Lineas del requerimiento
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Completa los datos financieros para enviar a gerencia.
            </p>
          </div>
          <Link
            href="/dashboard/compras/bandeja"
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Volver
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={autocompleteApprovedQuantities}
            className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            Autocompletar Cantidades
          </button>
          <button
            type="button"
            onClick={clearApprovedQuantities}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Vaciar Todo
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Material
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Unidad
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Cant. solicitada
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Proveedor
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Cant. aprobada
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Precio unitario
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Observacion
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.detalle.map((item, index) => (
                <tr key={item.id_detalle}>
                  <td className="px-4 py-4 text-sm text-slate-900">
                    {item.nombre_material}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.unidad_medida}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.cantidad_solicitada}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <select
                      value={form[index]?.id_proveedor || ""}
                      onChange={(event) =>
                        handleChange(index, "id_proveedor", event.target.value)
                      }
                      className="w-44 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-500 focus:bg-white"
                      required
                    >
                      <option value="">Selecciona</option>
                      {providers.map((provider) => (
                        <option
                          key={provider.id_proveedor}
                          value={provider.id_proveedor}
                        >
                          {provider.nombre_empresa}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      max={item.cantidad_solicitada}
                      value={form[index]?.cantidad_aprobada ?? ""}
                      onChange={(event) =>
                        handleChange(index, "cantidad_aprobada", event.target.value)
                      }
                      className="w-28 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-500 focus:bg-white"
                      required
                    />
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form[index]?.precio_unitario_real ?? ""}
                      onChange={(event) =>
                        handleChange(
                          index,
                          "precio_unitario_real",
                          event.target.value
                        )
                      }
                      className="w-32 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-500 focus:bg-white"
                      required
                    />
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <input
                      type="text"
                      value={form[index]?.observacion ?? ""}
                      onChange={(event) =>
                        handleChange(index, "observacion", event.target.value)
                      }
                      className="w-52 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? "Guardando cotizacion..." : "Enviar a aprobacion"}
        </button>
      </form>
    </section>
  );
}
