import api from "@/services/api";

export const loginRequest = async ({ email, password, rol }) => {
  if (!email || !password || !rol) {
    throw new Error("Todos los campos son obligatorios.");
  }

  const response = await api.post("/auth/login", {
    email,
    password,
    rol
  });

  return response.data;
};

export const registerRequest = async ({ nombre, email, password, rol }) => {
  if (!nombre || !email || !password || !rol) {
    throw new Error("Todos los campos son obligatorios.");
  }

  const response = await api.post("/auth/register", {
    nombre,
    email,
    password,
    rol
  });

  return response.data;
};
