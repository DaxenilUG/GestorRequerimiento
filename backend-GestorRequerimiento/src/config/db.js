import mysql from "mysql2/promise";

let poolInstance = null;

const getPool = () => {
  if (!poolInstance) {
    poolInstance = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
      queueLimit: 0,
      charset: "utf8mb4",
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });
  }

  return poolInstance;
};

export const testConnection = async () => {
  let connection;

  try {
    connection = await getPool().getConnection();
    await connection.query("SELECT 1");
    console.log("Conexion a MySQL establecida correctamente");
  } catch (error) {
    console.error("Error al conectar con MySQL:", error.message);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

export default {
  query: (...args) => getPool().query(...args),
  execute: (...args) => getPool().execute(...args),
  getConnection: () => getPool().getConnection(),
  end: () => getPool().end()
};
