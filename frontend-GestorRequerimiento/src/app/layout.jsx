import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";

export const metadata = {
  title: "Gestor de Requerimientos",
  description: "Plataforma de gestion de pedidos, cotizaciones y entregas"
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
