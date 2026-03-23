-- 1. Crear la base de datos y usarla
CREATE DATABASE IF NOT EXISTS gestion_construccion CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_construccion;

-- 2. Tablas Maestras (Catálogos)

CREATE TABLE Usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('Supervisor', 'Compras', 'Gerencia') NOT NULL,
    estado ENUM('Activo', 'Inactivo') DEFAULT 'Activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Proyectos (
    id_proyecto INT AUTO_INCREMENT PRIMARY KEY,
    codigo_obra VARCHAR(50) UNIQUE NOT NULL, 
    nombre_obra VARCHAR(150) NOT NULL,
    planta VARCHAR(150) NOT NULL, 
    ubicacion VARCHAR(255),
    id_supervisor_asignado INT, -- NUEVO: El supervisor oficial responsable de este proyecto
    estado ENUM('En curso', 'Finalizado', 'Pausado') DEFAULT 'En curso',
    presupuesto_asignado DECIMAL(12, 2) DEFAULT 0.00,
    fecha_inicio DATE,
    FOREIGN KEY (id_supervisor_asignado) REFERENCES Usuarios(id_usuario) ON DELETE SET NULL
);

CREATE TABLE Proveedores (
    id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
    nombre_empresa VARCHAR(150) NOT NULL,
    contacto VARCHAR(100),
    telefono VARCHAR(20),
    email VARCHAR(100)
);

CREATE TABLE Materiales_Catalogo (
    id_material INT AUTO_INCREMENT PRIMARY KEY,
    nombre_material VARCHAR(150) NOT NULL,
    categoria VARCHAR(100) DEFAULT 'General', 
    unidad_medida VARCHAR(50) NOT NULL, 
    precio_promedio_referencial DECIMAL(10, 2) DEFAULT 0.00
);

-- 3. Tabla Intermedia: Historial de Precios de Proveedores

CREATE TABLE Material_Proveedor_Precios (
    id_registro INT AUTO_INCREMENT PRIMARY KEY,
    id_material INT NOT NULL,
    id_proveedor INT NOT NULL,
    precio_registrado DECIMAL(10, 2) NOT NULL,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_material) REFERENCES Materiales_Catalogo(id_material) ON DELETE CASCADE,
    FOREIGN KEY (id_proveedor) REFERENCES Proveedores(id_proveedor) ON DELETE CASCADE
);

-- 4. Tablas Transaccionales (El núcleo del negocio)

CREATE TABLE Pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_proyecto INT NOT NULL,
    id_solicitante INT NOT NULL, -- Este es el "Responsable" de la solicitud en el Excel
    id_autorizador INT, 
    lugar_entrega VARCHAR(255) NOT NULL, 
    link_gps_entrega VARCHAR(500) DEFAULT NULL, -- NUEVO: Link opcional de Google Maps / WhatsApp
    estado_global ENUM('Sin revisar', 'Cotizando', 'Por aprobación', 'Aprobado', 'Comprado', 'Enviado', 'Cerrado') DEFAULT 'Sin revisar',
    es_urgente BOOLEAN DEFAULT FALSE, 
    costo_total_estimado DECIMAL(12, 2) DEFAULT 0.00,
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_proyecto) REFERENCES Proyectos(id_proyecto) ON DELETE RESTRICT,
    FOREIGN KEY (id_solicitante) REFERENCES Usuarios(id_usuario) ON DELETE RESTRICT,
    FOREIGN KEY (id_autorizador) REFERENCES Usuarios(id_usuario) ON DELETE SET NULL
);

CREATE TABLE Detalle_Pedidos (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_material INT NOT NULL,
    id_proveedor INT, 
    cantidad_solicitada DECIMAL(10, 2) NOT NULL,
    cantidad_aprobada DECIMAL(10, 2) DEFAULT 0.00,
    cantidad_recibida DECIMAL(10, 2) DEFAULT 0.00,
    precio_unitario_real DECIMAL(10, 2) DEFAULT 0.00,
    observacion VARCHAR(255) DEFAULT NULL, 
    estado_linea ENUM('Pendiente', 'Completo', 'Cerrado a la fuerza') DEFAULT 'Pendiente',
    fecha_recepcion TIMESTAMP NULL DEFAULT NULL, 
    FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido) ON DELETE CASCADE,
    FOREIGN KEY (id_material) REFERENCES Materiales_Catalogo(id_material) ON DELETE RESTRICT,
    FOREIGN KEY (id_proveedor) REFERENCES Proveedores(id_proveedor) ON DELETE SET NULL
);

-- 5. Tabla de Auditoría y Transparencia

CREATE TABLE Historial_Auditoria_Pedidos (
    id_auditoria INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_usuario INT NOT NULL,
    estado_anterior VARCHAR(50),
    estado_nuevo VARCHAR(50) NOT NULL,
    fecha_cambio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE RESTRICT
);

-- 6. Tabla Independiente: Cotizaciones Comerciales

CREATE TABLE Cotizaciones_Comerciales (
    id_cotizacion INT AUTO_INCREMENT PRIMARY KEY,
    cliente VARCHAR(150) NOT NULL,
    descripcion_obra TEXT,
    monto_ofertado DECIMAL(12, 2) NOT NULL,
    estado ENUM('En proceso', 'Enviada', 'Aprobada', 'Rechazada') DEFAULT 'En proceso',
    fecha_emision DATE NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);