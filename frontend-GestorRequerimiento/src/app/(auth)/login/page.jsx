"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDefaultRouteByRole } from "@/utils/roleRedirect";

const credentialsByRole = {
  Supervisor: {
    email: "supervisor@constructora.com",
    password: "Supervisor123*"
  },
  Compras: {
    email: "compras@constructora.com",
    password: "Compras123*"
  },
  Gerencia: {
    email: "gerencia@constructora.com",
    password: "Gerencia123*"
  }
};

const roleOptions = [
  { value: "Supervisor", label: "Supervisor" },
  { value: "Compras", label: "Compras" },
  { value: "Gerencia", label: "Gerencia" }
];

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const [form, setForm] = useState({
    email: credentialsByRole.Supervisor.email,
    password: credentialsByRole.Supervisor.password,
    rol: "Supervisor"
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(getDefaultRouteByRole(user.rol));
    }
  }, [router, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "rol") {
      setForm({
        rol: value,
        email: credentialsByRole[value].email,
        password: credentialsByRole[value].password
      });
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const sessionUser = await login(form);
      router.replace(getDefaultRouteByRole(sessionUser.rol));
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          "No se pudo iniciar sesion."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(29,78,216,0.16),_transparent_38%),linear-gradient(135deg,_#e2e8f0_0%,_#f8fafc_55%,_#dbeafe_100%)] px-6 py-12">
      <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center">
        <section className="grid w-full gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit rounded-full border border-blue-200 bg-white/70 px-4 py-2 text-sm font-semibold text-blue-700 backdrop-blur">
              Plataforma transaccional para construccion
            </span>
            <h1 className="max-w-2xl text-4xl font-black leading-tight text-slate-950 md:text-6xl">
              Controla pedidos, cotizaciones y entregas desde un solo panel.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Centraliza el flujo de compras, aplica niveles de autorizacion y
              da visibilidad al avance de obra sin depender de WhatsApp.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <article className="rounded-2xl border border-white/80 bg-white/80 p-5 shadow-panel">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Supervisor
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Solicita materiales y revisa historial de pedidos.
                </p>
              </article>
              <article className="rounded-2xl border border-white/80 bg-white/80 p-5 shadow-panel">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Compras
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Cotiza proveedores y gestiona entregas parciales.
                </p>
              </article>
              <article className="rounded-2xl border border-white/80 bg-white/80 p-5 shadow-panel">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Gerencia
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Aprueba requerimientos y monitorea indicadores clave.
                </p>
              </article>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/70 bg-white/85 p-8 shadow-panel backdrop-blur">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
                Sprint 1
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">
                Iniciar sesion
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Login conectado al backend con credenciales temporales por rol.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Al elegir un rol se cargan credenciales de prueba automaticamente.
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor="email"
                >
                  Correo
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="usuario@empresa.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor="password"
                >
                  Contrasena
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="********"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor="rol"
                >
                  Rol
                </label>
                <select
                  id="rol"
                  name="rol"
                  value={form.rol}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                >
                  {roleOptions.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Ingresando..." : "Entrar al dashboard"}
              </button>

              <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">Credenciales activas</p>
                <p className="mt-2">Correo: {form.email}</p>
                <p>Contrasena: {form.password}</p>
              </div>

              <div className="text-center text-sm text-slate-600">
                <span>Necesitas crear un usuario? </span>
                <Link className="font-semibold text-blue-700 hover:text-blue-900" href="/register">
                  Ir al registro
                </Link>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
