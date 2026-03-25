"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getProjects } from "@/services/catalogService";
import {
  getApprovalBoard,
  getManagementKpis,
  getPurchaseBoard
} from "@/services/orderService";
import { formatDateTime } from "@/utils/date";

export default function GerenciaPage() {
  const [approvalOrders, setApprovalOrders] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [approvalResponse, purchaseResponse, kpiResponse, projectResponse] =
          await Promise.all([
          getApprovalBoard(),
          getPurchaseBoard(),
          getManagementKpis(),
          getProjects()
        ]);

        setApprovalOrders(approvalResponse.data || []);
        setPurchaseOrders(purchaseResponse.data || []);
        setKpis(kpiResponse.data);
        setProjects(projectResponse.data || []);
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "No se pudo cargar el panel ejecutivo."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const metrics = useMemo(() => {
    return {
      pendingApproval:
        kpis?.pendientes_aprobacion ?? approvalOrders.length,
      spentThisMonth: kpis?.total_gastado_mes ?? 0,
      urgentActive: purchaseOrders.filter((order) => order.es_urgente).length,
      remainingBudget: projects.reduce(
        (total, project) => total + Number(project.presupuesto_restante || 0),
        0
      )
    };
  }, [approvalOrders, kpis, projects, purchaseOrders]);

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Gerencia
        </p>
        <h1 className="mt-3 text-4xl font-black">Panel financiero</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
          Supervisa requerimientos por aprobar, prioridad operativa y monto
          comprometido en compras en curso.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Pendientes por aprobar</p>
          <p className="mt-3 text-3xl font-black text-violet-700">
            {loading ? "..." : metrics.pendingApproval}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total gastado este mes</p>
          <p className="mt-3 text-3xl font-black text-slate-950">
            ${loading ? "..." : metrics.spentThisMonth.toFixed(2)}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Urgentes activos</p>
          <p className="mt-3 text-3xl font-black text-rose-600">
            {loading ? "..." : metrics.urgentActive}
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Presupuesto restante por obra</p>
          <p className="mt-3 text-3xl font-black text-blue-700">
            ${loading ? "..." : metrics.remainingBudget.toFixed(2)}
          </p>
        </article>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-950">
                Aprobaciones pendientes
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Requerimientos listos para validacion financiera.
              </p>
            </div>
            <Link
              href="/dashboard/gerencia/aprobaciones"
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Ir a aprobaciones
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
              Cargando aprobaciones...
            </div>
          ) : error ? (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : approvalOrders.length ? (
            <div className="mt-6 space-y-3">
              {approvalOrders.slice(0, 5).map((order) => (
                <article
                  key={order.id_pedido}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-black text-slate-950">
                        Pedido #{order.id_pedido} - {order.codigo_obra}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {order.nombre_obra} | {order.solicitante}
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        {formatDateTime(order.fecha_solicitud)}
                      </p>
                    </div>
                    <p className="text-sm font-black text-slate-950">
                      ${Number(order.costo_total_estimado || 0).toFixed(2)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
              No hay pedidos pendientes por aprobar.
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950">
            Presupuesto restante por obra
          </h2>
          <div className="mt-6 space-y-3">
            {projects.slice(0, 6).map((project) => (
              <article
                key={project.id_proyecto}
                className="rounded-2xl bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {project.codigo_obra} - {project.nombre_obra}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Inversion: $
                      {Number(project.total_invertido || 0).toFixed(2)}
                    </p>
                  </div>
                  <span className="text-sm font-black text-blue-700">
                    ${Number(project.presupuesto_restante || 0).toFixed(2)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
