"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { navigationByRole } from "@/utils/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navigation = navigationByRole[user?.rol] || [];

  return (
    <aside className="border-r border-slate-200 bg-slate-950 px-6 py-8 text-white">
      <div className="rounded-[28px] border border-white/10 bg-white/5 p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
          Panel operativo
        </p>
        <h2 className="mt-3 text-2xl font-black">Constructora</h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Accesos dinamicos segun el rol autenticado.
        </p>
      </div>

      <nav className="mt-8 space-y-2">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="block">{item.label}</span>
              <span className="mt-1 block text-xs font-medium text-inherit opacity-80">
                {item.description}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
