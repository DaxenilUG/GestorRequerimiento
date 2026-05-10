#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/var/www/GestorRequerimiento"

echo "[deploy] Entrando a ${PROJECT_DIR}"
cd "${PROJECT_DIR}"

echo "[deploy] Actualizando codigo"
git pull origin main

echo "[deploy] Instalando dependencias backend"
npm --prefix backend-GestorRequerimiento install

echo "[deploy] Instalando dependencias frontend"
npm --prefix frontend-GestorRequerimiento install

echo "[deploy] Compilando frontend"
npm --prefix frontend-GestorRequerimiento run build

echo "[deploy] Reiniciando procesos PM2"
pm2 startOrRestart ecosystem.config.cjs

echo "[deploy] Guardando estado de PM2"
pm2 save

echo "[deploy] Despliegue completado"
