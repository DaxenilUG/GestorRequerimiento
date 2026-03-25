"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  approveOrder,
  downloadOrderExcel,
  getApprovalBoard,
  rejectOrder
} from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function GerenciaAprobacionesPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    const response = await getApprovalBoard();
    setOrders(response.data || []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await loadOrders();
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudo cargar la bandeja de aprobaciones."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleApprove = async (id) => {
    try {
      setApprovingId(id);
      setError("");
      await approveOrder(id, { userId: user.id_usuario });
      await loadOrders();
    } catch (approveError) {
      setError(
        approveError.response?.data?.message ||
          "No se pudo aprobar el pedido."
      );
    } finally {
      setApprovingId(null);
    }
  };

  const handleReview = async (id) => {
    try {
      setReviewingId(id);
      setError("");
      await downloadOrderExcel(id);
    } catch (reviewError) {
      setError("No se pudo descargar el informe del requerimiento.");
    } finally {
      setReviewingId(null);
    }
  };

  const handleReject = async (id) => {
    try {
      setRejectingId(id);
      setError("");
      const motivo =
        window.prompt("Motivo de devolucion (opcional):", "") || "";
      await rejectOrder(id, {
        userId: user.id_usuario,
        motivo
      });
      await loadOrders();
    } catch (rejectError) {
      setError(
        rejectError.response?.data?.message ||
          "No se pudo devolver el pedido."
      );
    } finally {
      setRejectingId(null);
    }
  };

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Gerencia
        </p>
        <h1 className="mt-3 text-4xl font-black">Aprobaciones financieras</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Autoriza los pedidos cotizados para que compras pueda ejecutar la
          adquisicion y avanzar a entregas parciales.
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <div className="rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
            Cargando pedidos por aprobar...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : orders.length ? (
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
                    Solicitante
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Fecha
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
                {orders.map((order) => (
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
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      ${Number(order.costo_total_estimado || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleReview(order.id_pedido)}
                          disabled={reviewingId === order.id_pedido}
                          className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {reviewingId === order.id_pedido
                            ? "Descargando..."
                            : "Revisar Informe de Requerimiento"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApprove(order.id_pedido)}
                          disabled={approvingId === order.id_pedido}
                          className="rounded-2xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {approvingId === order.id_pedido
                            ? "Aprobando..."
                            : "Aprobar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(order.id_pedido)}
                          disabled={rejectingId === order.id_pedido}
                          className="rounded-2xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {rejectingId === order.id_pedido
                            ? "Devolviendo..."
                            : "Devolver"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
            No hay pedidos pendientes por aprobar.
          </div>
        )}
      </div>
    </section>
  );
}
