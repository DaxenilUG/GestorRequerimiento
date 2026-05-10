import api from "@/services/api";

export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

export const createUser = async (payload) => {
  const response = await api.post("/users", payload);
  return response.data;
};

export const updateUser = async (id, payload) => {
  const response = await api.put(`/users/${id}`, payload);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const getProjects = async () => {
  const response = await api.get("/projects");
  return response.data;
};

export const getMyProjects = async (userId) => {
  const response = await api.get(`/projects/my-projects?userId=${userId}`);
  return response.data;
};

export const getProjectHistory = async () => {
  const response = await api.get("/projects/history");
  return response.data;
};

export const getPendingProjects = async () => {
  const response = await api.get("/projects/pending");
  return response.data;
};

export const createProject = async (payload) => {
  const response = await api.post("/projects", payload);
  return response.data;
};

export const updateProject = async (id, payload) => {
  const response = await api.put(`/projects/${id}`, payload);
  return response.data;
};

export const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
};

export const getProviders = async () => {
  const response = await api.get("/providers");
  return response.data;
};

export const createProvider = async (payload) => {
  const response = await api.post("/providers", payload);
  return response.data;
};

export const updateProvider = async (id, payload) => {
  const response = await api.put(`/providers/${id}`, payload);
  return response.data;
};

export const deleteProvider = async (id) => {
  const response = await api.delete(`/providers/${id}`);
  return response.data;
};

export const getMaterials = async (params = {}) => {
  const response = await api.get("/materials", { params });
  return response.data;
};

export const createMaterial = async (payload) => {
  const response = await api.post("/materials", payload);
  return response.data;
};

export const updateMaterial = async (id, payload) => {
  const response = await api.put(`/materials/${id}`, payload);
  return response.data;
};

export const deleteMaterial = async (id) => {
  const response = await api.delete(`/materials/${id}`);
  return response.data;
};
