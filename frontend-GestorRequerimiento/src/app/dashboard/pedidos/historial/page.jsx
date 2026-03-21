"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getOrders } from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function HistorialPedidosPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await getOrders(user.id_usuario);
        setOrders(response.data || []);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "No se pudo cargar el historial.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id_usuario) {
      loadOrders();
    }
  }, [user?.id_usuario]);

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Historial
        </p>
        <h1 className="mt-3 text-4xl font-black">Pedidos registrados</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Revisa todos los pedidos creados, su estado actual y el costo estimado acumulado.
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <p className="text-sm text-slate-500">Cargando historial...</p>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Pedido
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Proyecto
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Entrega
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Costo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Accion
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length ? (
                  orders.map((order) => (
                    <tr key={order.id_pedido}>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                        #{order.id_pedido}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{order.nombre_obra}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        <div className="flex items-center gap-2">
                          <span>{order.estado_global}</span>
                          {order.es_urgente ? (
                            <span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-bold text-rose-700">
                              Urgente
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {formatDateTime(order.fecha_solicitud)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{order.lugar_entrega}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        ${Number(order.costo_total_estimado || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <Link
                          href={`/dashboard/pedidos/${order.id_pedido}`}
                          className="font-semibold text-blue-700 hover:text-blue-900"
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                      Aun no hay pedidos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
