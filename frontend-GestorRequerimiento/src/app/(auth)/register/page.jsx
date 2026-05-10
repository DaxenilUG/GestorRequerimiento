"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const roleOptions = [
  { value: "Supervisor", label: "Supervisor" },
  { value: "Compras", label: "Compras" },
  { value: "Gerencia", label: "Gerencia" }
];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "Supervisor"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      await register(form);
      setMessage("Usuario registrado correctamente. Ya puedes iniciar sesion.");
      setForm({
        nombre: "",
        email: "",
        password: "",
        rol: "Supervisor"
      });

      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          "No se pudo registrar el usuario."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.14),_transparent_38%),linear-gradient(135deg,_#f8fafc_0%,_#e0f2fe_50%,_#dbeafe_100%)] px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-[32px] border border-white/70 bg-white/90 p-8 shadow-panel backdrop-blur md:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
            Modulo de registro
          </p>
          <h1 className="mt-3 text-4xl font-black text-slate-950">
            Crear nuevo usuario
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Registro temporal para pruebas funcionales del proyecto. Al final del
            desarrollo este acceso podra restringirse o eliminarse.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="nombre">
                Nombre completo
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Nombre del usuario"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="email">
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
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="rol">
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
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="password">
                Contrasena
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Define una contrasena"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            {message ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {message}
              </div>
            ) : null}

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
              {isSubmitting ? "Registrando..." : "Registrar usuario"}
            </button>

            <div className="text-center text-sm text-slate-600">
              <span>Ya tienes credenciales? </span>
              <Link className="font-semibold text-blue-700 hover:text-blue-900" href="/login">
                Volver al login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
