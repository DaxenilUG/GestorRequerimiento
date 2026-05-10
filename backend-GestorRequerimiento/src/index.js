import "dotenv/config";
import app from "./app.js";
import db, { testConnection } from "./config/db.js";

const PORT = process.env.PORT || 4000;
let server = null;

const startServer = async () => {
  try {
    await testConnection();

    server = app.listen(PORT, () => {
      console.log(
        `[startup] ${process.env.APP_NAME || "GestorRequerimiento API"} escuchando en puerto ${PORT} (${process.env.NODE_ENV || "development"})`
      );
    });
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`[shutdown] Recibida señal ${signal}. Cerrando servicios...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await db.end();
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
