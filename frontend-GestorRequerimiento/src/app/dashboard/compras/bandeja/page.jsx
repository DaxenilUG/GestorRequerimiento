"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getPurchaseBoard } from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

const statusStyles = {
  "Sin revisar": "bg-slate-100 text-slate-700",
  Cotizando: "bg-amber-100 text-amber-800",
  "Por aprobación": "bg-violet-100 text-violet-800",
  Aprobado: "bg-emerald-100 text-emerald-800",
  Comprado: "bg-blue-100 text-blue-800",
  Enviado: "bg-cyan-100 text-cyan-800",
  Cerrado: "bg-slate-200 text-slate-800"
};

export default function ComprasBandejaPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await getPurchaseBoard();
        setOrders(response.data || []);
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudo cargar la bandeja de compras."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const metrics = useMemo(() => {
    return orders.reduce(
      (accumulator, order) => {
        accumulator.total += 1;
        accumulator.urgent += order.es_urgente ? 1 : 0;
        accumulator.pendingApproval +=
          order.estado_global === "Por aprobación" ? 1 : 0;
        accumulator.inDelivery +=
          order.estado_global === "Comprado" || order.estado_global === "Enviado"
            ? 1
            : 0;
        return accumulator;
      },
      { total: 0, urgent: 0, pendingApproval: 0, inDelivery: 0 }
    );
  }, [orders]);

  const availableStatuses = [
    "Todos",
    ...Array.from(new Set(orders.map((order) => order.estado_global)))
  ];

  const filteredOrders =
    statusFilter === "Todos"
      ? orders
      : orders.filter((order) => order.estado_global === statusFilter);

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Compras
        </p>
        <h1 className="mt-3 text-4xl font-black">Bandeja operativa</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Revisa requerimientos, cotiza materiales, registra compras y controla
          las entregas parciales hasta el cierre del pedido.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Pedidos activos</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            {loading ? "..." : metrics.total}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Urgentes</p>
          <p className="mt-3 text-3xl font-black text-rose-600">
            {loading ? "..." : metrics.urgent}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Esperando gerencia</p>
          <p className="mt-3 text-3xl font-black text-violet-700">
            {loading ? "..." : metrics.pendingApproval}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">En logistica</p>
          <p className="mt-3 text-3xl font-black text-blue-700">
            {loading ? "..." : metrics.inDelivery}
          </p>
        </article>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-950">
              Requerimientos en proceso
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Cotiza cuando el pedido este en revision y pasa a entregas cuando
              ya cuente con aprobacion financiera.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white"
          >
            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
            Cargando bandeja...
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : filteredOrders.length ? (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Pedido
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Obra
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Solicitante
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Total
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Accion
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const isQuotationStage = [
                    "Sin revisar",
                    "Cotizando",
                    "Por aprobación"
                  ].includes(order.estado_global);
                  const targetHref = isQuotationStage
                    ? `/dashboard/compras/cotizar/${order.id_pedido}`
                    : `/dashboard/compras/entregas/${order.id_pedido}`;

                  return (
                    <tr key={order.id_pedido}>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                        #{order.id_pedido}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        <p className="font-semibold text-slate-900">
                          {order.codigo_obra}
                        </p>
                        <p className="mt-1 text-slate-500">{order.nombre_obra}</p>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {order.solicitante}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {formatDateTime(order.fecha_solicitud)}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              statusStyles[order.estado_global] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {order.estado_global}
                          </span>
                          {order.es_urgente ? (
                            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                              Urgente
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        ${Number(order.costo_total_estimado || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <Link
                          href={targetHref}
                          className="inline-flex rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          {isQuotationStage ? "Cotizar" : "Gestionar entregas"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
            No hay pedidos para el filtro seleccionado.
          </div>
        )}
      </div>
    </section>
  );
}
