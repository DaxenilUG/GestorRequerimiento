"use client";

import Sidebar from "@/components/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function AppShell({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[290px_1fr]">
        <Sidebar />
        <main className="flex flex-col">
          <header className="border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur md:px-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Gestor de Requerimientos
                </p>
                <h1 className="mt-2 text-2xl font-black text-slate-950">
                  Bienvenido, {user?.nombre}
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-slate-100 px-4 py-3 text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {user?.rol}
                  </p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                >
                  Cerrar sesion
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 px-6 py-8 md:px-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
