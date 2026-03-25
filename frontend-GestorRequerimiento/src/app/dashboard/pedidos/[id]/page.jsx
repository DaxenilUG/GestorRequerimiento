"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { downloadOrderExcel, getOrderById } from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function PedidoDetallePage({ params }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const response = await getOrderById(params.id);
        setOrder(response.data);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "No se pudo cargar el pedido.");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [params.id]);

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Cargando detalle del pedido...
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-8 shadow-sm text-rose-700">
        {error || "Pedido no encontrado."}
      </section>
    );
  }

  const handleDownloadExcel = async () => {
    try {
      setDownloading(true);
      await downloadOrderExcel(order.id_pedido);
    } catch (downloadError) {
      setError("No se pudo descargar el Excel del pedido.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
              Pedido #{order.id_pedido}
            </p>
            <h1 className="mt-3 text-4xl font-black">{order.nombre_obra}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              Estado actual: {order.estado_global}. Solicitado por {order.solicitante}.
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-200">
              Fecha de solicitud: {formatDateTime(order.fecha_solicitud)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadExcel}
              disabled={downloading}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {downloading ? "Descargando..." : "Descargar Requerimiento Excel"}
            </button>
            {order.estado_global === "Sin revisar" ? (
              <Link
                href={`/dashboard/pedidos/${order.id_pedido}/editar`}
                className="rounded-2xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Editar pedido
              </Link>
            ) : null}
          </div>
        </div>
        {order.es_urgente ? (
          <span className="mt-4 inline-flex rounded-full bg-rose-500/20 px-3 py-1 text-sm font-bold text-rose-100">
            Pedido urgente
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Proyecto</p>
          <p className="mt-3 text-2xl font-bold text-slate-950">{order.codigo_obra}</p>
          <p className="mt-2 text-sm text-slate-500">{order.nombre_obra}</p>
          <p className="mt-1 text-sm text-slate-500">Planta: {order.planta}</p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Entrega</p>
          <p className="mt-3 text-2xl font-bold text-slate-950">{order.lugar_entrega}</p>
          <p className="mt-2 text-sm text-slate-500">
            {order.link_gps_entrega || "Sin link GPS"}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Costo estimado</p>
          <p className="mt-3 text-2xl font-bold text-slate-950">
            ${Number(order.costo_total_estimado || 0).toFixed(2)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Lineas</p>
          <p className="mt-3 text-2xl font-bold text-slate-950">{order.detalle.length}</p>
        </article>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-black text-slate-950">Detalle de materiales</h2>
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
                  Unidad
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Solicitada
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Aprobada
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Recibida
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Saldo
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Precio
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Observacion
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.detalle.map((item) => (
                <tr key={item.id_detalle}>
                  <td className="px-4 py-4 text-sm text-slate-900">{item.nombre_material}</td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.proveedor || "Pendiente"}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">{item.unidad_medida}</td>
                  <td className="px-4 py-4 text-sm text-slate-700">{item.cantidad_solicitada}</td>
                  <td className="px-4 py-4 text-sm text-slate-700">{item.cantidad_aprobada}</td>
                  <td className="px-4 py-4 text-sm text-slate-700">{item.cantidad_recibida}</td>
                  <td className="px-4 py-4 text-sm font-semibold text-amber-700">
                    {item.saldo_pendiente}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    ${Number(item.precio_unitario_real || 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {item.observacion || "Sin observacion"}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700">{item.estado_linea}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-black text-slate-950">Auditoria</h2>
        <div className="mt-6 space-y-4">
          {order.auditoria.map((item) => (
            <article key={item.id_auditoria} className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                {item.usuario} cambio el estado a {item.estado_nuevo}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Estado anterior: {item.estado_anterior || "Sin estado previo"}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
