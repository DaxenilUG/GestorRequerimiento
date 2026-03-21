"use client";

import EntityManager from "@/components/catalogs/EntityManager";
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser
} from "@/services/catalogService";

const fields = [
  { name: "nombre", label: "Nombre completo", required: true },
  { name: "email", label: "Correo", type: "email", required: true },
  { name: "password", label: "Contrasena", type: "password", placeholder: "Dejar vacio si no deseas cambiarla" },
  {
    name: "rol",
    label: "Rol",
    type: "select",
    required: true,
    defaultValue: "Supervisor",
    options: [
      { value: "Supervisor", label: "Supervisor" },
      { value: "Compras", label: "Compras" },
      { value: "Gerencia", label: "Gerencia" }
    ]
  },
  {
    name: "estado",
    label: "Estado",
    type: "select",
    required: true,
    defaultValue: "Activo",
    options: [
      { value: "Activo", label: "Activo" },
      { value: "Inactivo", label: "Inactivo" }
    ]
  }
];

const columns = [
  { key: "nombre", label: "Nombre" },
  { key: "email", label: "Correo" },
  { key: "rol", label: "Rol" },
  { key: "estado", label: "Estado" }
];

export default function UsuariosPage() {
  return (
    <EntityManager
      title="Gestion de Usuarios"
      description="Administra usuarios del sistema, roles y estados operativos."
      fields={fields}
      fetchItems={getUsers}
      createItem={createUser}
      updateItem={updateUser}
      deleteItem={deleteUser}
      getItemKey={(item) => item.id_usuario}
      columns={columns}
    />
  );
}
