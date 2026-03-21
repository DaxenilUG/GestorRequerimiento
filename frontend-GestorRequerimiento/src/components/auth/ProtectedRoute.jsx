"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDefaultRouteByRole } from "@/utils/roleRedirect";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isReady } = useAuth();

  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login");
    }
  }, [isReady, router, user]);

  useEffect(() => {
    if (!isReady || !user) {
      return;
    }

    if (pathname === "/dashboard") {
      router.replace(getDefaultRouteByRole(user.rol));
      return;
    }

    if (user.rol === "Supervisor" && pathname.startsWith("/dashboard/compras")) {
      router.replace("/dashboard/supervisor");
    }

    if (user.rol === "Supervisor" && pathname.startsWith("/dashboard/gerencia")) {
      router.replace("/dashboard/supervisor");
    }

    if (user.rol === "Compras" && pathname.startsWith("/dashboard/gerencia")) {
      router.replace("/dashboard/compras/bandeja");
    }

    if (user.rol === "Gerencia" && pathname.startsWith("/dashboard/compras")) {
      router.replace("/dashboard/gerencia");
    }

    if (user.rol === "Gerencia" && pathname.startsWith("/dashboard/supervisor")) {
      router.replace("/dashboard/gerencia");
    }

    if (user.rol === "Compras" && pathname.startsWith("/dashboard/supervisor")) {
      router.replace("/dashboard/compras/bandeja");
    }

    if (user.rol === "Supervisor" && pathname.startsWith("/dashboard/usuarios")) {
      router.replace("/dashboard/supervisor");
    }

    if (user.rol !== "Supervisor" && pathname.startsWith("/dashboard/pedidos")) {
      router.replace(getDefaultRouteByRole(user.rol));
    }
  }, [isReady, pathname, router, user]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl bg-white px-6 py-4 text-sm font-medium text-slate-600 shadow-sm">
          Cargando sesion...
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return children;
}
