"use client";

import { useAuth } from "@/context/AuthContext";

export default function PerfilPage() {
  const { user } = useAuth();

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
        Perfil
      </p>
      <h1 className="mt-3 text-3xl font-black text-slate-950">
        Informacion de la sesion
      </h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Nombre</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.nombre}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Correo</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.email}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Rol</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.rol}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Estado</p>
          <p className="mt-2 text-lg font-semibold text-emerald-600">Activo</p>
        </div>
      </div>
    </section>
  );
}
