#!/usr/bin/env bash
set -euo pipefail

cd /var/www/GestorRequerimiento
pm2 restart gestor-backend
pm2 restart gestor-frontend
pm2 save

echo "[pm2] Servicios reiniciados correctamente"
