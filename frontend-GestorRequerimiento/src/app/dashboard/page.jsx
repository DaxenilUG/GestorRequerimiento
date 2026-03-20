"use client";

import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";

const summariesByRole = {
  Supervisor: {
    title: "Panel del Supervisor",
    description:
      "Gestiona requerimientos de obra, registra nuevos pedidos y consulta su historial."
  },
  Compras: {
    title: "Panel de Compras",
    description:
      "Administra la bandeja de solicitudes, proveedores y trazabilidad de entregas."
  },
  Gerencia: {
    title: "Panel de Gerencia",
    description:
      "Supervisa aprobaciones, indicadores financieros y visibilidad global del negocio."
  }
};

export default function DashboardPage() {
  const { user } = useAuth();

  const summary = useMemo(() => {
    return summariesByRole[user?.rol] || summariesByRole.Supervisor;
  }, [user?.rol]);

  return (
    <section className="space-y-8">
      <div className="rounded-[28px] bg-slate-950 px-8 py-10 text-white shadow-panel">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Dashboard
        </p>
        <h1 className="mt-3 text-4xl font-black">{summary.title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          {summary.description}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Usuario autenticado
          </p>
          <p className="mt-4 text-2xl font-bold text-slate-950">
            {user?.nombre || "Usuario"}
          </p>
          <p className="mt-2 text-sm text-slate-500">{user?.email}</p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Rol activo</p>
          <p className="mt-4 text-2xl font-bold text-slate-950">{user?.rol}</p>
          <p className="mt-2 text-sm text-slate-500">
            Navegacion lateral adaptada al perfil.
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Estado</p>
          <p className="mt-4 text-2xl font-bold text-emerald-600">Activo</p>
          <p className="mt-2 text-sm text-slate-500">
            Base de sesion lista para integrarse con backend.
          </p>
        </article>
      </div>
    </section>
  );
}
