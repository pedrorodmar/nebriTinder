-- NebriTinder: unificación de nebritinder2 y nebritinder_limpia
-- Importar en una base nueva. No elimina ni modifica las originales.
-- Si ya existe nebritinder_unificada, utilizar otra base vacía (cambiar CREATE DATABASE y USE).
CREATE DATABASE `nebritinder2` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `nebritinder2`;
SET NAMES utf8mb4;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 1;

-- Tabla interes
CREATE TABLE `interes` (
  `id_interes` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `categoria` varchar(50) NOT NULL,
  `descripcion` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `interes`
  ADD PRIMARY KEY (`id_interes`),
  ADD UNIQUE KEY `uq_interes_nombre` (`nombre`);
ALTER TABLE `interes`
  MODIFY `id_interes` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

-- Tabla plan
CREATE TABLE `plan` (
  `id_plan` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(30) NOT NULL,
  `precio_mensual` decimal(8,2) NOT NULL,
  `likes_diarios` int(10) UNSIGNED DEFAULT NULL,
  `sesiones_ciegas_mes` int(10) UNSIGNED NOT NULL,
  `minimapa_incluido` tinyint(1) NOT NULL,
  `modo_discreto_incluido` tinyint(1) NOT NULL,
  `filtros_avanzados` tinyint(1) NOT NULL,
  `prioridad_descubrimiento` tinyint(1) NOT NULL,
  `activo` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `plan`
  ADD PRIMARY KEY (`id_plan`),
  ADD UNIQUE KEY `uq_plan_nombre` (`nombre`);
ALTER TABLE `plan`
  MODIFY `id_plan` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

-- Tabla pregunta_a_ciegas
CREATE TABLE `pregunta_a_ciegas` (
  `id_pregunta` int(10) UNSIGNED NOT NULL,
  `enunciado` text NOT NULL,
  `categoria` varchar(50) NOT NULL,
  `activa` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `pregunta_a_ciegas`
  ADD PRIMARY KEY (`id_pregunta`);
ALTER TABLE `pregunta_a_ciegas`
  MODIFY `id_pregunta` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

-- Tabla servicio
CREATE TABLE `servicio` (
  `id_servicio` int(10) UNSIGNED NOT NULL,
  `codigo` varchar(40) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `precio` decimal(8,2) NOT NULL,
  `duracion_horas` int(10) UNSIGNED NOT NULL,
  `creditos` int(10) UNSIGNED NOT NULL,
  `activo` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `servicio`
  ADD PRIMARY KEY (`id_servicio`),
  ADD UNIQUE KEY `uq_servicio_codigo` (`codigo`);
ALTER TABLE `servicio`
  MODIFY `id_servicio` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

-- Tabla usuario
CREATE TABLE `usuario` (
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `fecha_registro` datetime NOT NULL,
  `email_verificado` tinyint(1) NOT NULL,
  `estado_cuenta` enum('pendiente','activo','inactivo','suspendido','eliminado') NOT NULL,
  `rol` enum('usuario','administrador') NOT NULL,
  `fecha_eliminacion` datetime DEFAULT NULL,
  `token_version` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `uq_usuario_email` (`email`);
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

-- Tabla zona_mapa
CREATE TABLE `zona_mapa` (
  `id_zona` int(10) UNSIGNED NOT NULL,
  `codigo_zona` varchar(50) NOT NULL,
  `nombre_zona` varchar(100) NOT NULL,
  `area_aprox` varchar(255) NOT NULL,
  `tipo_zona` enum('ciudad','region') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `zona_mapa`
  ADD PRIMARY KEY (`id_zona`),
  ADD UNIQUE KEY `uq_zona_mapa_codigo_zona` (`codigo_zona`);
ALTER TABLE `zona_mapa`
  MODIFY `id_zona` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

-- Tabla bloqueo
CREATE TABLE `bloqueo` (
  `id_bloqueo` bigint(20) UNSIGNED NOT NULL,
  `id_bloqueador` int(10) UNSIGNED NOT NULL,
  `id_bloqueado` int(10) UNSIGNED NOT NULL,
  `fecha_bloqueo` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `bloqueo`
  ADD PRIMARY KEY (`id_bloqueo`),
  ADD KEY `fk_bloqueo_id_bloqueador` (`id_bloqueador`),
  ADD KEY `fk_bloqueo_id_bloqueado` (`id_bloqueado`);
ALTER TABLE `bloqueo`
  MODIFY `id_bloqueo` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `bloqueo`
  ADD CONSTRAINT `fk_bloqueo_id_bloqueado` FOREIGN KEY (`id_bloqueado`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_bloqueo_id_bloqueador` FOREIGN KEY (`id_bloqueador`) REFERENCES `usuario` (`id_usuario`);

-- Tabla compra_servicio
CREATE TABLE `compra_servicio` (
  `id_compra` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_servicio` int(10) UNSIGNED NOT NULL,
  `importe_pagado` decimal(8,2) NOT NULL,
  `estado` enum('pendiente','confirmada','cancelada','reembolsada') NOT NULL,
  `proveedor_pago` varchar(40) NOT NULL,
  `referencia_pago` varchar(150) NOT NULL,
  `fecha_compra` datetime NOT NULL,
  `fecha_confirmacion` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `compra_servicio`
  ADD PRIMARY KEY (`id_compra`),
  ADD UNIQUE KEY `uq_compra_servicio_referencia_pago` (`referencia_pago`),
  ADD KEY `fk_compra_servicio_id_usuario` (`id_usuario`),
  ADD KEY `fk_compra_servicio_id_servicio` (`id_servicio`);
ALTER TABLE `compra_servicio`
  MODIFY `id_compra` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;
ALTER TABLE `compra_servicio`
  ADD CONSTRAINT `fk_compra_servicio_id_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`),
  ADD CONSTRAINT `fk_compra_servicio_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla configuracion_mapa
CREATE TABLE `configuracion_mapa` (
  `id_configuracion` int(10) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `consentimiento` tinyint(1) NOT NULL,
  `visible_mapa` tinyint(1) NOT NULL,
  `fecha_consentimiento` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `configuracion_mapa`
  ADD PRIMARY KEY (`id_configuracion`),
  ADD UNIQUE KEY `uq_configuracion_mapa_id_usuario` (`id_usuario`);
ALTER TABLE `configuracion_mapa`
  MODIFY `id_configuracion` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
ALTER TABLE `configuracion_mapa`
  ADD CONSTRAINT `fk_configuracion_mapa_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla configuracion_privacidad
CREATE TABLE `configuracion_privacidad` (
  `id_configuracion_privacidad` int(10) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `solicita_modo_discreto` tinyint(1) NOT NULL,
  `mostrar_en_descubrimiento` tinyint(1) NOT NULL,
  `fecha_actualizacion` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `configuracion_privacidad`
  ADD PRIMARY KEY (`id_configuracion_privacidad`),
  ADD UNIQUE KEY `uq_configuracion_privacidad_id_usuario` (`id_usuario`);
ALTER TABLE `configuracion_privacidad`
  MODIFY `id_configuracion_privacidad` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
ALTER TABLE `configuracion_privacidad`
  ADD CONSTRAINT `fk_configuracion_privacidad_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla consumo_like_diario
CREATE TABLE `consumo_like_diario` (
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `fecha` date NOT NULL,
  `likes_usados` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `consumo_like_diario`
  ADD PRIMARY KEY (`id_usuario`,`fecha`);
ALTER TABLE `consumo_like_diario`
  ADD CONSTRAINT `fk_consumo_like_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla denuncia
CREATE TABLE `denuncia` (
  `id_denuncia` bigint(20) UNSIGNED NOT NULL,
  `id_denunciante` int(10) UNSIGNED NOT NULL,
  `id_denunciado` int(10) UNSIGNED NOT NULL,
  `motivo` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_denuncia` datetime NOT NULL,
  `estado` enum('pendiente','en_revision','aceptada','rechazada') NOT NULL,
  `id_administrador` int(10) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `denuncia`
  ADD PRIMARY KEY (`id_denuncia`),
  ADD KEY `fk_denuncia_id_denunciante` (`id_denunciante`),
  ADD KEY `fk_denuncia_id_denunciado` (`id_denunciado`),
  ADD KEY `fk_denuncia_id_administrador` (`id_administrador`);
ALTER TABLE `denuncia`
  MODIFY `id_denuncia` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `denuncia`
  ADD CONSTRAINT `fk_denuncia_id_administrador` FOREIGN KEY (`id_administrador`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_denuncia_id_denunciado` FOREIGN KEY (`id_denunciado`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_denuncia_id_denunciante` FOREIGN KEY (`id_denunciante`) REFERENCES `usuario` (`id_usuario`);

-- Tabla evento
CREATE TABLE `evento` (
  `id_evento` int(10) UNSIGNED NOT NULL,
  `id_zona` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `tipo` enum('social') NOT NULL,
  `ciudad` varchar(100) NOT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `organizador` varchar(150) NOT NULL,
  `estado` enum('programado','en_curso','finalizado','cancelado') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `evento`
  ADD PRIMARY KEY (`id_evento`),
  ADD KEY `fk_evento_id_zona` (`id_zona`);
ALTER TABLE `evento`
  MODIFY `id_evento` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
ALTER TABLE `evento`
  ADD CONSTRAINT `fk_evento_id_zona` FOREIGN KEY (`id_zona`) REFERENCES `zona_mapa` (`id_zona`);

-- Tabla interaccion
CREATE TABLE `interaccion` (
  `id_interaccion` bigint(20) UNSIGNED NOT NULL,
  `id_emisor` int(10) UNSIGNED NOT NULL,
  `id_receptor` int(10) UNSIGNED NOT NULL,
  `tipo` enum('LIKE','DISLIKE','RETIRADO') NOT NULL,
  `fecha_interaccion` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `interaccion`
  ADD PRIMARY KEY (`id_interaccion`),
  ADD UNIQUE KEY `uq_interaccion_usuario` (`id_emisor`,`id_receptor`),
  ADD KEY `fk_interaccion_id_emisor` (`id_emisor`),
  ADD KEY `fk_interaccion_id_receptor` (`id_receptor`);
ALTER TABLE `interaccion`
  MODIFY `id_interaccion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;
ALTER TABLE `interaccion`
  ADD CONSTRAINT `fk_interaccion_id_emisor` FOREIGN KEY (`id_emisor`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_interaccion_id_receptor` FOREIGN KEY (`id_receptor`) REFERENCES `usuario` (`id_usuario`);

-- Tabla match_usuario
CREATE TABLE `match_usuario` (
  `id_match` bigint(20) UNSIGNED NOT NULL,
  `id_usuario1` int(10) UNSIGNED NOT NULL,
  `id_usuario2` int(10) UNSIGNED NOT NULL,
  `fecha_match` datetime NOT NULL,
  `estado` enum('Activo','Desactivado') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `match_usuario`
  ADD PRIMARY KEY (`id_match`),
  ADD KEY `fk_match_usuario_id_usuario1` (`id_usuario1`),
  ADD KEY `fk_match_usuario_id_usuario2` (`id_usuario2`);
ALTER TABLE `match_usuario`
  MODIFY `id_match` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;
ALTER TABLE `match_usuario`
  ADD CONSTRAINT `fk_match_usuario_id_usuario1` FOREIGN KEY (`id_usuario1`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_match_usuario_id_usuario2` FOREIGN KEY (`id_usuario2`) REFERENCES `usuario` (`id_usuario`);

-- Tabla notificacion
CREATE TABLE `notificacion` (
  `id_notificacion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `tipo` varchar(40) NOT NULL,
  `contenido` varchar(255) NOT NULL,
  `fecha_creacion` datetime NOT NULL,
  `leida` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `notificacion`
  ADD PRIMARY KEY (`id_notificacion`),
  ADD KEY `fk_notificacion_id_usuario` (`id_usuario`);
ALTER TABLE `notificacion`
  MODIFY `id_notificacion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;
ALTER TABLE `notificacion`
  ADD CONSTRAINT `fk_notificacion_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla perfil
CREATE TABLE `perfil` (
  `id_perfil` int(10) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `genero` varchar(50) NOT NULL,
  `descripcion` text NOT NULL,
  `ciudad` varchar(100) NOT NULL,
  `tipo_relacion` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `perfil`
  ADD PRIMARY KEY (`id_perfil`),
  ADD UNIQUE KEY `uq_perfil_id_usuario` (`id_usuario`);
ALTER TABLE `perfil`
  MODIFY `id_perfil` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
ALTER TABLE `perfil`
  ADD CONSTRAINT `fk_perfil_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla preferencia
CREATE TABLE `preferencia` (
  `id_preferencia` int(10) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `edad_minima` tinyint(3) UNSIGNED NOT NULL,
  `edad_maxima` tinyint(3) UNSIGNED NOT NULL,
  `distancia_maxima_km` smallint(5) UNSIGNED DEFAULT NULL,
  `genero_buscado` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `preferencia`
  ADD PRIMARY KEY (`id_preferencia`),
  ADD UNIQUE KEY `uq_preferencia_id_usuario` (`id_usuario`);
ALTER TABLE `preferencia`
  MODIFY `id_preferencia` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;
ALTER TABLE `preferencia`
  ADD CONSTRAINT `fk_preferencia_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla presencia_mapa
CREATE TABLE `presencia_mapa` (
  `id_presencia` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_zona` int(10) UNSIGNED NOT NULL,
  `ultima_actualizacion` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `presencia_mapa`
  ADD PRIMARY KEY (`id_presencia`),
  ADD UNIQUE KEY `uq_presencia_mapa_id_usuario` (`id_usuario`),
  ADD KEY `fk_presencia_mapa_id_zona` (`id_zona`);
ALTER TABLE `presencia_mapa`
  MODIFY `id_presencia` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;
ALTER TABLE `presencia_mapa`
  ADD CONSTRAINT `fk_presencia_mapa_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_presencia_mapa_id_zona` FOREIGN KEY (`id_zona`) REFERENCES `zona_mapa` (`id_zona`);

-- Tabla suscripcion
CREATE TABLE `suscripcion` (
  `id_suscripcion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_plan` int(10) UNSIGNED NOT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `estado` enum('activa','cancelada','caducada','pendiente') NOT NULL,
  `renovacion_automatica` tinyint(1) NOT NULL,
  `precio_contratado` decimal(8,2) NOT NULL,
  `referencia_proveedor` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `suscripcion`
  ADD PRIMARY KEY (`id_suscripcion`),
  ADD UNIQUE KEY `uq_suscripcion_referencia_proveedor` (`referencia_proveedor`),
  ADD KEY `fk_suscripcion_id_plan` (`id_plan`),
  ADD KEY `fk_suscripcion_id_usuario` (`id_usuario`);
ALTER TABLE `suscripcion`
  MODIFY `id_suscripcion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;
ALTER TABLE `suscripcion`
  ADD CONSTRAINT `fk_suscripcion_id_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id_plan`),
  ADD CONSTRAINT `fk_suscripcion_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla verificacion_cuenta
CREATE TABLE `verificacion_cuenta` (
  `id_verificacion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `tipo` enum('email','telefono') NOT NULL,
  `codigo_hash` varchar(255) NOT NULL,
  `fecha_emision` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `fecha_validacion` datetime DEFAULT NULL,
  `estado` enum('pendiente','validada','rechazada') NOT NULL DEFAULT 'pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `verificacion_cuenta`
  ADD PRIMARY KEY (`id_verificacion`),
  ADD KEY `fk_verificacion_cuenta_id_usuario` (`id_usuario`);
ALTER TABLE `verificacion_cuenta`
  MODIFY `id_verificacion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;
ALTER TABLE `verificacion_cuenta`
  ADD CONSTRAINT `fk_verificacion_cuenta_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Estructura de tabla para la tabla `recuperacion_password`
CREATE TABLE `recuperacion_password` (
  `id_recuperacion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `fecha_emision` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `fecha_uso` datetime DEFAULT NULL,
  `estado` enum('pendiente','usada','expirada','invalidada') NOT NULL DEFAULT 'pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices de la tabla `recuperacion_password`
ALTER TABLE `recuperacion_password`
  ADD PRIMARY KEY (`id_recuperacion`),
  ADD UNIQUE KEY `uq_recuperacion_password_token_hash` (`token_hash`),
  ADD KEY `fk_recuperacion_password_id_usuario` (`id_usuario`);

-- AUTO_INCREMENT de la tabla `recuperacion_password`
ALTER TABLE `recuperacion_password`
  MODIFY `id_recuperacion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

-- Restricciones para la tabla `recuperacion_password`
ALTER TABLE `recuperacion_password`
  ADD CONSTRAINT `fk_recuperacion_password_id_usuario`
  FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
  ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Tabla activacion_servicio
CREATE TABLE `activacion_servicio` (
  `id_activacion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_servicio` int(10) UNSIGNED NOT NULL,
  `id_compra` bigint(20) UNSIGNED NOT NULL,
  `id_suscripcion` bigint(20) UNSIGNED DEFAULT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `creditos_total` int(10) UNSIGNED NOT NULL,
  `creditos_usados` int(10) UNSIGNED NOT NULL,
  `estado` enum('activa','consumida','caducada','cancelada') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `activacion_servicio`
  ADD PRIMARY KEY (`id_activacion`),
  ADD UNIQUE KEY `uq_activacion_servicio_id_compra` (`id_compra`),
  ADD KEY `fk_activacion_servicio_id_usuario` (`id_usuario`),
  ADD KEY `fk_activacion_servicio_id_suscripcion` (`id_suscripcion`),
  ADD KEY `fk_activacion_servicio_id_servicio` (`id_servicio`);
ALTER TABLE `activacion_servicio`
  MODIFY `id_activacion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;
ALTER TABLE `activacion_servicio`
  ADD CONSTRAINT `fk_activacion_servicio_id_compra` FOREIGN KEY (`id_compra`) REFERENCES `compra_servicio` (`id_compra`),
  ADD CONSTRAINT `fk_activacion_servicio_id_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`),
  ADD CONSTRAINT `fk_activacion_servicio_id_suscripcion` FOREIGN KEY (`id_suscripcion`) REFERENCES `suscripcion` (`id_suscripcion`),
  ADD CONSTRAINT `fk_activacion_servicio_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla fotografia
CREATE TABLE `fotografia` (
  `id_foto` int(10) UNSIGNED NOT NULL,
  `id_perfil` int(10) UNSIGNED NOT NULL,
  `url_foto` varchar(500) NOT NULL,
  `public_id` varchar(255) DEFAULT NULL,
  `es_principal` tinyint(1) NOT NULL,
  `fecha_subida` datetime NOT NULL,
  `estado_moderacion` enum('pendiente','aprobada','rechazada') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `fotografia`
  ADD PRIMARY KEY (`id_foto`),
  ADD KEY `fk_fotografia_id_perfil` (`id_perfil`),
  ADD UNIQUE KEY `uq_fotografia_public_id` (`public_id`);
ALTER TABLE `fotografia`
  MODIFY `id_foto` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;
ALTER TABLE `fotografia`
  ADD CONSTRAINT `fk_fotografia_id_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfil` (`id_perfil`);

-- Tabla mensaje
CREATE TABLE `mensaje` (
  `id_mensaje` bigint(20) UNSIGNED NOT NULL,
  `id_match` bigint(20) UNSIGNED NOT NULL,
  `id_emisor` int(10) UNSIGNED NOT NULL,
  `contenido` text NOT NULL,
  `fecha_envio` datetime NOT NULL,
  `fecha_lectura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `mensaje`
  ADD PRIMARY KEY (`id_mensaje`),
  ADD KEY `fk_mensaje_id_emisor` (`id_emisor`),
  ADD KEY `fk_mensaje_id_match` (`id_match`);
ALTER TABLE `mensaje`
  MODIFY `id_mensaje` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;
ALTER TABLE `mensaje`
  ADD CONSTRAINT `fk_mensaje_id_emisor` FOREIGN KEY (`id_emisor`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_mensaje_id_match` FOREIGN KEY (`id_match`) REFERENCES `match_usuario` (`id_match`);

-- Tabla pago_suscripcion
CREATE TABLE `pago_suscripcion` (
  `id_pago` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_suscripcion` bigint(20) UNSIGNED NOT NULL,
  `importe` decimal(8,2) NOT NULL,
  `fin_anterior` datetime NOT NULL,
  `estado` enum('pendiente','confirmado','rechazado','aplicado') NOT NULL DEFAULT 'pendiente',
  `proveedor_pago` varchar(40) NOT NULL DEFAULT 'demo',
  `referencia_pago` varchar(150) NOT NULL,
  `fecha_creacion` datetime NOT NULL,
  `fecha_confirmacion` datetime DEFAULT NULL,
  `fecha_aplicacion` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `pago_suscripcion`
  ADD PRIMARY KEY (`id_pago`),
  ADD UNIQUE KEY `uq_pago_suscripcion_referencia` (`referencia_pago`),
  ADD KEY `idx_pago_suscripcion_usuario` (`id_usuario`),
  ADD KEY `idx_pago_suscripcion_suscripcion` (`id_suscripcion`);
ALTER TABLE `pago_suscripcion`
  MODIFY `id_pago` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `pago_suscripcion`
  ADD CONSTRAINT `fk_pago_suscripcion_suscripcion` FOREIGN KEY (`id_suscripcion`) REFERENCES `suscripcion` (`id_suscripcion`),
  ADD CONSTRAINT `fk_pago_suscripcion_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla participacion_evento
CREATE TABLE `participacion_evento` (
  `id_participacion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_evento` int(10) UNSIGNED NOT NULL,
  `fecha_checkin` datetime DEFAULT NULL,
  `fecha_checkout` datetime DEFAULT NULL,
  `visible_en_evento` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `participacion_evento`
  ADD PRIMARY KEY (`id_participacion`),
  ADD KEY `fk_participacion_evento_id_usuario` (`id_usuario`),
  ADD KEY `fk_participacion_evento_id_evento` (`id_evento`);
ALTER TABLE `participacion_evento`
  MODIFY `id_participacion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;
ALTER TABLE `participacion_evento`
  ADD CONSTRAINT `fk_participacion_evento_id_evento` FOREIGN KEY (`id_evento`) REFERENCES `evento` (`id_evento`),
  ADD CONSTRAINT `fk_participacion_evento_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla perfil_interes
CREATE TABLE `perfil_interes` (
  `id_perfil` int(10) UNSIGNED NOT NULL,
  `id_interes` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `perfil_interes`
  ADD PRIMARY KEY (`id_perfil`,`id_interes`),
  ADD KEY `fk_perfil_interes_id_interes` (`id_interes`);
ALTER TABLE `perfil_interes`
  ADD CONSTRAINT `fk_perfil_interes_id_interes` FOREIGN KEY (`id_interes`) REFERENCES `interes` (`id_interes`),
  ADD CONSTRAINT `fk_perfil_interes_id_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfil` (`id_perfil`);

-- Tabla token_promocional
CREATE TABLE `token_promocional` (
  `id_token` bigint(20) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `id_evento` int(10) UNSIGNED NOT NULL,
  `codigo_hash` varchar(255) NOT NULL,
  `fecha_emision` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `estado` enum('emitido','canjeado','caducado','anulado') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `token_promocional`
  ADD PRIMARY KEY (`id_token`),
  ADD UNIQUE KEY `uq_token_promocional_codigo_hash` (`codigo_hash`),
  ADD KEY `fk_token_promocional_id_usuario` (`id_usuario`),
  ADD KEY `fk_token_promocional_id_evento` (`id_evento`);
ALTER TABLE `token_promocional`
  MODIFY `id_token` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;
ALTER TABLE `token_promocional`
  ADD CONSTRAINT `fk_token_promocional_id_evento` FOREIGN KEY (`id_evento`) REFERENCES `evento` (`id_evento`),
  ADD CONSTRAINT `fk_token_promocional_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

-- Tabla canje_token
CREATE TABLE `canje_token` (
  `id_canje` bigint(20) UNSIGNED NOT NULL,
  `id_token` bigint(20) UNSIGNED NOT NULL,
  `id_operador` int(10) UNSIGNED DEFAULT NULL,
  `fecha_canje` datetime NOT NULL,
  `punto_canje` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `canje_token`
  ADD PRIMARY KEY (`id_canje`),
  ADD UNIQUE KEY `uq_canje_token_id_token` (`id_token`),
  ADD KEY `fk_canje_token_id_operador` (`id_operador`);
ALTER TABLE `canje_token`
  MODIFY `id_canje` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;
ALTER TABLE `canje_token`
  ADD CONSTRAINT `fk_canje_token_id_operador` FOREIGN KEY (`id_operador`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_canje_token_id_token` FOREIGN KEY (`id_token`) REFERENCES `token_promocional` (`id_token`);

-- Tabla sesion_a_ciegas
CREATE TABLE `sesion_a_ciegas` (
  `id_sesion` bigint(20) UNSIGNED NOT NULL,
  `id_usuario1` int(10) UNSIGNED NOT NULL,
  `id_usuario2` int(10) UNSIGNED NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `estado` enum('En proceso','Terminado','Cancelado') NOT NULL,
  `aceptar_revelar1` tinyint(1) NOT NULL,
  `aceptar_revelar2` tinyint(1) NOT NULL,
  `id_activacion_consumida` bigint(20) UNSIGNED DEFAULT NULL,
  `mes_consumo_plan` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `sesion_a_ciegas`
  ADD PRIMARY KEY (`id_sesion`),
  ADD KEY `fk_sesion_a_ciegas_id_usuario1` (`id_usuario1`),
  ADD KEY `fk_sesion_a_ciegas_id_usuario2` (`id_usuario2`),
  ADD KEY `fk_sesion_a_ciegas_id_activacion_consumida` (`id_activacion_consumida`),
  ADD KEY `idx_consumo_ciegas_plan` (`id_usuario1`,`mes_consumo_plan`);
ALTER TABLE `sesion_a_ciegas`
  MODIFY `id_sesion` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;
ALTER TABLE `sesion_a_ciegas`
  ADD CONSTRAINT `fk_sesion_a_ciegas_id_activacion_consumida` FOREIGN KEY (`id_activacion_consumida`) REFERENCES `activacion_servicio` (`id_activacion`),
  ADD CONSTRAINT `fk_sesion_a_ciegas_id_usuario1` FOREIGN KEY (`id_usuario1`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_sesion_a_ciegas_id_usuario2` FOREIGN KEY (`id_usuario2`) REFERENCES `usuario` (`id_usuario`);

-- Tabla respuesta_ciegas
CREATE TABLE `respuesta_ciegas` (
  `id_respuesta` bigint(20) UNSIGNED NOT NULL,
  `id_sesion` bigint(20) UNSIGNED NOT NULL,
  `id_pregunta` int(10) UNSIGNED NOT NULL,
  `id_usuario` int(10) UNSIGNED NOT NULL,
  `respuesta` text NOT NULL,
  `fecha_respuesta` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `respuesta_ciegas`
  ADD PRIMARY KEY (`id_respuesta`),
  ADD UNIQUE KEY `uq_respuesta_ciegas_sesion_pregunta_usuario` (`id_sesion`,`id_pregunta`,`id_usuario`),
  ADD KEY `fk_respuesta_ciegas_id_usuario` (`id_usuario`),
  ADD KEY `fk_respuesta_ciegas_id_sesion` (`id_sesion`),
  ADD KEY `fk_respuesta_ciegas_id_pregunta` (`id_pregunta`);
ALTER TABLE `respuesta_ciegas`
  MODIFY `id_respuesta` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;
ALTER TABLE `respuesta_ciegas`
  ADD CONSTRAINT `fk_respuesta_ciegas_id_pregunta` FOREIGN KEY (`id_pregunta`) REFERENCES `pregunta_a_ciegas` (`id_pregunta`),
  ADD CONSTRAINT `fk_respuesta_ciegas_id_sesion` FOREIGN KEY (`id_sesion`) REFERENCES `sesion_a_ciegas` (`id_sesion`),
  ADD CONSTRAINT `fk_respuesta_ciegas_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

START TRANSACTION;

-- Datos de interes: 23 filas
INSERT INTO `interes` (`id_interes`, `nombre`, `categoria`, `descripcion`) VALUES
(1, 'Deportista', 'Deporte', 'Que haga deporte'),
(2, 'Motera', 'Motor', 'Que le gusten las motos'),
(3, 'Viajera', 'Viajes', 'Que le guste viajar'),
(4, 'Cine', 'Cultura', 'Películas, estrenos y festivales'),
(5, 'Música en directo', 'Ocio', 'Conciertos y actuaciones musicales'),
(6, 'Senderismo', 'Deporte', 'Rutas y actividades en la naturaleza'),
(7, 'Lectura', 'Cultura', 'Libros y clubes de lectura'),
(8, 'Cocina', 'Gastronomía', 'Preparar platos y descubrir recetas'),
(9, 'Fotografía', 'Arte', 'Fotografía creativa y viajes fotográficos'),
(10, 'Baile', 'Ocio', 'Bailes sociales y clases de baile'),
(11, 'Videojuegos', 'Entretenimiento', 'Videojuegos de distintos géneros'),
(12, 'Animales', 'Naturaleza', 'Interés por los animales y su bienestar'),
(13, 'Teatro', 'Cultura', 'Obras y espectáculos teatrales'),
(14, 'Running', 'Deporte', 'Correr y participar en carreras'),
(15, 'Yoga', 'Bienestar', 'Práctica de yoga y relajación'),
(16, 'Museos', 'Arte', 'Exposiciones, museos y galerías'),
(17, 'Ciclismo', 'Deporte', 'Salidas y rutas en bicicleta'),
(18, 'Series', 'Entretenimiento', 'Series y recomendaciones'),
(19, 'Viajes culturales', 'Viajes', 'Descubrir otras ciudades y culturas'),
(20, 'Juegos de mesa', 'Ocio', 'Juegos y actividades en grupo'),
(21, 'Naturaleza', 'Naturaleza', 'Escapadas al aire libre'),
(22, 'Café de especialidad', 'Gastronomía', 'Cafeterías y degustaciones'),
(23, 'Voluntariado', 'Social', 'Colaboración en causas sociales');

-- Datos de plan: 3 filas
INSERT INTO `plan` (`id_plan`, `nombre`, `precio_mensual`, `likes_diarios`, `sesiones_ciegas_mes`, `minimapa_incluido`, `modo_discreto_incluido`, `filtros_avanzados`, `prioridad_descubrimiento`, `activo`) VALUES
(1, 'Gratis', 0.00, 20, 1, 0, 0, 0, 0, 1),
(2, 'Plus', 12.99, 80, 3, 1, 0, 1, 0, 1),
(3, 'Premium', 23.99, NULL, 8, 1, 1, 1, 1, 1);

-- Datos de pregunta_a_ciegas: 16 filas
INSERT INTO `pregunta_a_ciegas` (`id_pregunta`, `enunciado`, `categoria`, `activa`) VALUES
(1, 'pregunta1', 'deporte', 1),
(2, 'pregunta2', 'comida', 1),
(3, 'pregunta3', 'salud', 1),
(4, '¿Qué plan disfrutas más un domingo?', 'planes', 1),
(5, '¿Qué canción no te cansas de escuchar?', 'musica', 1),
(6, '¿Prefieres playa o montaña?', 'viajes', 1),
(7, '¿Cuál es tu comida favorita?', 'gastronomia', 1),
(8, '¿Qué película volverías a ver?', 'cine', 1),
(9, '¿Cuál ha sido tu viaje más especial?', 'viajes', 1),
(10, '¿Qué te hace reír?', 'personalidad', 1),
(11, '¿Cómo sería una tarde ideal?', 'planes', 1),
(12, '¿Qué afición quieres aprender?', 'aficiones', 1),
(13, '¿Qué valoras en una amistad?', 'relaciones', 1),
(14, '¿Qué libro recomendarías?', 'lectura', 1),
(15, '¿Qué ciudad te gustaría visitar?', 'viajes', 1),
(16, '¿Qué superpoder elegirías y por qué?', 'personalidad', 1);

-- Datos de servicio: 4 filas
INSERT INTO `servicio` (`id_servicio`, `codigo`, `nombre`, `precio`, `duracion_horas`, `creditos`, `activo`) VALUES
(1, 'HOT_BOOST', 'Impulso HOT HOUR', 4.99, 1, 0, 1),
(2, 'CIEGAS_EXTRA', 'Sesión a ciegas extra', 2.99, 0, 1, 1),
(3, 'MAPA_24H', 'Minimapa 24 horas', 3.99, 24, 0, 1),
(4, 'SERVICIO_PRUEBA', 'Servicio de prueba modificado', 2.99, 24, 0, 0);

-- Datos de usuario: 27 filas
INSERT INTO `usuario` (`id_usuario`, `email`, `password_hash`, `fecha_registro`, `email_verificado`, `estado_cuenta`, `rol`, `fecha_eliminacion`) VALUES
(1, 'dani@gmail.com', 'hash_demo_no_real_1', '2026-03-12 00:00:00', 1, 'activo', 'usuario', NULL),
(2, 'pedro@gmail.com', 'hash_demo_no_real_2', '2023-08-19 00:00:00', 1, 'activo', 'usuario', NULL),
(3, 'gonza@gmail.com', 'hash_demo_no_real_3', '2011-12-20 00:00:00', 1, 'activo', 'usuario', NULL),
(4, 'lucia@gmail.com', 'hash_demo_no_real_4', '2025-06-18 00:00:00', 1, 'activo', 'usuario', NULL),
(5, 'lorena@gmail.com', 'hash_demo_no_real_5', '2023-09-22 00:00:00', 1, 'activo', 'usuario', NULL),
(6, 'anasta@gmail.com', 'hash_demo_no_real_6', '2001-11-11 00:00:00', 1, 'activo', 'usuario', NULL),
(7, 'marina7@example.com', 'hash_demo_no_real_7', '2026-11-08 00:00:00', 1, 'activo', 'usuario', NULL),
(8, 'hugo8@example.com', 'hash_demo_no_real_8', '2026-11-10 00:00:00', 1, 'activo', 'usuario', NULL),
(9, 'carla9@example.com', 'hash_demo_no_real_9', '2026-11-12 00:00:00', 1, 'activo', 'usuario', NULL),
(10, 'alvaro10@example.com', 'hash_demo_no_real_10', '2026-11-14 00:00:00', 1, 'activo', 'usuario', NULL),
(11, 'irene11@example.com', 'hash_demo_no_real_11', '2026-11-16 00:00:00', 1, 'activo', 'usuario', NULL),
(12, 'sergio12@example.com', 'hash_demo_no_real_12', '2026-11-18 00:00:00', 1, 'activo', 'usuario', NULL),
(13, 'ana13@example.com', 'hash_demo_no_real_13', '2026-11-20 00:00:00', 1, 'activo', 'usuario', NULL),
(14, 'raul14@example.com', 'hash_demo_no_real_14', '2026-11-22 00:00:00', 1, 'activo', 'usuario', NULL),
(15, 'prueba15@ejemplo.com', '$2b$10$ccaU7cHgESDGDEj16.FEIesM3DFY.ZO.tKCUpDMr/nGU80KbUwo3a', '2026-12-13 10:49:20', 1, 'activo', 'usuario', NULL),
(16, 'prueba16@ejemplo.com', '$2b$10$Hy/.n0WKkpj3AprgJd7veuI0JihEizhJAruHbzX7fCRn.md22bqMa', '2026-12-13 10:49:20', 1, 'activo', 'usuario', NULL),
(17, 'admin@ejemplo.com', '$2b$10$X8QI.k6ZUI19mWEUTjHGd.6NbBP0c24JLvnkTbFxG2SXTEFbYIIr6', '2026-12-13 10:49:20', 1, 'activo', 'administrador', NULL),
(18, 'prueba-suspension@ejemplo.com', '$2b$10$ru9o.Zq63LhCh8SPcuQmrOkqQeBGt1VXCa1W9FDv4qM7Q24DyPXu.', '2026-12-13 12:57:39', 0, 'activo', 'usuario', NULL),
(19, 'prueba-verificacion-aprobar@ejemplo.com', '$2b$10$SU9pcSf0gRxlwzjhorTqbutHIg5WBWoBlH1vHiURxVrO9GnxTbHQy', '2026-12-13 18:18:27', 0, 'activo', 'usuario', NULL),
(20, 'prueba-verificacion-rechazar@ejemplo.com', '$2b$10$D8HRN9QTmMBneuGfsOPvAO7Pmmk3EhEwqtAAtQDQ8/ATsA1L5KSQe', '2026-12-13 18:18:33', 0, 'activo', 'usuario', NULL),
(21, 'admin.p3@ejemplo.com', '$2b$10$le7/QuQtaECWL.r92Vo7deCccu6DtMSE6BB1pxwEu9XBEZQbOr.eS', '2026-12-13 20:12:56', 0, 'activo', 'administrador', NULL),
(22, 'pruebalogin@ejemplo.com', '$2b$10$0p1K9kNyQo.ozvgUnOkpiewV.0DkA9N0mov0PRsh8pOBHc91ooJHK', '2026-12-07 17:12:30', 1, 'activo', 'usuario', NULL),
(23, 'loginprueba2@ejemplo.com', '$2b$10$BrCwZ2wP1kC5ZauGiccCxOlKktAkQYhjDFWyvwChdosVz8il1tYFO', '2026-12-07 17:35:55', 1, 'activo', 'usuario', NULL),
(24, 'registroactualizado@ejemplo.com', '$2b$10$169JEn6zdYRrotAMeHkji.EeuQ.NGNOvwYEyLa9Pp2ZMBqgIL0xny', '2026-12-07 18:57:36', 0, 'inactivo', 'usuario', '2026-12-08 17:59:48'),
(25, 'admin.demo@ejemplo.com', '$2b$10$LjRee5.NdiSh/eC.Um59VOxxRfMrVpKgx62EsA5oUCMS4xVpDeFqK', '2026-12-09 11:48:44', 0, 'activo', 'usuario', NULL),
(26, 'tercerusuario@ejemplo.com', '$2b$10$vvQrfF.ioH3EDIriPOJI5uEarXyUwLwi/6FSMJy/9XvKtF5/boKYy', '2026-12-09 19:27:08', 0, 'activo', 'usuario', NULL),
(27, 'p3.pruebas@ejemplo.com', '$2b$10$MpxN3h.W4q4Vsgf3zfoI.u/E3jdAK/LWLqjXlXAuPwFQfVCgFrzbW', '2026-12-10 19:09:33', 0, 'activo', 'usuario', NULL);

-- Datos de zona_mapa: 11 filas
INSERT INTO `zona_mapa` (`id_zona`, `codigo_zona`, `nombre_zona`, `area_aprox`, `tipo_zona`) VALUES
(1, 'MAD', 'Madrid', 'Madrid capital', 'ciudad'),
(2, 'ALI', 'Alicante', 'Alicante capital', 'ciudad'),
(3, 'CAN', 'Canarias', 'Archipiélago canario', 'region'),
(4, 'SEV', 'Sevilla', 'Sevilla y su entorno', 'ciudad'),
(5, 'MAL', 'Málaga', 'Málaga capital', 'ciudad'),
(6, 'BIL', 'Bilbao', 'Bilbao y alrededores', 'ciudad'),
(7, 'VAL', 'Valencia', 'Valencia capital', 'ciudad'),
(8, 'BAR', 'Barcelona', 'Barcelona capital', 'ciudad'),
(9, 'VLL', 'Valladolid', 'Valladolid capital', 'ciudad'),
(10, 'CAS', 'Castellón', 'Castellón y su entorno', 'ciudad'),
(11, 'ZAR', 'Zaragoza', 'Zaragoza capital', 'ciudad');

-- Datos de bloqueo: 6 filas
INSERT INTO `bloqueo` (`id_bloqueo`, `id_bloqueador`, `id_bloqueado`, `fecha_bloqueo`) VALUES
(1, 1, 4, '2026-11-25 00:00:00'),
(2, 2, 5, '2026-11-25 00:00:00'),
(3, 3, 6, '2026-11-25 00:00:00'),
(4, 7, 2, '2026-11-24 00:00:00'),
(5, 8, 5, '2026-11-25 00:00:00'),
(6, 14, 6, '2026-11-27 00:00:00');

-- Datos de compra_servicio: 23 filas
INSERT INTO `compra_servicio` (`id_compra`, `id_usuario`, `id_servicio`, `importe_pagado`, `estado`, `proveedor_pago`, `referencia_pago`, `fecha_compra`, `fecha_confirmacion`) VALUES
(1, 1, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-001', '2026-10-01 00:00:00', '2026-10-01 00:10:00'),
(2, 2, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-002', '2026-09-01 00:00:00', '2026-09-01 00:10:00'),
(3, 3, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-003', '2024-10-01 00:00:00', '2024-10-01 00:10:00'),
(4, 7, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-004', '2026-11-24 10:00:00', '2026-11-24 10:10:00'),
(5, 8, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-005', '2026-11-24 10:00:00', '2026-11-24 10:10:00'),
(6, 9, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-006', '2026-11-25 10:00:00', '2026-11-25 10:10:00'),
(7, 10, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-007', '2026-11-25 10:00:00', '2026-11-25 10:10:00'),
(8, 11, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-008', '2026-11-26 10:00:00', '2026-11-26 10:10:00'),
(9, 12, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-009', '2026-11-26 10:00:00', '2026-11-26 10:10:00'),
(10, 13, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-010', '2026-11-27 10:00:00', '2026-11-27 10:10:00'),
(11, 14, 2, 2.99, 'confirmada', 'demo', 'PAGO-DEMO-011', '2026-11-27 10:00:00', '2026-11-27 10:10:00'),
(12, 15, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-15-01', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(13, 15, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-15-02', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(14, 15, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-15-03', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(15, 16, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-16-01', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(16, 16, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-16-02', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(17, 16, 2, 2.99, 'confirmada', 'demo', 'DEMO-P1-CIEGAS-16-03', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(18, 15, 3, 3.99, 'confirmada', 'demo', 'DEMO-P1-MAPA-15-01', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(19, 16, 3, 3.99, 'confirmada', 'demo', 'DEMO-P1-MAPA-16-01', '2026-12-13 10:49:20', '2026-12-13 10:49:20'),
(20, 16, 3, 3.99, 'confirmada', 'demo', 'PRUEBA-P1-B4-MAPA-16', '2026-12-14 13:14:50', '2026-12-14 13:14:50'),
(21, 16, 1, 4.99, 'confirmada', 'demo', 'PRUEBA-P1-B5-HOT-16', '2026-12-14 17:16:46', '2026-12-14 17:16:46'),
(22, 20, 1, 4.99, 'confirmada', 'demo', 'PRUEBA-P1-B53-HOT-20', '2026-12-14 17:49:33', '2026-12-14 17:49:33'),
(23, 23, 2, 2.99, 'confirmada', 'demo', 'COMP-DEMO-3812be4e-e4ef-40e8-9afe-5847ab9cea2c', '2026-12-14 22:54:08', '2026-12-14 22:59:42');

-- Datos de configuracion_mapa: 17 filas
INSERT INTO `configuracion_mapa` (`id_configuracion`, `id_usuario`, `consentimiento`, `visible_mapa`, `fecha_consentimiento`) VALUES
(1, 1, 1, 1, '2026-10-25 00:00:00'),
(2, 2, 1, 1, '2026-09-30 00:00:00'),
(3, 3, 1, 1, '2024-11-18 00:00:00'),
(4, 4, 1, 1, '2026-11-18 00:00:00'),
(5, 5, 1, 1, '2026-11-19 00:00:00'),
(6, 6, 1, 0, '2026-11-20 00:00:00'),
(7, 7, 1, 1, '2026-11-21 00:00:00'),
(8, 8, 1, 1, '2026-11-22 00:00:00'),
(9, 9, 1, 0, '2026-11-23 00:00:00'),
(10, 10, 1, 1, '2026-11-24 00:00:00'),
(11, 11, 1, 1, '2026-11-25 00:00:00'),
(12, 12, 1, 0, '2026-11-26 00:00:00'),
(13, 13, 1, 1, '2026-11-27 00:00:00'),
(14, 14, 1, 1, '2026-11-18 00:00:00'),
(15, 15, 1, 1, '2026-12-13 19:51:09'),
(16, 16, 1, 1, '2026-12-13 19:51:27'),
(17, 18, 1, 1, '2026-12-14 13:26:49');

-- Datos de configuracion_privacidad: 17 filas
INSERT INTO `configuracion_privacidad` (`id_configuracion_privacidad`, `id_usuario`, `solicita_modo_discreto`, `mostrar_en_descubrimiento`, `fecha_actualizacion`) VALUES
(1, 1, 1, 0, '2026-11-15 00:00:00'),
(2, 2, 0, 1, '2026-11-12 00:00:00'),
(3, 3, 1, 0, '2026-11-20 00:00:00'),
(4, 4, 0, 1, '2026-11-28 00:00:00'),
(5, 5, 0, 1, '2026-11-28 00:00:00'),
(6, 6, 0, 1, '2026-11-28 00:00:00'),
(7, 7, 1, 0, '2026-11-28 00:00:00'),
(8, 8, 0, 1, '2026-11-28 00:00:00'),
(9, 9, 1, 0, '2026-11-28 00:00:00'),
(10, 10, 0, 1, '2026-11-28 00:00:00'),
(11, 11, 0, 1, '2026-11-28 00:00:00'),
(12, 12, 0, 1, '2026-11-28 00:00:00'),
(13, 13, 1, 0, '2026-11-28 00:00:00'),
(14, 14, 0, 1, '2026-11-28 00:00:00'),
(15, 15, 0, 1, '2026-12-13 10:49:20'),
(16, 16, 0, 1, '2026-12-14 18:21:11'),
(17, 18, 0, 1, '2026-12-14 13:34:03');

-- Datos de consumo_like_diario: 2 filas
INSERT INTO `consumo_like_diario` (`id_usuario`, `fecha`, `likes_usados`) VALUES
(16, '2026-12-14', 201),
(18, '2026-12-14', 1);

-- Datos de denuncia: 6 filas
INSERT INTO `denuncia` (`id_denuncia`, `id_denunciante`, `id_denunciado`, `motivo`, `descripcion`, `fecha_denuncia`, `estado`, `id_administrador`) VALUES
(1, 1, 4, 'spam', 'Denuncia de ejemplo 1', '2026-11-20 00:00:00', 'pendiente', NULL),
(2, 2, 5, 'perfil_falso', 'Denuncia de ejemplo 2', '2026-11-20 00:00:00', 'rechazada', 17),
(3, 3, 6, 'acoso', 'descripcion1', '2020-02-10 00:00:00', 'aceptada', NULL),
(4, 11, 3, 'spam', 'Mensajes repetitivos no solicitados', '2026-11-25 00:00:00', 'pendiente', NULL),
(5, 9, 6, 'perfil_falso', 'Sospecha de datos del perfil incorrectos', '2026-11-26 00:00:00', 'aceptada', 17),
(6, 14, 2, 'acoso', 'Comportamiento inapropiado durante una conversación', '2026-11-27 00:00:00', 'en_revision', NULL);

-- Datos de evento: 17 filas
INSERT INTO `evento` (`id_evento`, `id_zona`, `nombre`, `tipo`, `ciudad`, `inicio`, `fin`, `organizador`, `estado`) VALUES
(1, 1, 'Encuentro de café', 'social', 'Madrid', '2026-11-20 18:00:00', '2026-11-20 20:00:00', 'Equipo Nebri', 'finalizado'),
(2, 2, 'Ruta gastronómica', 'social', 'Alicante', '2026-11-22 17:00:00', '2026-11-22 21:00:00', 'Equipo Nebri', 'finalizado'),
(3, 3, 'Encuentro de invierno', 'social', 'Las Palmas', '2026-12-12 18:00:00', '2026-12-12 21:00:00', 'Equipo Nebri', 'programado'),
(4, 4, 'Tarde de juegos de mesa', 'social', 'Sevilla', '2026-12-05 18:00:00', '2026-11-26 18:00:00', '46352.833333333336', 'finalizado'),
(5, 1, 'Café y conversación', 'social', 'Madrid', '2026-12-06 17:00:00', '2026-11-27 17:00:00', '46353.791666666664', 'finalizado'),
(6, 5, 'Paseo cultural', 'social', 'Málaga', '2026-12-09 17:00:00', '2026-11-28 17:00:00', '46354.791666666664', 'finalizado'),
(7, 6, 'Encuentro gastronómico', 'social', 'Bilbao', '2026-12-10 19:00:00', '2026-11-29 19:00:00', '46355.875', 'finalizado'),
(8, 7, 'Quedada fotográfica', 'social', 'Valencia', '2026-12-11 17:00:00', '2026-11-30 17:00:00', '46356.791666666664', 'finalizado'),
(9, 8, 'Ruta por el centro', 'social', 'Barcelona', '2026-12-12 11:00:00', '2026-12-12 11:00:00', '46368.541666666664', 'programado'),
(10, 2, 'Taller de conversación', 'social', 'Alicante', '2026-11-30 16:00:00', '2026-11-30 18:00:00', '46356.833333333336', 'finalizado'),
(11, 1, 'Quedada NebriTinder P3', 'social', 'Madrid', '2027-01-15 18:00:00', '2027-01-15 21:00:00', 'Equipo NebriTinder', 'programado'),
(12, 1, 'Evento sin autenticacion', 'social', 'Madrid', '2027-01-15 18:00:00', '2027-01-15 21:00:00', 'Equipo NebriTinder', 'programado'),
(13, 1, 'Evento sin autenticacion', 'social', 'Madrid', '2027-01-15 18:00:00', '2027-01-15 21:00:00', 'Equipo NebriTinder', 'programado'),
(14, 1, 'Quedada NebriTinder P3', 'social', 'Madrid', '2027-01-15 18:00:00', '2027-01-15 21:00:00', 'Equipo NebriTinder', 'programado'),
(15, 1, 'Evento sin autenticacion', 'social', 'Madrid', '2027-01-15 18:00:00', '2027-01-15 21:00:00', 'Equipo NebriTinder', 'programado'),
(16, 1, 'Prueba integracion notificaciones P3', 'social', 'Madrid', '2027-01-25 18:00:00', '2027-01-25 21:00:00', 'Equipo NebriTinder', 'programado'),
(17, 1, 'Prueba QR P3 - Control de acceso', 'social', 'Madrid', '2026-12-13 00:00:00', '2026-12-18 23:59:00', 'Equipo NebriTinder', 'en_curso');

-- Datos de interaccion: 33 filas
INSERT INTO `interaccion` (`id_interaccion`, `id_emisor`, `id_receptor`, `tipo`, `fecha_interaccion`) VALUES
(1, 1, 4, 'LIKE', '2026-08-23 00:00:00'),
(2, 2, 5, 'LIKE', '2025-12-12 00:00:00'),
(4, 4, 1, 'LIKE', '2026-08-23 12:00:00'),
(5, 5, 2, 'LIKE', '2025-12-13 00:00:00'),
(6, 3, 6, 'LIKE', '2015-12-24 00:00:00'),
(7, 6, 3, 'LIKE', '2015-12-24 01:00:00'),
(8, 7, 8, 'RETIRADO', '2026-12-13 13:43:42'),
(9, 8, 7, 'RETIRADO', '2026-12-13 13:43:42'),
(10, 9, 10, 'LIKE', '2026-11-19 12:00:00'),
(11, 10, 9, 'LIKE', '2026-11-19 12:28:48'),
(12, 11, 12, 'LIKE', '2026-11-20 13:00:00'),
(13, 12, 11, 'LIKE', '2026-11-20 13:28:48'),
(14, 7, 11, 'LIKE', '2026-11-20 14:00:00'),
(15, 11, 7, 'LIKE', '2026-11-20 14:28:48'),
(16, 8, 12, 'LIKE', '2026-11-21 11:00:00'),
(17, 12, 8, 'LIKE', '2026-11-21 11:28:48'),
(18, 9, 14, 'LIKE', '2026-11-21 12:00:00'),
(19, 14, 9, 'LIKE', '2026-11-21 12:28:48'),
(20, 10, 13, 'LIKE', '2026-11-22 13:00:00'),
(21, 13, 10, 'LIKE', '2026-11-22 13:28:48'),
(22, 13, 14, 'LIKE', '2026-11-22 14:00:00'),
(23, 14, 13, 'LIKE', '2026-11-22 14:28:48'),
(24, 7, 9, 'LIKE', '2026-11-27 10:00:00'),
(25, 11, 14, 'DISLIKE', '2026-11-27 11:00:00'),
(26, 12, 4, 'LIKE', '2026-11-28 12:00:00'),
(27, 13, 5, 'DISLIKE', '2026-11-28 15:00:00'),
(28, 23, 1, 'LIKE', '2026-12-09 18:12:01'),
(29, 23, 4, 'LIKE', '2026-12-09 18:12:22'),
(30, 16, 18, 'LIKE', '2026-12-14 17:43:21'),
(31, 16, 19, 'LIKE', '2026-12-14 17:44:24'),
(32, 18, 19, 'LIKE', '2026-12-14 20:42:03'),
(35, 23, 26, 'DISLIKE', '2026-12-10 17:30:44'),
(36, 25, 23, 'LIKE', '2026-12-09 18:38:34');

-- Datos de match_usuario: 13 filas
INSERT INTO `match_usuario` (`id_match`, `id_usuario1`, `id_usuario2`, `fecha_match`, `estado`) VALUES
(1, 1, 4, '2026-08-24 00:00:00', 'Activo'),
(2, 2, 5, '2026-01-03 00:00:00', 'Activo'),
(3, 3, 6, '2015-12-25 00:00:00', 'Desactivado'),
(4, 7, 8, '2026-11-20 14:00:00', 'Desactivado'),
(5, 9, 10, '2026-11-20 14:00:00', 'Activo'),
(6, 11, 12, '2026-11-21 14:00:00', 'Activo'),
(7, 7, 11, '2026-11-21 14:00:00', 'Activo'),
(8, 8, 12, '2026-11-22 14:00:00', 'Activo'),
(9, 9, 14, '2026-11-22 14:00:00', 'Activo'),
(10, 10, 13, '2026-11-23 14:00:00', 'Activo'),
(11, 13, 14, '2026-11-23 14:00:00', 'Activo'),
(12, 15, 16, '2026-12-13 19:09:58', 'Activo'),
(13, 23, 25, '2026-12-09 18:38:34', 'Activo');

-- Datos de notificacion: 22 filas
INSERT INTO `notificacion` (`id_notificacion`, `id_usuario`, `tipo`, `contenido`, `fecha_creacion`, `leida`) VALUES
(1, 1, 'Nuevo match', 'texto1', '2026-09-25 00:00:00', 1),
(2, 2, 'likes', 'texto2', '2026-09-25 00:00:00', 1),
(3, 3, 'bloqueos', 'texto3', '2020-02-10 00:00:00', 1),
(4, 7, 'Nuevo match', 'Tienes una nueva conexión', '2026-11-28 11:00:00', 0),
(5, 8, 'Mensaje', 'Has recibido un mensaje', '2026-11-24 11:00:00', 0),
(6, 9, 'Nuevo match', 'Tienes una nueva conexión', '2026-11-25 11:00:00', 1),
(7, 10, 'Evento', 'Se acerca un evento que te interesa', '2026-11-26 11:00:00', 0),
(8, 11, 'Nuevo match', 'Tienes una nueva conexión', '2026-11-27 11:00:00', 1),
(9, 12, 'Mensaje', 'Has recibido un mensaje', '2026-11-28 11:00:00', 0),
(10, 13, 'Promoción', 'Hay un nuevo código promocional', '2026-11-24 11:00:00', 0),
(11, 14, 'Nuevo match', 'Tienes una nueva conexión', '2026-11-25 11:00:00', 1),
(12, 4, 'Evento', 'Hay un evento disponible en tu zona', '2026-11-26 11:00:00', 0),
(13, 5, 'Seguridad', 'Revisa las opciones de privacidad', '2026-11-27 11:00:00', 1),
(14, 6, 'Promoción', 'Descubre los próximos eventos', '2026-11-28 11:00:00', 0),
(15, 27, 'Evento', '¡Tienes una nueva invitación a un evento de NebriTinder!', '2026-12-10 20:19:25', 1),
(16, 27, 'Evento', '¡Tienes una nueva notificación de prueba!', '2026-12-10 20:50:36', 1),
(17, 27, 'Evento', 'Notificacion de prueba creada desde Sequelize P3', '2026-12-10 20:18:09', 1),
(19, 23, 'Prueba P3', 'Notificacion para comprobar el marcado como leida', '2026-12-13 22:00:28', 0),
(20, 27, 'Evento', 'Te has apuntado al evento \"Prueba integracion notificaciones P3\" correctamente', '2026-12-13 21:19:26', 0),
(21, 23, 'Evento', 'Te has apuntado al evento \"Encuentro de invierno\" correctamente', '2026-12-13 21:46:44', 0),
(22, 21, 'Evento', 'Te has apuntado al evento \"Prueba QR P3 - Control de acceso\" correctamente', '2026-12-13 22:26:36', 0),
(23, 23, 'Evento', 'Te has apuntado al evento \"Prueba QR P3 - Control de acceso\" correctamente', '2026-12-13 22:28:20', 0);

-- Datos de perfil: 18 filas
INSERT INTO `perfil` (`id_perfil`, `id_usuario`, `nombre`, `fecha_nacimiento`, `genero`, `descripcion`, `ciudad`, `tipo_relacion`) VALUES
(1, 1, 'Daniel', '2007-02-20', 'masculino', 'descripcion1', 'Madrid', 'Soltero'),
(2, 2, 'Pedro', '2003-03-07', 'masculino', 'descripcion2', 'Barcelona', 'Soltero'),
(3, 3, 'Gonzalo', '1997-05-14', 'masculino', 'descripcion3', 'Valencia', 'Relacion abierta'),
(4, 4, 'Lucia', '2006-10-12', 'femenino', 'descripcion4', 'Castellon', 'Soltera'),
(5, 5, 'Lorena', '2002-07-01', 'femenino', 'descripcion5', 'Zaragoza', 'Soltera'),
(6, 6, 'Anastasia', '2000-01-31', 'femenino', 'descripcion6', 'Bilbao', 'Soltera'),
(7, 7, 'Marina', '1998-04-09', 'femenino', 'Descripción retirada por moderación.', 'Sevilla', 'Soltera'),
(8, 8, 'Hugo', '1992-07-18', 'masculino', 'Cocino bien y siempre digo sí a una ruta.', 'Bilbao', 'Soltero'),
(9, 9, 'Carla', '1985-03-03', 'femenino', 'Cine, libros y planes tranquilos.', 'Málaga', 'Soltera'),
(10, 10, 'Álvaro', '1980-09-21', 'masculino', 'Viajes, fotografía y buena conversación.', 'Valladolid', 'Soltero'),
(11, 11, 'Irene', '2001-12-11', 'femenino', 'Me gusta descubrir restaurantes y hacer deporte.', 'Madrid', 'Soltera'),
(12, 12, 'Sergio', '1989-01-29', 'masculino', 'Entre el mar, la música y los amigos.', 'Valencia', 'Soltero'),
(13, 13, 'Ana', '1977-05-14', 'femenino', 'Senderismo, arte y tardes de lectura.', 'Alicante', 'Soltera'),
(14, 14, 'Raúl', '1995-10-05', 'masculino', 'Busco alguien con quien descubrir lugares nuevos.', 'Barcelona', 'Soltero'),
(15, 15, 'Demo15', '2000-05-15', 'masculino', 'Perfil de prueba P1.', 'Madrid', 'Soltero'),
(16, 16, 'Demo16', '2001-06-20', 'femenino', 'Me gusta viajar, el cine, la música y conocer gente nueva.', 'Madrid', 'Soltera'),
(17, 18, 'Demo18', '2000-04-15', 'masculino', 'Me gusta el deporte, la tecnología y viajar.', 'Madrid', 'Soltero'),
(18, 23, 'Usuario Prueba', '2001-06-15', 'masculino', 'Perfil creado con JWT y Sequelize', 'Madrid', 'Soltero');

-- Datos de preferencia: 17 filas
INSERT INTO `preferencia` (`id_preferencia`, `id_usuario`, `edad_minima`, `edad_maxima`, `distancia_maxima_km`, `genero_buscado`) VALUES
(1, 1, 20, 35, NULL, 'femenino'),
(2, 2, 18, 50, 100, 'femenino'),
(3, 3, 30, 60, 5000, 'femenino'),
(4, 4, 22, 42, 150, 'masculino'),
(5, 5, 25, 50, 80, 'masculino'),
(6, 6, 25, 50, 200, 'masculino'),
(7, 7, 25, 43, 120, 'todos'),
(8, 8, 25, 42, 90, 'femenino'),
(9, 9, 33, 50, 70, 'masculino'),
(10, 10, 35, 50, 150, 'femenino'),
(11, 11, 23, 35, 60, 'todos'),
(12, 12, 27, 44, 100, 'femenino'),
(13, 13, 38, 50, 80, 'masculino'),
(14, 14, 24, 45, 200, 'femenino'),
(15, 15, 18, 60, NULL, 'todos'),
(16, 16, 18, 60, NULL, 'todos'),
(17, 18, 18, 60, NULL, 'todos');

-- Datos de presencia_mapa: 15 filas
INSERT INTO `presencia_mapa` (`id_presencia`, `id_usuario`, `id_zona`, `ultima_actualizacion`, `fecha_expiracion`) VALUES
(1, 1, 1, '2026-11-20 00:00:00', '2026-12-01 00:00:00'),
(2, 2, 2, '2026-11-20 00:00:00', '2026-12-02 00:00:00'),
(3, 3, 3, '2026-11-20 00:00:00', '2026-12-03 00:00:00'),
(4, 4, 10, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(5, 5, 11, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(6, 6, 6, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(7, 7, 4, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(8, 8, 6, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(9, 9, 5, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(10, 10, 9, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(11, 11, 1, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(12, 12, 7, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(13, 13, 2, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(14, 14, 8, '2026-11-30 10:00:00', '2026-12-01 10:00:00'),
(15, 15, 1, '2026-12-13 19:51:34', '2026-12-13 19:56:34');

-- Datos de suscripcion: 17 filas
INSERT INTO `suscripcion` (`id_suscripcion`, `id_usuario`, `id_plan`, `inicio`, `fin`, `estado`, `renovacion_automatica`, `precio_contratado`, `referencia_proveedor`) VALUES
(1, 1, 1, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'activa', 0, 0.00, NULL),
(2, 2, 2, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'cancelada', 0, 12.99, 'SUB-DEMO-002'),
(3, 3, 3, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'activa', 1, 23.99, 'SUB-DEMO-003'),
(4, 4, 1, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'activa', 0, 0.00, NULL),
(5, 5, 2, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'activa', 1, 12.99, 'SUB-DEMO-005'),
(6, 6, 3, '2026-06-01 00:00:00', '2027-06-01 00:00:00', 'activa', 1, 23.99, 'SUB-DEMO-006'),
(7, 7, 1, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 0, 0.00, NULL),
(8, 8, 2, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 1, 12.99, 'SUB-DEMO-008'),
(9, 9, 3, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 1, 23.99, 'SUB-DEMO-009'),
(10, 10, 1, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 0, 0.00, NULL),
(11, 11, 2, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 1, 12.99, 'SUB-DEMO-011'),
(12, 12, 3, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 1, 23.99, 'SUB-DEMO-012'),
(13, 13, 1, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 0, 0.00, NULL),
(14, 14, 2, '2026-11-10 00:00:00', '2027-11-10 00:00:00', 'activa', 1, 12.99, 'SUB-DEMO-014'),
(15, 18, 2, '2026-12-14 13:15:01', '2027-01-14 13:15:01', 'activa', 0, 12.99, 'PRUEBA-P1-B4-PLUS-18'),
(16, 23, 3, '2026-12-14 17:52:25', '2027-02-14 17:52:25', 'activa', 0, 23.99, 'SUB-DEMO-da40a8fa-5c2a-4db9-a1be-1d0fe5089ca6'),
(17, 23, 2, '2026-12-14 17:13:29', '2027-01-14 17:13:29', 'cancelada', 0, 12.99, 'SUB-DEMO-ceb9f315-9fdb-48bc-b93f-12be6d0669dd');

-- Datos de verificacion_cuenta: 13 filas
INSERT INTO `verificacion_cuenta` (`id_verificacion`, `id_usuario`, `tipo`, `codigo_hash`, `fecha_emision`, `fecha_expiracion`, `fecha_validacion`, `estado`) VALUES
(1, 1, 'email', 'hash_demo_verif_001', '2026-03-12 00:00:00', '2026-03-13 00:00:00', '2026-03-12 11:00:00', 'validada'),
(2, 2, 'email', 'hash_demo_verif_002', '2026-03-12 00:00:00', '2026-03-13 00:00:00', '2026-03-12 12:00:00', 'validada'),
(3, 3, 'email', 'hash_demo_verif_003', '2026-03-12 00:00:00', '2026-03-13 00:00:00', '2026-03-12 13:00:00', 'validada'),
(7, 7, 'email', 'hash_demo_verif_007', '2026-11-08 00:00:00', '2026-11-09 00:00:00', '2026-11-08 12:00:00', 'validada'),
(8, 8, 'email', 'hash_demo_verif_008', '2026-11-10 00:00:00', '2026-11-11 00:00:00', '2026-11-10 12:00:00', 'validada'),
(9, 9, 'email', 'hash_demo_verif_009', '2026-11-12 00:00:00', '2026-11-13 00:00:00', '2026-11-12 12:00:00', 'validada'),
(10, 10, 'email', 'hash_demo_verif_010', '2026-11-14 00:00:00', '2026-11-15 00:00:00', '2026-11-14 12:00:00', 'validada'),
(11, 11, 'email', 'hash_demo_verif_011', '2026-11-16 00:00:00', '2026-11-17 00:00:00', '2026-11-16 12:00:00', 'validada'),
(12, 12, 'email', 'hash_demo_verif_012', '2026-11-18 00:00:00', '2026-11-19 00:00:00', '2026-11-18 12:00:00', 'validada'),
(13, 13, 'email', 'hash_demo_verif_013', '2026-11-20 00:00:00', '2026-11-21 00:00:00', '2026-11-20 12:00:00', 'validada'),
(14, 14, 'email', 'hash_demo_verif_014', '2026-11-22 00:00:00', '2026-11-23 00:00:00', '2026-11-22 12:00:00', 'validada'),
(15, 19, 'email', 'DEMO-ADMIN-VERIF-19', '2026-12-13 19:22:06', '2026-12-13 18:23:55', NULL, 'rechazada'),
(16, 20, 'email', 'DEMO-ADMIN-VERIF-20', '2026-12-13 19:22:06', '2026-12-13 18:24:00', NULL, 'rechazada');

-- Datos de activacion_servicio: 23 filas
INSERT INTO `activacion_servicio` (`id_activacion`, `id_usuario`, `id_servicio`, `id_compra`, `id_suscripcion`, `inicio`, `fin`, `creditos_total`, `creditos_usados`, `estado`) VALUES
(1, 1, 2, 1, NULL, '2026-10-01 00:00:00', '2026-12-31 00:00:00', 1, 1, 'consumida'),
(2, 2, 2, 2, NULL, '2026-09-01 00:00:00', '2026-12-31 00:00:00', 1, 1, 'consumida'),
(3, 3, 2, 3, NULL, '2024-10-01 00:00:00', '2027-01-01 00:00:00', 1, 1, 'consumida'),
(4, 7, 2, 4, NULL, '2026-11-24 10:00:00', '2026-12-24 10:00:00', 1, 1, 'consumida'),
(5, 8, 2, 5, NULL, '2026-11-24 10:00:00', '2026-12-24 10:00:00', 1, 0, 'activa'),
(6, 9, 2, 6, NULL, '2026-11-25 10:00:00', '2026-12-25 10:00:00', 1, 1, 'consumida'),
(7, 10, 2, 7, NULL, '2026-11-25 10:00:00', '2026-12-25 10:00:00', 1, 0, 'activa'),
(8, 11, 2, 8, NULL, '2026-11-26 10:00:00', '2026-12-26 10:00:00', 1, 1, 'consumida'),
(9, 12, 2, 9, NULL, '2026-11-26 10:00:00', '2026-12-26 10:00:00', 1, 0, 'activa'),
(10, 13, 2, 10, NULL, '2026-11-27 10:00:00', '2026-12-27 10:00:00', 1, 1, 'consumida'),
(11, 14, 2, 11, NULL, '2026-11-27 10:00:00', '2026-12-27 10:00:00', 1, 0, 'activa'),
(12, 15, 2, 12, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 0, 'activa'),
(13, 15, 2, 13, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 0, 'activa'),
(14, 15, 2, 14, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 1, 'consumida'),
(15, 16, 2, 15, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 0, 'activa'),
(16, 16, 2, 16, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 0, 'activa'),
(17, 16, 2, 17, NULL, '2026-12-13 10:49:20', '2027-01-12 10:49:20', 1, 0, 'activa'),
(18, 15, 3, 18, NULL, '2026-12-13 10:49:20', '2026-12-14 10:49:20', 0, 0, 'activa'),
(19, 16, 3, 19, NULL, '2026-12-13 10:49:20', '2026-12-14 10:49:20', 0, 0, 'activa'),
(20, 16, 3, 20, NULL, '2026-12-14 13:14:51', '2026-12-15 13:14:51', 0, 0, 'activa'),
(21, 16, 1, 21, NULL, '2026-12-14 17:52:57', '2026-12-14 18:21:58', 0, 0, 'activa'),
(22, 20, 1, 22, NULL, '2026-12-14 17:49:33', '2026-12-14 17:51:00', 0, 0, 'activa'),
(23, 23, 2, 23, NULL, '2026-12-14 22:59:42', '2027-01-13 22:59:42', 1, 0, 'activa');

-- Datos de fotografia: 20 filas
INSERT INTO `fotografia` (`id_foto`, `id_perfil`, `url_foto`, `es_principal`, `fecha_subida`, `estado_moderacion`) VALUES
(1, 1, 'foto1', 1, '2026-06-12 00:00:00', 'aprobada'),
(2, 2, 'foto2', 1, '2025-05-30 00:00:00', 'aprobada'),
(3, 3, 'foto3', 1, '2012-10-10 00:00:00', 'aprobada'),
(4, 7, 'perfil_7_principal.jpg', 1, '2026-11-15 00:00:00', 'aprobada'),
(5, 8, 'perfil_8_principal.jpg', 1, '2026-11-16 00:00:00', 'aprobada'),
(6, 9, 'perfil_9_principal.jpg', 1, '2026-11-17 00:00:00', 'aprobada'),
(7, 10, 'perfil_10_principal.jpg', 1, '2026-11-18 00:00:00', 'aprobada'),
(8, 11, 'perfil_11_principal.jpg', 1, '2026-11-19 00:00:00', 'aprobada'),
(9, 12, 'perfil_12_principal.jpg', 1, '2026-11-20 00:00:00', 'aprobada'),
(10, 13, 'perfil_13_principal.jpg', 1, '2026-11-21 00:00:00', 'aprobada'),
(11, 14, 'perfil_14_principal.jpg', 1, '2026-11-22 00:00:00', 'aprobada'),
(12, 7, 'perfil_7_adicional_1.jpg', 0, '2026-11-16 00:00:00', 'aprobada'),
(13, 8, 'perfil_8_adicional_1.jpg', 0, '2026-11-17 00:00:00', 'aprobada'),
(14, 9, 'perfil_9_adicional_1.jpg', 0, '2026-11-18 00:00:00', 'aprobada'),
(15, 10, 'perfil_10_adicional_1.jpg', 0, '2026-11-19 00:00:00', 'aprobada'),
(16, 11, 'perfil_11_adicional_1.jpg', 0, '2026-11-20 00:00:00', 'aprobada'),
(17, 12, 'perfil_12_adicional_1.jpg', 0, '2026-11-21 00:00:00', 'aprobada'),
(18, 4, 'perfil_4_principal.jpg', 1, '2026-11-21 00:00:00', 'aprobada'),
(19, 5, 'perfil_5_principal.jpg', 1, '2026-11-22 00:00:00', 'aprobada'),
(20, 6, 'perfil_6_principal.jpg', 1, '2026-11-23 00:00:00', 'aprobada');

-- Datos de mensaje: 20 filas
INSERT INTO `mensaje` (`id_mensaje`, `id_match`, `id_emisor`, `contenido`, `fecha_envio`, `fecha_lectura`) VALUES
(1, 1, 1, 'texto1', '2026-08-24 00:00:00', '2026-08-24 00:00:00'),
(2, 2, 2, 'texto2', '2026-01-03 00:00:00', '2026-01-03 00:00:00'),
(3, 3, 3, 'texto3', '2015-12-25 00:00:00', '2015-12-27 00:00:00'),
(4, 4, 7, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-21 16:00:00', '2026-11-21 18:00:00'),
(5, 4, 8, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-21 18:05:00', NULL),
(6, 5, 9, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-21 16:00:00', '2026-11-21 18:00:00'),
(7, 5, 10, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-21 18:05:00', NULL),
(8, 6, 11, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-22 16:00:00', '2026-11-22 18:00:00'),
(9, 6, 12, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-22 18:05:00', NULL),
(10, 7, 7, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-22 16:00:00', '2026-11-22 18:00:00'),
(11, 7, 11, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-22 18:05:00', NULL),
(12, 8, 8, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-23 16:00:00', '2026-11-23 18:00:00'),
(13, 8, 12, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-23 18:05:00', NULL),
(14, 9, 9, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-23 16:00:00', '2026-11-23 18:00:00'),
(15, 9, 14, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-23 18:05:00', NULL),
(16, 10, 10, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-24 16:00:00', '2026-11-24 18:00:00'),
(17, 10, 13, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-24 18:05:00', NULL),
(18, 11, 13, 'Hola, ¿qué tal? He visto que tenemos cosas en común.', '2026-11-24 16:00:00', '2026-11-24 18:00:00'),
(19, 11, 14, '¡Hola! ¿Te apetece que charlemos un rato?', '2026-11-24 18:05:00', NULL),
(20, 13, 23, 'Hola, hemos hecho match en NebriTinder!', '2026-12-09 19:03:58', '2026-12-10 12:36:44');

-- Datos de pago_suscripcion: 1 filas
INSERT INTO `pago_suscripcion` (`id_pago`, `id_usuario`, `id_suscripcion`, `importe`, `fin_anterior`, `estado`, `proveedor_pago`, `referencia_pago`, `fecha_creacion`, `fecha_confirmacion`, `fecha_aplicacion`) VALUES
(1, 23, 16, 23.99, '2027-01-14 17:52:25', 'aplicado', 'demo', 'REN-DEMO-c811afc6-4684-4bf4-8880-4bf39b197ac1', '2026-12-14 19:06:27', '2026-12-14 19:25:52', '2026-12-14 19:25:59');

-- Datos de participacion_evento: 23 filas
INSERT INTO `participacion_evento` (`id_participacion`, `id_usuario`, `id_evento`, `fecha_checkin`, `fecha_checkout`, `visible_en_evento`) VALUES
(1, 1, 1, '2026-11-20 18:05:00', '2026-11-20 19:30:00', 1),
(2, 4, 1, '2026-11-20 18:10:00', '2026-11-20 19:45:00', 0),
(3, 2, 2, '2026-11-22 17:05:00', '2026-11-22 20:00:00', 1),
(4, 7, 4, NULL, NULL, 1),
(5, 8, 4, NULL, NULL, 0),
(6, 11, 5, NULL, NULL, 1),
(7, 4, 5, NULL, NULL, 0),
(8, 9, 6, NULL, NULL, 1),
(9, 10, 6, NULL, NULL, 0),
(10, 8, 7, NULL, NULL, 1),
(11, 12, 8, NULL, NULL, 1),
(12, 14, 9, NULL, NULL, 1),
(13, 13, 10, NULL, NULL, 0),
(14, 5, 10, NULL, NULL, 1),
(15, 6, 3, NULL, NULL, 1),
(16, 3, 2, NULL, NULL, 0),
(17, 1, 5, NULL, NULL, 1),
(21, 27, 3, '2026-12-12 20:35:06', '2026-12-12 20:35:11', 1),
(22, 27, 14, NULL, NULL, 1),
(23, 27, 16, NULL, NULL, 1),
(24, 23, 3, NULL, NULL, 1),
(25, 21, 17, NULL, NULL, 1),
(26, 23, 17, '2026-12-13 22:29:01', '2026-12-13 22:35:38', 1);

-- Datos de perfil_interes: 40 filas
INSERT INTO `perfil_interes` (`id_perfil`, `id_interes`) VALUES
(1, 1),
(1, 4),
(1, 5),
(1, 6),
(2, 2),
(2, 8),
(2, 14),
(3, 3),
(3, 7),
(3, 20),
(4, 4),
(4, 9),
(5, 5),
(5, 12),
(6, 6),
(6, 11),
(7, 5),
(7, 6),
(7, 19),
(8, 6),
(8, 8),
(8, 17),
(9, 4),
(9, 7),
(9, 18),
(10, 9),
(10, 16),
(10, 19),
(11, 10),
(11, 14),
(11, 22),
(12, 5),
(12, 15),
(12, 16),
(13, 7),
(13, 15),
(13, 20),
(14, 8),
(14, 9),
(14, 23);

-- Datos de token_promocional: 22 filas
INSERT INTO `token_promocional` (`id_token`, `id_usuario`, `id_evento`, `codigo_hash`, `fecha_emision`, `fecha_expiracion`, `estado`) VALUES
(1, 1, 1, 'hash_demo_token_001', '2026-11-18 00:00:00', '2026-11-30 00:00:00', 'canjeado'),
(2, 4, 1, 'hash_demo_token_002', '2026-11-18 00:00:00', '2026-11-30 00:00:00', 'emitido'),
(3, 2, 2, 'hash_demo_token_003', '2026-11-19 00:00:00', '2026-11-30 00:00:00', 'canjeado'),
(4, 7, 4, 'hash_demo_token_004', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'canjeado'),
(5, 8, 4, 'hash_demo_token_005', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(6, 11, 5, 'hash_demo_token_006', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'canjeado'),
(7, 4, 5, 'hash_demo_token_007', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(8, 9, 6, 'hash_demo_token_008', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'canjeado'),
(9, 10, 6, 'hash_demo_token_009', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(10, 8, 7, 'hash_demo_token_010', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(11, 12, 8, 'hash_demo_token_011', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'canjeado'),
(12, 14, 9, 'hash_demo_token_012', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(13, 13, 10, 'hash_demo_token_013', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'canjeado'),
(14, 5, 10, 'hash_demo_token_014', '2026-11-24 00:00:00', '2026-12-20 00:00:00', 'emitido'),
(15, 25, 14, '942b213c83306717a7f2147e4a9b4daf3c27b2dde2f6eae2cb98dfdeff79d7d3', '2026-12-13 20:23:23', '2027-01-20 23:59:00', 'emitido'),
(16, 23, 14, '4004ac0a055c37f36f86b53cea8db63972236333a28b96aac9a3be17f15ba807', '2026-12-13 20:40:29', '2027-01-20 23:59:00', 'canjeado'),
(17, 25, 14, 'fbc94e800323131ce7e82ac89f2df90971deee52a14efd82e9bdffe5af7ab06a', '2026-12-13 20:45:32', '2027-01-20 23:59:00', 'emitido'),
(18, 25, 14, 'c74e21a6890b03b4a6d33419d9886e6b4328d24613d620c4bf50db39461ca0cb', '2026-12-13 20:47:36', '2027-01-20 23:59:00', 'emitido'),
(19, 23, 14, '2c1cd1df60170ac1caa0509740a733dd104f5fd52bf069700946409cf13cc0d5', '2026-12-13 20:48:14', '2027-01-20 23:59:00', 'emitido'),
(20, 23, 14, 'eecfb76aca7f659fe075e5fc39ea050db743772445971b5bbbec8b9af3eabc39', '2026-12-13 20:48:21', '2027-01-20 23:59:00', 'emitido'),
(21, 23, 14, '8eb4933a21bddd28bbc2b3fd32fe83d2c2ebad5474cc62ffe3ca79d58a135f19', '2026-12-13 20:50:23', '2026-12-12 21:50:36', 'emitido'),
(22, 23, 14, '2875bf04a3f03b10d7cae64cb11b842b620b4e4debb06ea9196c5633290f93d1', '2026-12-13 20:51:31', '2026-12-12 21:51:41', 'emitido');

-- Datos de canje_token: 8 filas
INSERT INTO `canje_token` (`id_canje`, `id_token`, `id_operador`, `fecha_canje`, `punto_canje`) VALUES
(1, 1, NULL, '2026-11-20 18:05:00', 'Acceso evento Madrid'),
(2, 3, NULL, '2026-11-22 17:05:00', 'Acceso evento Alicante'),
(3, 4, NULL, '2026-11-26 18:10:00', 'Recepción evento Sevilla'),
(4, 6, NULL, '2026-11-27 17:10:00', 'Acceso encuentro Madrid'),
(5, 8, NULL, '2026-11-28 17:10:00', 'Acceso paseo Málaga'),
(6, 11, NULL, '2026-11-30 17:10:00', 'Recepción evento Valencia'),
(7, 13, NULL, '2026-11-30 16:10:00', 'Entrada evento Alicante'),
(8, 16, NULL, '2026-12-13 20:41:12', 'Canje online');

-- Datos de sesion_a_ciegas: 9 filas
INSERT INTO `sesion_a_ciegas` (`id_sesion`, `id_usuario1`, `id_usuario2`, `fecha_inicio`, `fecha_fin`, `estado`, `aceptar_revelar1`, `aceptar_revelar2`, `id_activacion_consumida`, `mes_consumo_plan`) VALUES
(1, 1, 4, '2026-10-23 00:00:00', '2026-10-31 00:00:00', 'Terminado', 0, 1, 1, NULL),
(2, 2, 5, '2026-09-25 00:00:00', NULL, 'En proceso', 1, 1, 2, NULL),
(3, 3, 6, '2024-11-16 00:00:00', NULL, 'En proceso', 1, 1, 3, NULL),
(4, 7, 8, '2026-11-27 17:00:00', '2026-11-27 17:45:00', 'Terminado', 1, 1, 4, NULL),
(5, 9, 10, '2026-11-28 18:00:00', '2026-11-28 18:30:00', 'Terminado', 0, 1, 6, NULL),
(6, 11, 12, '2026-11-29 19:00:00', '2026-12-13 13:43:55', 'Cancelado', 0, 0, 8, NULL),
(7, 13, 14, '2026-11-30 17:00:00', NULL, 'En proceso', 1, 0, 10, NULL),
(8, 15, 16, '2026-12-13 11:01:09', '2026-12-13 19:09:58', 'Terminado', 1, 1, 14, NULL),
(9, 16, 18, '2026-12-14 12:53:33', NULL, 'En proceso', 0, 0, NULL, '2026-12-01');

-- Datos de respuesta_ciegas: 19 filas
INSERT INTO `respuesta_ciegas` (`id_respuesta`, `id_sesion`, `id_pregunta`, `id_usuario`, `respuesta`, `fecha_respuesta`) VALUES
(1, 1, 1, 1, 'respuesta1', '2026-10-23 00:00:00'),
(2, 2, 2, 2, 'respuesta2', '2026-09-25 00:00:00'),
(3, 3, 3, 3, 'respuesta3', '2024-11-16 00:00:00'),
(4, 1, 1, 4, 'Me gusta salir a correr', '2026-11-20 18:00:00'),
(5, 2, 2, 5, 'Mi plato favorito es la pasta', '2026-11-21 19:00:00'),
(6, 3, 3, 6, 'Caminar y estar al aire libre', '2026-11-22 18:00:00'),
(7, 4, 4, 7, 'Salir a caminar y después tomar un café', '2026-11-27 17:10:00'),
(8, 4, 4, 8, 'Una ruta en bicicleta', '2026-11-27 17:12:00'),
(9, 4, 5, 7, 'La música que escuchaba de adolescente', '2026-11-27 17:20:00'),
(10, 5, 6, 9, 'Montaña, sobre todo en otoño', '2026-11-28 18:10:00'),
(11, 5, 6, 10, 'Playa, sin duda', '2026-11-28 18:12:00'),
(12, 6, 7, 11, 'La comida casera', '2026-11-29 19:10:00'),
(13, 6, 7, 12, 'La paella', '2026-11-29 19:11:00'),
(14, 7, 8, 13, 'Una comedia clásica', '2026-11-30 17:10:00'),
(15, 7, 8, 14, 'Una película de aventuras', '2026-11-30 17:12:00'),
(16, 8, 4, 15, 'Ir a la montaña y comer fuera.', '2026-12-13 11:22:30'),
(17, 8, 4, 16, 'Ver una película y cocinar algo rico.', '2026-12-13 11:22:48'),
(18, 8, 10, 15, 'Me encanta viajar y conocer sitios nuevos.', '2026-12-13 19:09:38'),
(19, 8, 10, 16, 'También me gusta viajar, especialmente a otros países.', '2026-12-13 19:09:48');

COMMIT;
