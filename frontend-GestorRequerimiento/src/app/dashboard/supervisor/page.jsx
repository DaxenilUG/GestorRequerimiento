"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getOrderSummary } from "@/services/orderService";

export default function SupervisorPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const response = await getOrderSummary(user.id_usuario);
        setSummary(response.data);
      } catch (loadError) {
        setError(loadError.response?.data?.message || "No se pudo cargar el resumen del supervisor.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id_usuario) {
      loadSummary();
    }
  }, [user?.id_usuario]);

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Supervisor
        </p>
        <h1 className="mt-3 text-4xl font-black">Centro operativo de pedidos</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Controla tus requerimientos, registra nuevos pedidos y da seguimiento al estado de compra.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Pedidos generados</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            {loading ? "..." : summary?.metrics?.total_pedidos || 0}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Costo estimado</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            ${loading ? "..." : Number(summary?.metrics?.total_estimado || 0).toFixed(2)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Accion rapida</p>
          <Link
            href="/dashboard/pedidos/nuevo"
            className="mt-3 inline-flex rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Nuevo pedido
          </Link>
        </article>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-950">Estados</h2>
            <Link href="/dashboard/pedidos/historial" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
              Ver historial
            </Link>
          </div>

          {error ? (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {(summary?.by_status || []).map((item) => (
                <div key={item.estado_global} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-semibold text-slate-700">{item.estado_global}</span>
                  <span className="text-sm font-black text-slate-950">{item.cantidad}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950">Pedidos recientes</h2>
          <div className="mt-6 space-y-3">
            {(summary?.recent || []).map((order) => (
              <Link
                key={order.id_pedido}
                href={`/dashboard/pedidos/${order.id_pedido}`}
                className="block rounded-2xl border border-slate-200 px-4 py-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <p className="text-sm font-black text-slate-950">
                  Pedido #{order.id_pedido} - {order.nombre_obra}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {order.estado_global} | ${Number(order.costo_total_estimado || 0).toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
