-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 23-03-2026 a las 04:44:57
-- Versión del servidor: 10.4.24-MariaDB
-- Versión de PHP: 8.0.19

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `gestion_construccion`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cotizaciones_comerciales`
--

CREATE TABLE `cotizaciones_comerciales` (
  `id_cotizacion` int(11) NOT NULL,
  `cliente` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion_obra` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `monto_ofertado` decimal(12,2) NOT NULL,
  `estado` enum('En proceso','Enviada','Aprobada','Rechazada') COLLATE utf8mb4_unicode_ci DEFAULT 'En proceso',
  `fecha_emision` date NOT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_pedidos`
--

CREATE TABLE `detalle_pedidos` (
  `id_detalle` int(11) NOT NULL,
  `id_pedido` int(11) NOT NULL,
  `id_material` int(11) NOT NULL,
  `id_proveedor` int(11) DEFAULT NULL,
  `cantidad_solicitada` decimal(10,2) NOT NULL,
  `cantidad_aprobada` decimal(10,2) DEFAULT 0.00,
  `cantidad_recibida` decimal(10,2) DEFAULT 0.00,
  `precio_unitario_real` decimal(10,2) DEFAULT 0.00,
  `observacion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_linea` enum('Pendiente','Completo','Cerrado a la fuerza') COLLATE utf8mb4_unicode_ci DEFAULT 'Pendiente',
  `fecha_recepcion` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_pedidos`
--

