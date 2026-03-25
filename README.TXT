# 🏗️ Plataforma de Gestión de Requerimientos y Compras

Sistema web transaccional desarrollado para optimizar el flujo logístico en obras de construcción. Permite la gestión de pedidos, control de entregas parciales (saldos), niveles de autorización y generación automática de requerimientos en Excel.

## 🚀 Requisitos Previos

Asegúrate de tener instalado lo siguiente en tu entorno local antes de iniciar:
* [Node.js](https://nodejs.org/) (v18 o superior)
* [XAMPP](https://www.apachefriends.org/) (o cualquier servidor local de MySQL)
* [Git](https://git-scm.com/)

---

## 🛠️ Instalación y Configuración Local

### 1. Clonar el repositorio
```bash
git clone [https://github.com/tu-usuario/tu-repositorio.git](https://github.com/tu-usuario/tu-repositorio.git)
cd tu-repositorio




-----------2. Configurar la Base de Datos (MySQL)-----------
Inicia los módulos de Apache y MySQL en XAMPP.

Abre phpMyAdmin (http://localhost/phpmyadmin).

Ejecuta el script SQL que se encuentra en la carpeta /database/script.sql (o copia y pega el código) para crear la base de datos gestion_construccion y sus tablas.





-----------3. Configuración del Backend (API REST)-----------
El backend está construido con Node.js, Express y MySQL2. Incluye exceljs para la generación de reportes.

# Entrar a la carpeta del backend
cd backend-GestorRequerimiento

# Instalar todas las dependencias
npm install
npm install express cors dotenv mysql2 exceljs
npm install --save-dev nodemon


# Crear el archivo de variables de entorno
cp .env.example .env
# (Asegúrate de configurar tus credenciales de base de datos en el archivo .env)


----------------------------------------
PORT=4000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=gestion_construccion
-----------------------------------------

# Iniciar el servidor en modo desarrollo
npm run dev


-----------4. Configuración del Frontend (Interfaz Web)-----------
El frontend está construido con React, Next.js (App Router) y Tailwind CSS.


# Abrir una nueva terminal y entrar a la carpeta del frontend
cd frontend-GestorRequerimiento

# Instalar todas las dependencias
npm install

# Crear el archivo de variables de entorno
cp .env.local.example .env.local
# (Configurar NEXT_PUBLIC_API_URL=http://localhost:4000)

# Iniciar la aplicación web
npm run dev