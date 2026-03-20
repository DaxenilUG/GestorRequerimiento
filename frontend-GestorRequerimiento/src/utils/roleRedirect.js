export const defaultRouteByRole = {
  Supervisor: "/dashboard/supervisor",
  Compras: "/dashboard/compras/bandeja",
  Gerencia: "/dashboard/gerencia"
};

export const getDefaultRouteByRole = (rol) => {
  return defaultRouteByRole[rol] || "/dashboard";
};
