import api from "@/services/api";

export const getOrderSummary = async (userId) => {
  const response = await api.get(`/orders/summary?userId=${userId}`);
  return response.data;
};

export const getOrders = async (userId, options = {}) => {
  const params = new URLSearchParams({ userId: String(userId) });

  if (options.projectId) {
    params.set("projectId", String(options.projectId));
  }

  const response = await api.get(`/orders?${params.toString()}`);
  return response.data;
};

export const getGlobalOrderHistory = async () => {
  try {
    const response = await api.get("/orders/global-history");
    return response.data;
  } catch (error) {
    if (error.response?.status !== 404) {
      throw error;
    }

    const fallbackResponse = await api.get("/orders/history");
    return fallbackResponse.data;
  }
};

export const getPurchaseBoard = async () => {
  const response = await api.get("/orders/purchase-board");
  return response.data;
};

export const getApprovalBoard = async () => {
  const response = await api.get("/orders/approval-board");
  return response.data;
};

export const getManagementKpis = async () => {
  const response = await api.get("/orders/management-kpis");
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

export const updateOrder = async (id, payload) => {
  const response = await api.put(`/orders/${id}`, payload);
  return response.data;
};

export const quoteOrder = async (id, payload) => {
  const response = await api.put(`/orders/${id}/quote`, payload);
  return response.data;
};

export const approveOrder = async (id, payload) => {
  const response = await api.put(`/orders/${id}/approve`, payload);
  return response.data;
};

export const rejectOrder = async (id, payload) => {
  const response = await api.put(`/orders/${id}/reject`, payload);
  return response.data;
};

export const markOrderPurchased = async (id, payload) => {
  const response = await api.put(`/orders/${id}/purchase`, payload);
  return response.data;
};

export const registerDeliveries = async (id, payload) => {
  const response = await api.put(`/orders/${id}/deliveries`, payload);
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
