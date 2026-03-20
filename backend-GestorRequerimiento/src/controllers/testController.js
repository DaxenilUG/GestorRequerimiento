import pool from "../config/db.js";

export const getTest = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT NOW() AS serverTime");

    return res.status(200).json({
      success: true,
      message: "Endpoint de prueba funcionando correctamente",
      data: rows[0]
    });
  } catch (error) {
    console.error("Error en getTest:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error al ejecutar el endpoint de prueba",
      data: null
    });
  }
};
