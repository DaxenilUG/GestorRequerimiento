import api from "@/services/api";

export const getOrderSummary = async (userId) => {
  const response = await api.get(`/orders/summary?userId=${userId}`);
  return response.data;
};

export const getOrders = async (userId) => {
  const response = await api.get(`/orders?userId=${userId}`);
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const createOrder = async (payload) => {
  const response = await api.post("/orders", payload);
  return response.data;
};

export const downloadOrderExcel = async (id) => {
  const response = await api.get(`/orders/${id}/excel`, {
    responseType: "blob"
  });

  const blob = new Blob([response.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `requerimiento-pedido-${id}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
