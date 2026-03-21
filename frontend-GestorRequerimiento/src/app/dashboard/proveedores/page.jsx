"use client";

import EntityManager from "@/components/catalogs/EntityManager";
import {
  createProvider,
  deleteProvider,
  getProviders,
  updateProvider
} from "@/services/catalogService";

const fields = [
  { name: "nombre_empresa", label: "Empresa", required: true },
  { name: "contacto", label: "Contacto" },
  { name: "telefono", label: "Telefono" },
  { name: "email", label: "Correo", type: "email" }
];

const columns = [
  { key: "nombre_empresa", label: "Empresa" },
  { key: "contacto", label: "Contacto" },
  { key: "telefono", label: "Telefono" }
];

export default function ProveedoresPage() {
  return (
    <EntityManager
      title="Gestion de Proveedores"
      description="Administra proveedores, contactos y disponibilidad comercial."
      fields={fields}
      fetchItems={getProviders}
      createItem={createProvider}
      updateItem={updateProvider}
      deleteItem={deleteProvider}
      getItemKey={(item) => item.id_proveedor}
      columns={columns}
    />
  );
}