INSERT INTO `detalle_pedidos` (`id_detalle`, `id_pedido`, `id_material`, `id_proveedor`, `cantidad_solicitada`, `cantidad_aprobada`, `cantidad_recibida`, `precio_unitario_real`, `observacion`, `estado_linea`, `fecha_recepcion`) VALUES
(1, 1, 1, NULL, '4.00', '0.00', '0.00', '0.00', NULL, 'Pendiente', NULL),
(2, 2, 2, NULL, '4.00', '0.00', '0.00', '0.00', NULL, 'Pendiente', NULL),
(3, 2, 1, NULL, '4.00', '0.00', '0.00', '0.00', NULL, 'Pendiente', NULL),
(4, 3, 3, NULL, '50.00', '0.00', '0.00', '0.00', NULL, 'Pendiente', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_auditoria_pedidos`
--

CREATE TABLE `historial_auditoria_pedidos` (
  `id_auditoria` int(11) NOT NULL,
  `id_pedido` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `estado_anterior` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_nuevo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_cambio` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `historial_auditoria_pedidos`
--

INSERT INTO `historial_auditoria_pedidos` (`id_auditoria`, `id_pedido`, `id_usuario`, `estado_anterior`, `estado_nuevo`, `fecha_cambio`) VALUES
(1, 1, 3, NULL, 'Sin revisar', '2026-03-21 04:43:10'),
(2, 2, 3, NULL, 'Sin revisar', '2026-03-21 05:01:13'),
(3, 3, 3, NULL, 'Sin revisar', '2026-03-21 05:28:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `materiales_catalogo`
--

CREATE TABLE `materiales_catalogo` (
  `id_material` int(11) NOT NULL,
  `nombre_material` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoria` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'General',
  `unidad_medida` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `precio_promedio_referencial` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `materiales_catalogo`
--

INSERT INTO `materiales_catalogo` (`id_material`, `nombre_material`, `categoria`, `unidad_medida`, `precio_promedio_referencial`) VALUES
(1, 'PIOLA DE HILO GRUESO', 'General', 'ROLLO', '0.00'),
(2, 'CAJA DE CLAVO DE ACERO DE 2 1/2¨', 'General', 'U', '5.00'),
(3, 'TABLA DE EUCALIPTO', 'General', 'U', '0.00'),
(4, 'Geotextil no tejido NT 1600 4x100M', 'Geosintéticos', 'Unidad', '0.00'),
(5, 'Geomalla Biaxial BX-1500 4x100M', 'Geosintéticos', 'Unidad', '0.00'),
(6, 'Tubería PVC Tipo B para Desagüe 50mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(7, 'Tubería PVC Tipo B para Desagüe 75mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(8, 'Tubería PVC Tipo B para Desagüe 110mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(9, 'Tubería PVC Tipo B para Desagüe 125mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(10, 'Tubería PVC Tipo B para Desagüe 160mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(11, 'Tubería PVC Tipo B para Desagüe 175mm x 6m', 'Tuberías PVC', 'Unidad', '0.00'),
(12, 'Sifón PVC para Tubo 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(13, 'Sifón PVC para Tubo 75mm', 'Accesorios PVC', 'Unidad', '0.00'),
(14, 'Sifón PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(15, 'Codo 90° PVC para Tubo 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(16, 'Codo 45° PVC para Tubo 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(17, 'Codo 90° PVC para Tubo 75mm', 'Accesorios PVC', 'Unidad', '0.00'),
(18, 'Codo 90° PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(19, 'Codo 45° PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(20, 'Codo 90° PVC para Tubo 160mm', 'Accesorios PVC', 'Unidad', '0.00'),
(21, 'Tee PVC para Tubo 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(22, 'Tee PVC para Tubo 75mm', 'Accesorios PVC', 'Unidad', '0.00'),
(23, 'Tee PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(24, 'Tee PVC para Tubo 160mm', 'Accesorios PVC', 'Unidad', '0.00'),
(25, 'Yee PVC para Tubo 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(26, 'Yee PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(27, 'Yee PVC para Tubo 160mm con Reducción a 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(28, 'Yee PVC para Tubo 110mm con Reducción a 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(29, 'Yee PVC para Tubo 110mm con Reducción a 75mm', 'Accesorios PVC', 'Unidad', '0.00'),
(30, 'Reducción 110mm a 50mm', 'Accesorios PVC', 'Unidad', '0.00'),
(31, 'Reducción 160mm a 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(32, 'Tapón PVC para Tubo 110mm', 'Accesorios PVC', 'Unidad', '0.00'),
(33, 'Tapón PVC para Tubo 160mm', 'Accesorios PVC', 'Unidad', '0.00'),
(34, 'Rejilla de Piso Acero Inoxidable para Tubo Saliente 75mm', 'Suministros de Construcción', 'Unidad', '0.00'),
(35, 'Rejilla de Piso Acero Inoxidable para Tubo Saliente 110mm', 'Suministros de Construcción', 'Unidad', '0.00'),
(36, 'Kalipenga', 'Suministros de Construcción', 'Galón', '0.00'),
(37, 'Lija 180', 'Suministros de Construcción', 'Pliego', '0.00'),
(38, 'Waipe', 'Suministros de Construcción', 'Kilogramo', '0.00'),
(39, 'Diluyente', 'Suministros de Construcción', 'Galón', '0.00'),
(40, 'Disco de Corte de Hierro de 7\"', 'Suministros de Construcción', 'Caja', '0.00'),
(41, 'Cal', 'Suministros de Construcción', 'Saco', '0.00'),
(42, 'Taladro Percutor', 'Herramientas', 'Unidad', '0.00'),
(43, 'Mandriles con SDC', 'Herramientas', 'Unidad', '0.00'),
(44, 'Cabo de 1\"', 'Suministros de Construcción', 'Metro', '0.00'),
(45, 'Plástico Negro', 'Suministros de Construcción', 'Rollo', '0.00'),
(46, 'Palas Cuadradas', 'Herramientas', 'Unidad', '0.00'),
(47, 'Palas Redondas', 'Herramientas', 'Unidad', '0.00'),
(48, 'Alambre Galvanizado N°14', 'Suministros de Construcción', 'Rollo', '0.00'),
(49, 'Clavos de Madera de 4\"', 'Suministros de Construcción', 'Caja', '0.00'),
(50, 'Palos de 3 Metros', 'Suministros de Construcción', 'Unidad', '0.00'),
(51, 'Cizalla Grande para Varillas de 10mm', 'Herramientas', 'Unidad', '0.00'),
(52, 'Broca de 12mm Longitud 30cm con Acople SDS', 'Herramientas', 'Unidad', '0.00'),
(53, 'Cizalla Pequeña para Alambres', 'Herramientas', 'Unidad', '0.00'),
(54, 'Spray Color Azul', 'Pinturas y Pigmentos', 'Unidad', '0.00'),
(55, 'Spray Color Rojo', 'Pinturas y Pigmentos', 'Unidad', '0.00'),
(56, 'Pigmento Color Azul Oscuro', 'Pinturas y Pigmentos', 'Kilogramo', '0.00'),
(57, 'Baldes para Hormigón', 'Suministros de Construcción', 'Unidad', '0.00'),
(58, 'Baldes para Agua', 'Suministros de Construcción', 'Unidad', '0.00'),
(59, 'Broca de 20mm Longitud 30cm con Acople SDS', 'Herramientas', 'Unidad', '0.00'),
(60, 'Puntas con SDS para Taladro Percutor', 'Herramientas', 'Unidad', '0.00'),
(61, 'Clavo de Madera de 2 1/2\"', 'Suministros de Construcción', 'Caja', '0.00'),
(62, 'Cuartones 6x4', 'Materiales de Estructura', 'Unidad', '0.00'),
(63, 'Condulec LL 1\"', 'Artículos Eléctricos', 'Unidad', '0.00'),
(64, 'Condulec LR 1\"', 'Artículos Eléctricos', 'Unidad', '0.00'),
(65, 'Chane 2x4', 'Artículos Eléctricos', 'Unidad', '0.00'),
(66, 'Unión Universal 1\" Cédula 40', 'Artículos Eléctricos', 'Unidad', '0.00'),
(67, 'Unión Universal 3/4\" Hierro Negro', 'Artículos Eléctricos', 'Unidad', '0.00'),
(68, 'Abrazaderas para Chane 1\"', 'Artículos Eléctricos', 'Unidad', '0.00'),
(69, 'Tubo Hierro Negro 3/4\"', 'Artículos Eléctricos', 'Unidad', '0.00'),
(70, 'Tubos IMC 1\" + 4 Uniones', 'Artículos Eléctricos', 'Unidad', '0.00'),
(71, 'Abrazaderas para Chane 3/4\"', 'Artículos Eléctricos', 'Unidad', '0.00'),
(72, 'Codos 1\" Cédula 40', 'Artículos Eléctricos', 'Unidad', '0.00'),
(73, 'Codos 3/4\" Hierro Negro', 'Artículos Eléctricos', 'Unidad', '0.00'),
(74, 'Pieza de Eucalipto de 15x15cm de 4m', 'Madera', 'Unidad', '0.00'),
(75, 'Tablas de Eucalipto de 15x250cm', 'Madera', 'Unidad', '0.00'),
(76, 'Varilla Corrugada de 10mm de 12m', 'Acero', 'Unidad', '0.00'),
(77, 'Cemento Holcim', 'Concreto', 'Unidad', '0.00'),
(78, 'Polvo Azul', 'Áridos', 'Metro cúbico', '0.00'),
(79, 'Piedra 3/4\"', 'Áridos', 'Metro cúbico', '0.00'),
(80, 'Lapiceros Azules', 'Útiles de Oficina', 'Caja', '0.00'),
(81, 'Corrector', 'Útiles de Oficina', 'Caja', '0.00'),
(82, 'Separadores de Hojas', 'Útiles de Oficina', 'Unidad', '0.00'),
(83, 'Carpeta Oficio (Tamaño Grande)', 'Útiles de Oficina', 'Unidad', '0.00'),
(84, 'Impresora', 'Útiles de Oficina', 'Unidad', '0.00'),
(85, 'Hojas A4', 'Útiles de Oficina', 'Resma', '0.00'),
(86, 'Refuerzo Autoadhesivo', 'Útiles de Oficina', 'Caja', '0.00'),
(87, 'Lápices', 'Útiles de Oficina', 'Caja', '0.00'),
(88, 'Tijeras de Oficina', 'Útiles de Oficina', 'Unidad', '0.00'),
(89, 'Perforadora', 'Útiles de Oficina', 'Unidad', '0.00'),
(90, 'Grapadora', 'Útiles de Oficina', 'Unidad', '0.00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `material_proveedor_precios`
--

CREATE TABLE `material_proveedor_precios` (
  `id_registro` int(11) NOT NULL,
  `id_material` int(11) NOT NULL,
  `id_proveedor` int(11) NOT NULL,
  `precio_registrado` decimal(10,2) NOT NULL,
  `fecha_actualizacion` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id_pedido` int(11) NOT NULL,
  `id_proyecto` int(11) NOT NULL,
  `id_solicitante` int(11) NOT NULL,
  `id_autorizador` int(11) DEFAULT NULL,
  `lugar_entrega` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `link_gps_entrega` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_global` enum('Sin revisar','Cotizando','Por aprobación','Aprobado','Comprado','Enviado','Cerrado') COLLATE utf8mb4_unicode_ci DEFAULT 'Sin revisar',
  `es_urgente` tinyint(1) DEFAULT 0,
  `costo_total_estimado` decimal(12,2) DEFAULT 0.00,
  `fecha_solicitud` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id_pedido`, `id_proyecto`, `id_solicitante`, `id_autorizador`, `lugar_entrega`, `link_gps_entrega`, `estado_global`, `es_urgente`, `costo_total_estimado`, `fecha_solicitud`) VALUES
(1, 1, 3, NULL, 'SANTO DOMINGO', NULL, 'Sin revisar', 0, '0.00', '2026-03-21 04:43:10'),
(2, 1, 3, NULL, 'SANTO DOMINGO', NULL, 'Sin revisar', 0, '0.00', '2026-03-21 05:01:13'),
(3, 1, 3, NULL, 'SANTO DOMINGO', NULL, 'Sin revisar', 0, '0.00', '2026-03-21 05:28:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proveedores`
--

CREATE TABLE `proveedores` (
  `id_proveedor` int(11) NOT NULL,
  `nombre_empresa` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contacto` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proyectos`
--

CREATE TABLE `proyectos` (
  `id_proyecto` int(11) NOT NULL,
  `codigo_obra` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_obra` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `planta` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ubicacion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_supervisor_asignado` int(11) DEFAULT NULL,
  `estado` enum('En curso','Finalizado','Pausado') COLLATE utf8mb4_unicode_ci DEFAULT 'En curso',
  `presupuesto_asignado` decimal(12,2) DEFAULT 0.00,
  `fecha_inicio` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `proyectos`
--

INSERT INTO `proyectos` (`id_proyecto`, `codigo_obra`, `nombre_obra`, `planta`, `ubicacion`, `id_supervisor_asignado`, `estado`, `presupuesto_asignado`, `fecha_inicio`) VALUES
(1, 'PNC250802', 'hospital centro', 'PRONACA', 'SANTO DOMINGO', 3, 'En curso', '100000.00', '2026-03-20');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` enum('Supervisor','Compras','Gerencia') COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('Activo','Inactivo') COLLATE utf8mb4_unicode_ci DEFAULT 'Activo',
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `email`, `password_hash`, `rol`, `estado`, `fecha_creacion`) VALUES
(1, 'Gerencia', 'gerencia@constructora.com', '100238c4a754647db321fa2446c63b36:395a31d3c1b3db91563e0f19b77eddcd0faba3b44aeabae05ae6131f51ba37c5fe307c5cba38b831c3d4d1d2512a482216cfdafd1eb04eef07a5c0925fe02b31', 'Gerencia', 'Activo', '2026-03-21 04:16:31'),
(2, 'Compras', 'compras@constructora.com', '9f6c3633bdfc08e774011c59b517338b:5d3670bbbb5ff844241133a4ba188c9b62d20db58ad20dda5d1d6eb0b1959897ba06cf4cbd5cbeee285f43de830127f69e5552a75aa76001ac08fcbc0345a933', 'Compras', 'Activo', '2026-03-21 04:16:49'),
(3, 'Supervisor ', 'supervisor@constructora.com', 'ffe63ad3a39d8c1c65567779853ae7ad:09b208c87dda6535383528603705679db80ac12c3876ac06049c81bbffd22f77a411cc16c91b9a700e0fe484e9a0306e3fb19416cf88867a898edd0a025937c4', 'Supervisor', 'Activo', '2026-03-21 04:17:13');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cotizaciones_comerciales`
--
ALTER TABLE `cotizaciones_comerciales`
  ADD PRIMARY KEY (`id_cotizacion`);

--
-- Indices de la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `id_pedido` (`id_pedido`),
  ADD KEY `id_material` (`id_material`),
  ADD KEY `id_proveedor` (`id_proveedor`);

--
-- Indices de la tabla `historial_auditoria_pedidos`
--
ALTER TABLE `historial_auditoria_pedidos`
  ADD PRIMARY KEY (`id_auditoria`),
  ADD KEY `id_pedido` (`id_pedido`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `materiales_catalogo`
--
ALTER TABLE `materiales_catalogo`
  ADD PRIMARY KEY (`id_material`);

--
-- Indices de la tabla `material_proveedor_precios`
--
ALTER TABLE `material_proveedor_precios`
  ADD PRIMARY KEY (`id_registro`),
  ADD KEY `id_material` (`id_material`),
  ADD KEY `id_proveedor` (`id_proveedor`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id_pedido`),
  ADD KEY `id_proyecto` (`id_proyecto`),
  ADD KEY `id_solicitante` (`id_solicitante`),
  ADD KEY `id_autorizador` (`id_autorizador`);

--
-- Indices de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  ADD PRIMARY KEY (`id_proveedor`);

--
-- Indices de la tabla `proyectos`
--
ALTER TABLE `proyectos`
  ADD PRIMARY KEY (`id_proyecto`),
  ADD UNIQUE KEY `codigo_obra` (`codigo_obra`),
  ADD KEY `id_supervisor_asignado` (`id_supervisor_asignado`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `cotizaciones_comerciales`
--
ALTER TABLE `cotizaciones_comerciales`
  MODIFY `id_cotizacion` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  MODIFY `id_detalle` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `historial_auditoria_pedidos`
--
ALTER TABLE `historial_auditoria_pedidos`
  MODIFY `id_auditoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `materiales_catalogo`
--
ALTER TABLE `materiales_catalogo`
  MODIFY `id_material` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=91;

--
-- AUTO_INCREMENT de la tabla `material_proveedor_precios`
--
ALTER TABLE `material_proveedor_precios`
  MODIFY `id_registro` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id_pedido` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  MODIFY `id_proveedor` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `proyectos`
--
ALTER TABLE `proyectos`
  MODIFY `id_proyecto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  ADD CONSTRAINT `detalle_pedidos_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_pedidos_ibfk_2` FOREIGN KEY (`id_material`) REFERENCES `materiales_catalogo` (`id_material`),
  ADD CONSTRAINT `detalle_pedidos_ibfk_3` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`) ON DELETE SET NULL;

--
-- Filtros para la tabla `historial_auditoria_pedidos`
--
ALTER TABLE `historial_auditoria_pedidos`
  ADD CONSTRAINT `historial_auditoria_pedidos_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE CASCADE,
  ADD CONSTRAINT `historial_auditoria_pedidos_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`);

--
-- Filtros para la tabla `material_proveedor_precios`
--
ALTER TABLE `material_proveedor_precios`
  ADD CONSTRAINT `material_proveedor_precios_ibfk_1` FOREIGN KEY (`id_material`) REFERENCES `materiales_catalogo` (`id_material`) ON DELETE CASCADE,
  ADD CONSTRAINT `material_proveedor_precios_ibfk_2` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`),
  ADD CONSTRAINT `pedidos_ibfk_2` FOREIGN KEY (`id_solicitante`) REFERENCES `usuarios` (`id_usuario`),
  ADD CONSTRAINT `pedidos_ibfk_3` FOREIGN KEY (`id_autorizador`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `proyectos`
--
ALTER TABLE `proyectos`
  ADD CONSTRAINT `proyectos_ibfk_1` FOREIGN KEY (`id_supervisor_asignado`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
