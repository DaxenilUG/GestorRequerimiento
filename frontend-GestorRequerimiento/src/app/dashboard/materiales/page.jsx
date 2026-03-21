"use client";

import EntityManager from "@/components/catalogs/EntityManager";
import {
  createMaterial,
  deleteMaterial,
  getMaterials,
  updateMaterial
} from "@/services/catalogService";

const fields = [
  { name: "nombre_material", label: "Material", required: true },
  { name: "categoria", label: "Categoria", required: true, defaultValue: "General" },
  { name: "unidad_medida", label: "Unidad de medida", required: true },
  {
    name: "precio_promedio_referencial",
    label: "Precio referencial",
    type: "number",
    step: "0.01",
    defaultValue: "0"
  }
];

const columns = [
  { key: "nombre_material", label: "Material" },
  { key: "categoria", label: "Categoria" },
  { key: "unidad_medida", label: "Unidad" },
  {
    key: "precio_promedio_referencial",
    label: "Precio",
    render: (item) => `$${Number(item.precio_promedio_referencial || 0).toFixed(2)}`
  }
];

export default function MaterialesPage() {
  return (
    <EntityManager
      title="Catalogo de Materiales"
      description="Gestiona materiales, categorias, unidades de medida y precios referenciales."
      fields={fields}
      fetchItems={getMaterials}
      createItem={createMaterial}
      updateItem={updateMaterial}
      deleteItem={deleteMaterial}
      getItemKey={(item) => item.id_material}
      columns={columns}
    />
  );
}
