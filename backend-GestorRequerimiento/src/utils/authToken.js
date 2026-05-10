import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET no esta configurado");
  }

  return process.env.JWT_SECRET;
};

export const signAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id_usuario,
      rol: user.rol,
      email: user.email,
      nombre: user.nombre
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "12h"
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
