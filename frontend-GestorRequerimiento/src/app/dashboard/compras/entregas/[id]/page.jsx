"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  getOrderById,
  markOrderPurchased,
  registerDeliveries
} from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function EntregasPedidoPage({ params }) {
  const router = useRouter();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [markingPurchase, setMarkingPurchase] = useState(false);
  const [error, setError] = useState("");

  const loadOrder = async () => {
    const response = await getOrderById(params.id);
    const nextOrder = response.data;
    setOrder(nextOrder);
    setForm(
      (nextOrder.detalle || []).map((item) => ({
        id_detalle: item.id_detalle,
        cantidad_recibida_actual: ""
      }))
    );
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await loadOrder();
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

  const summary = useMemo(() => {
    if (!order) {
      return {
        aprobado: 0,
        recibido: 0,
        saldo: 0
      };
    }

    return order.detalle.reduce(
      (accumulator, item) => {
        accumulator.aprobado += Number(item.cantidad_aprobada || 0);
        accumulator.recibido += Number(item.cantidad_recibida || 0);
        accumulator.saldo += Number(item.saldo_pendiente || 0);
        return accumulator;
      },
      { aprobado: 0, recibido: 0, saldo: 0 }
    );
  }, [order]);

  const handleChange = (index, value) => {
    setForm((previous) =>
      previous.map((item, currentIndex) =>
        currentIndex === index
          ? { ...item, cantidad_recibida_actual: value }
          : item
      )
    );
  };

  const autocompleteReceivedQuantities = () => {
    setForm((previous) =>
      previous.map((item, index) => ({
        ...item,
        cantidad_recibida_actual: order.detalle[index]?.saldo_pendiente || 0
      }))
    );
  };

  const clearReceivedQuantities = () => {
    setForm((previous) =>
      previous.map((item) => ({
        ...item,
        cantidad_recibida_actual: 0
      }))
    );
  };

  const handleMarkPurchased = async () => {
    try {
      setMarkingPurchase(true);
      setError("");
      await markOrderPurchased(params.id, { userId: user.id_usuario });
      await loadOrder();
    } catch (markError) {
      setError(
        markError.response?.data?.message ||
          "No se pudo marcar el pedido como comprado."
      );
    } finally {
      setMarkingPurchase(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await registerDeliveries(params.id, {
        userId: user.id_usuario,
        detalle: form.map((item) => ({
          id_detalle: item.id_detalle,
          cantidad_recibida_actual: Number(item.cantidad_recibida_actual || 0)
        }))
      });

      await loadOrder();
      router.refresh();
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "No se pudo registrar la entrega."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Cargando modulo de entregas...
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

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Logistica
        </p>
        <h1 className="mt-3 text-4xl font-black">
          Entregas del pedido #{order.id_pedido}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Registra recepciones parciales y controla el saldo pendiente hasta
          cerrar totalmente el requerimiento.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Estado</p>
          <p className="mt-3 text-2xl font-black text-slate-950">
            {order.estado_global}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Cantidad aprobada</p>
          <p className="mt-3 text-2xl font-black text-slate-950">
            {summary.aprobado}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Cantidad recibida</p>
          <p className="mt-3 text-2xl font-black text-slate-950">
            {summary.recibido}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Saldo pendiente</p>
          <p className="mt-3 text-2xl font-black text-amber-700">
            {summary.saldo}
          </p>
        </article>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/dashboard/compras/bandeja"
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Volver a bandeja
        </Link>

        {order.estado_global === "Aprobado" ? (
          <button
            type="button"
            onClick={handleMarkPurchased}
            disabled={markingPurchase}
            className="rounded-2xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {markingPurchase ? "Marcando compra..." : "Marcar como comprado"}
          </button>
        ) : null}
      </div>

      <form
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-950">
              Recepciones parciales
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Fecha de solicitud: {formatDateTime(order.fecha_solicitud)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={autocompleteReceivedQuantities}
            className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            Autocompletar Cantidades
          </button>
          <button
            type="button"
            onClick={clearReceivedQuantities}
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
                  Proveedor
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Aprobado
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Recibido
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Saldo
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Recepcion actual
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.detalle.map((item, index) => (
                <tr key={item.id_detalle}>
                  <td className="px-4 py-4 text-sm text-slate-900">
                    <p className="font-semibold">{item.nombre_material}</p>
                    <p className="mt-1 text-slate-500">{item.unidad_medida}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.proveedor || "Sin proveedor"}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.cantidad_aprobada}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.cantidad_recibida}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-amber-700">
                    {item.saldo_pendiente}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <input
                      type="number"
                      min="0"
                      max={item.saldo_pendiente}
                      step="0.01"
                      value={form[index]?.cantidad_recibida_actual ?? ""}
                      onChange={(event) =>
                        handleChange(index, event.target.value)
                      }
                      className="w-32 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-500 focus:bg-white"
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
          {saving ? "Registrando entrega..." : "Guardar recepciones"}
        </button>
      </form>
    </section>
  );
}
