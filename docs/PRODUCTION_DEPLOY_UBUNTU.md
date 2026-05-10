# Despliegue en Ubuntu Server

## Requisitos
- Ubuntu Server 22.04
- Node.js 20+
- npm 10+
- PM2
- Nginx
- MySQL 8

## Rutas sugeridas
- Proyecto: `/var/www/GestorRequerimiento`
- Frontend: `http://192.168.100.215`
- API: `http://192.168.100.215/api`

## Variables de entorno

### Backend
Archivo: `backend-GestorRequerimiento/.env`

```env
NODE_ENV=production
PORT=4000
APP_NAME=GestorRequerimiento API
APP_URL=http://192.168.100.215/api
DB_HOST=localhost
DB_PORT=3306
DB_USER=gestor
DB_PASSWORD=PasswordSegura123!
DB_NAME=gestion_construccion
DB_CONNECTION_LIMIT=10
JWT_SECRET=cambia_esta_clave_larga_y_segura
JWT_EXPIRES_IN=12h
ALLOWED_ORIGINS=http://192.168.100.215
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
```

### Frontend
Archivo: `frontend-GestorRequerimiento/.env`

```env
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_IMGBB_API_KEY=401c4ad461fed8df146253d586681cb4
```

## Instalacion

```bash
cd /var/www
git clone https://github.com/DaxenilUG/GestorRequerimiento.git
cd GestorRequerimiento
npm --prefix backend-GestorRequerimiento install
npm --prefix frontend-GestorRequerimiento install
npm --prefix frontend-GestorRequerimiento run build
```

## PM2

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

## Nginx

```bash
sudo cp deploy/nginx/gestor-requerimiento.conf /etc/nginx/sites-available/gestor-requerimiento
sudo ln -s /etc/nginx/sites-available/gestor-requerimiento /etc/nginx/sites-enabled/gestor-requerimiento
sudo nginx -t
sudo systemctl reload nginx
```

## MySQL

- Verificar base `gestion_construccion`
- Verificar usuario `gestor`
- Confirmar nombres de tablas en minusculas:
  - `usuarios`
  - `pedidos`
  - `proyectos`
  - `proveedores`
  - `materiales_catalogo`
  - `detalle_pedidos`
  - `historial_auditoria_pedidos`
  - `material_proveedor_precios`
  - `cotizaciones_comerciales`

## Redeploy rapido

```bash
chmod +x scripts/deploy-production.sh
./scripts/deploy-production.sh
```

## Reinicio rapido

```bash
chmod +x scripts/restart-services.sh
./scripts/restart-services.sh
```
