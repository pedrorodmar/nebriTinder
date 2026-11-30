CREATE DATABASE  IF NOT EXISTS `nebritinder` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `nebritinder`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: nebritinder
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activacion_servicio`
--

DROP TABLE IF EXISTS `activacion_servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activacion_servicio` (
  `id_activacion` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_servicio` int unsigned NOT NULL,
  `id_compra` bigint unsigned NOT NULL,
  `id_suscripcion` bigint unsigned DEFAULT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `creditos_total` int unsigned NOT NULL,
  `creditos_usados` int unsigned NOT NULL,
  `estado` enum('activa','consumida','caducada','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_activacion`),
  UNIQUE KEY `uq_activacion_servicio_id_compra` (`id_compra`),
  KEY `fk_activacion_servicio_id_usuario` (`id_usuario`),
  KEY `fk_activacion_servicio_id_suscripcion` (`id_suscripcion`),
  KEY `fk_activacion_servicio_id_servicio` (`id_servicio`),
  CONSTRAINT `fk_activacion_servicio_id_compra` FOREIGN KEY (`id_compra`) REFERENCES `compra_servicio` (`id_compra`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_activacion_servicio_id_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_activacion_servicio_id_suscripcion` FOREIGN KEY (`id_suscripcion`) REFERENCES `suscripcion` (`id_suscripcion`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_activacion_servicio_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_activacion_creditos` CHECK ((`creditos_usados` <= `creditos_total`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activacion_servicio`
--

LOCK TABLES `activacion_servicio` WRITE;
/*!40000 ALTER TABLE `activacion_servicio` DISABLE KEYS */;
INSERT INTO `activacion_servicio` VALUES (1,1,2,1,NULL,'2026-10-01 00:00:00','2026-12-31 00:00:00',1,1,'consumida'),(2,2,2,2,NULL,'2026-09-01 00:00:00','2026-12-31 00:00:00',1,1,'consumida'),(3,3,2,3,NULL,'2024-10-01 00:00:00','2027-01-01 00:00:00',1,1,'consumida'),(4,7,2,4,NULL,'2026-11-24 10:00:00','2026-12-24 10:00:00',1,1,'consumida'),(5,8,2,5,NULL,'2026-11-24 10:00:00','2026-12-24 10:00:00',1,0,'activa'),(6,9,2,6,NULL,'2026-11-25 10:00:00','2026-12-25 10:00:00',1,1,'consumida'),(7,10,2,7,NULL,'2026-11-25 10:00:00','2026-12-25 10:00:00',1,0,'activa'),(8,11,2,8,NULL,'2026-11-26 10:00:00','2026-12-26 10:00:00',1,1,'consumida'),(9,12,2,9,NULL,'2026-11-26 10:00:00','2026-12-26 10:00:00',1,0,'activa'),(10,13,2,10,NULL,'2026-11-27 10:00:00','2026-12-27 10:00:00',1,1,'consumida'),(11,14,2,11,NULL,'2026-11-27 10:00:00','2026-12-27 10:00:00',1,0,'activa');
/*!40000 ALTER TABLE `activacion_servicio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bloqueo`
--

DROP TABLE IF EXISTS `bloqueo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bloqueo` (
  `id_bloqueo` bigint unsigned NOT NULL,
  `id_bloqueador` int unsigned NOT NULL,
  `id_bloqueado` int unsigned NOT NULL,
  `fecha_bloqueo` datetime NOT NULL,
  PRIMARY KEY (`id_bloqueo`),
  KEY `fk_bloqueo_id_bloqueador` (`id_bloqueador`),
  KEY `fk_bloqueo_id_bloqueado` (`id_bloqueado`),
  CONSTRAINT `fk_bloqueo_id_bloqueado` FOREIGN KEY (`id_bloqueado`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_bloqueo_id_bloqueador` FOREIGN KEY (`id_bloqueador`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_bloqueo_diferentes` CHECK ((`id_bloqueador` <> `id_bloqueado`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bloqueo`
--

LOCK TABLES `bloqueo` WRITE;
/*!40000 ALTER TABLE `bloqueo` DISABLE KEYS */;
INSERT INTO `bloqueo` VALUES (1,1,4,'2026-11-25 00:00:00'),(2,2,5,'2026-11-25 00:00:00'),(3,3,6,'2026-11-25 00:00:00'),(4,7,2,'2026-11-24 00:00:00'),(5,8,5,'2026-11-25 00:00:00'),(6,14,6,'2026-11-27 00:00:00');
/*!40000 ALTER TABLE `bloqueo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `canje_token`
--

DROP TABLE IF EXISTS `canje_token`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `canje_token` (
  `id_canje` bigint unsigned NOT NULL,
  `id_token` bigint unsigned NOT NULL,
  `id_operador` int unsigned DEFAULT NULL,
  `fecha_canje` datetime NOT NULL,
  `punto_canje` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_canje`),
  UNIQUE KEY `uq_canje_token_id_token` (`id_token`),
  KEY `fk_canje_token_id_operador` (`id_operador`),
  CONSTRAINT `fk_canje_token_id_operador` FOREIGN KEY (`id_operador`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_canje_token_id_token` FOREIGN KEY (`id_token`) REFERENCES `token_promocional` (`id_token`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `canje_token`
--

LOCK TABLES `canje_token` WRITE;
/*!40000 ALTER TABLE `canje_token` DISABLE KEYS */;
INSERT INTO `canje_token` VALUES (1,1,NULL,'2026-11-20 18:05:00','Acceso evento Madrid'),(2,3,NULL,'2026-11-22 17:05:00','Acceso evento Alicante'),(3,4,NULL,'2026-11-26 18:10:00','Recepción evento Sevilla'),(4,6,NULL,'2026-11-27 17:10:00','Acceso encuentro Madrid'),(5,8,NULL,'2026-11-28 17:10:00','Acceso paseo Málaga'),(6,11,NULL,'2026-11-30 17:10:00','Recepción evento Valencia'),(7,13,NULL,'2026-11-30 16:10:00','Entrada evento Alicante');
/*!40000 ALTER TABLE `canje_token` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `compra_servicio`
--

DROP TABLE IF EXISTS `compra_servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `compra_servicio` (
  `id_compra` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_servicio` int unsigned NOT NULL,
  `importe_pagado` decimal(8,2) NOT NULL,
  `estado` enum('pendiente','confirmada','cancelada','reembolsada') COLLATE utf8mb4_unicode_ci NOT NULL,
  `proveedor_pago` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `referencia_pago` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_compra` datetime NOT NULL,
  `fecha_confirmacion` datetime NOT NULL,
  PRIMARY KEY (`id_compra`),
  UNIQUE KEY `uq_compra_servicio_referencia_pago` (`referencia_pago`),
  KEY `fk_compra_servicio_id_usuario` (`id_usuario`),
  KEY `fk_compra_servicio_id_servicio` (`id_servicio`),
  CONSTRAINT `fk_compra_servicio_id_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_compra_servicio_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `compra_servicio`
--

LOCK TABLES `compra_servicio` WRITE;
/*!40000 ALTER TABLE `compra_servicio` DISABLE KEYS */;
INSERT INTO `compra_servicio` VALUES (1,1,2,2.99,'confirmada','demo','PAGO-DEMO-001','2026-10-01 00:00:00','2026-10-01 00:10:00'),(2,2,2,2.99,'confirmada','demo','PAGO-DEMO-002','2026-09-01 00:00:00','2026-09-01 00:10:00'),(3,3,2,2.99,'confirmada','demo','PAGO-DEMO-003','2024-10-01 00:00:00','2024-10-01 00:10:00'),(4,7,2,2.99,'confirmada','demo','PAGO-DEMO-004','2026-11-24 10:00:00','2026-11-24 10:10:00'),(5,8,2,2.99,'confirmada','demo','PAGO-DEMO-005','2026-11-24 10:00:00','2026-11-24 10:10:00'),(6,9,2,2.99,'confirmada','demo','PAGO-DEMO-006','2026-11-25 10:00:00','2026-11-25 10:10:00'),(7,10,2,2.99,'confirmada','demo','PAGO-DEMO-007','2026-11-25 10:00:00','2026-11-25 10:10:00'),(8,11,2,2.99,'confirmada','demo','PAGO-DEMO-008','2026-11-26 10:00:00','2026-11-26 10:10:00'),(9,12,2,2.99,'confirmada','demo','PAGO-DEMO-009','2026-11-26 10:00:00','2026-11-26 10:10:00'),(10,13,2,2.99,'confirmada','demo','PAGO-DEMO-010','2026-11-27 10:00:00','2026-11-27 10:10:00'),(11,14,2,2.99,'confirmada','demo','PAGO-DEMO-011','2026-11-27 10:00:00','2026-11-27 10:10:00');
/*!40000 ALTER TABLE `compra_servicio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `configuracion_mapa`
--

DROP TABLE IF EXISTS `configuracion_mapa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `configuracion_mapa` (
  `id_configuracion` int unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `consentimiento` tinyint(1) NOT NULL,
  `visible_mapa` tinyint(1) NOT NULL,
  `fecha_consentimiento` datetime NOT NULL,
  PRIMARY KEY (`id_configuracion`),
  UNIQUE KEY `uq_configuracion_mapa_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_configuracion_mapa_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `configuracion_mapa`
--

LOCK TABLES `configuracion_mapa` WRITE;
/*!40000 ALTER TABLE `configuracion_mapa` DISABLE KEYS */;
INSERT INTO `configuracion_mapa` VALUES (1,1,1,1,'2026-10-25 00:00:00'),(2,2,1,1,'2026-09-30 00:00:00'),(3,3,1,1,'2024-11-18 00:00:00'),(4,4,1,1,'2026-11-18 00:00:00'),(5,5,1,1,'2026-11-19 00:00:00'),(6,6,1,0,'2026-11-20 00:00:00'),(7,7,1,1,'2026-11-21 00:00:00'),(8,8,1,1,'2026-11-22 00:00:00'),(9,9,1,0,'2026-11-23 00:00:00'),(10,10,1,1,'2026-11-24 00:00:00'),(11,11,1,1,'2026-11-25 00:00:00'),(12,12,1,0,'2026-11-26 00:00:00'),(13,13,1,1,'2026-11-27 00:00:00'),(14,14,1,1,'2026-11-18 00:00:00');
/*!40000 ALTER TABLE `configuracion_mapa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `configuracion_privacidad`
--

DROP TABLE IF EXISTS `configuracion_privacidad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `configuracion_privacidad` (
  `id_configuracion_privacidad` int unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `solicita_modo_discreto` tinyint(1) NOT NULL,
  `mostrar_en_descubrimiento` tinyint(1) NOT NULL,
  `fecha_actualizacion` datetime NOT NULL,
  PRIMARY KEY (`id_configuracion_privacidad`),
  UNIQUE KEY `uq_configuracion_privacidad_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_configuracion_privacidad_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `configuracion_privacidad`
--

LOCK TABLES `configuracion_privacidad` WRITE;
/*!40000 ALTER TABLE `configuracion_privacidad` DISABLE KEYS */;
INSERT INTO `configuracion_privacidad` VALUES (1,1,1,0,'2026-11-15 00:00:00'),(2,2,0,1,'2026-11-12 00:00:00'),(3,3,1,0,'2026-11-20 00:00:00'),(4,4,0,1,'2026-11-28 00:00:00'),(5,5,0,1,'2026-11-28 00:00:00'),(6,6,0,1,'2026-11-28 00:00:00'),(7,7,1,0,'2026-11-28 00:00:00'),(8,8,0,1,'2026-11-28 00:00:00'),(9,9,1,0,'2026-11-28 00:00:00'),(10,10,0,1,'2026-11-28 00:00:00'),(11,11,0,1,'2026-11-28 00:00:00'),(12,12,0,1,'2026-11-28 00:00:00'),(13,13,1,0,'2026-11-28 00:00:00'),(14,14,0,1,'2026-11-28 00:00:00');
/*!40000 ALTER TABLE `configuracion_privacidad` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `denuncia`
--

DROP TABLE IF EXISTS `denuncia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `denuncia` (
  `id_denuncia` bigint unsigned NOT NULL,
  `id_denunciante` int unsigned NOT NULL,
  `id_denunciado` int unsigned NOT NULL,
  `motivo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_denuncia` datetime NOT NULL,
  `estado` enum('pendiente','en_revision','aceptada','rechazada') COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_administrador` int unsigned DEFAULT NULL,
  PRIMARY KEY (`id_denuncia`),
  KEY `fk_denuncia_id_denunciante` (`id_denunciante`),
  KEY `fk_denuncia_id_denunciado` (`id_denunciado`),
  KEY `fk_denuncia_id_administrador` (`id_administrador`),
  CONSTRAINT `fk_denuncia_id_administrador` FOREIGN KEY (`id_administrador`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_denuncia_id_denunciado` FOREIGN KEY (`id_denunciado`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_denuncia_id_denunciante` FOREIGN KEY (`id_denunciante`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_denuncia_diferentes` CHECK ((`id_denunciante` <> `id_denunciado`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `denuncia`
--

LOCK TABLES `denuncia` WRITE;
/*!40000 ALTER TABLE `denuncia` DISABLE KEYS */;
INSERT INTO `denuncia` VALUES (1,1,4,'spam','Denuncia de ejemplo 1','2026-11-20 00:00:00','pendiente',NULL),(2,2,5,'perfil_falso','Denuncia de ejemplo 2','2026-11-20 00:00:00','pendiente',NULL),(3,3,6,'acoso','descripcion1','2020-02-10 00:00:00','aceptada',NULL),(4,11,3,'spam','Mensajes repetitivos no solicitados','2026-11-25 00:00:00','pendiente',NULL),(5,9,6,'perfil_falso','Sospecha de datos del perfil incorrectos','2026-11-26 00:00:00','pendiente',NULL),(6,14,2,'acoso','Comportamiento inapropiado durante una conversación','2026-11-27 00:00:00','en_revision',NULL);
/*!40000 ALTER TABLE `denuncia` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evento`
--

DROP TABLE IF EXISTS `evento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evento` (
  `id_evento` int unsigned NOT NULL,
  `id_zona` int unsigned NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('social') COLLATE utf8mb4_unicode_ci NOT NULL,
  `ciudad` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `organizador` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('programado','en_curso','finalizado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_evento`),
  KEY `fk_evento_id_zona` (`id_zona`),
  CONSTRAINT `fk_evento_id_zona` FOREIGN KEY (`id_zona`) REFERENCES `zona_mapa` (`id_zona`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evento`
--

LOCK TABLES `evento` WRITE;
/*!40000 ALTER TABLE `evento` DISABLE KEYS */;
INSERT INTO `evento` VALUES (1,1,'Encuentro de café','social','Madrid','2026-11-20 18:00:00','2026-11-20 20:00:00','Equipo Nebri','finalizado'),(2,2,'Ruta gastronómica','social','Alicante','2026-11-22 17:00:00','2026-11-22 21:00:00','Equipo Nebri','finalizado'),(3,3,'Encuentro de invierno','social','Las Palmas','2026-12-12 18:00:00','2026-12-12 21:00:00','Equipo Nebri','programado'),(4,4,'Tarde de juegos de mesa','social','Sevilla','2026-12-05 18:00:00','2026-11-26 18:00:00','46352.833333333336','finalizado'),(5,1,'Café y conversación','social','Madrid','2026-12-06 17:00:00','2026-11-27 17:00:00','46353.791666666664','finalizado'),(6,5,'Paseo cultural','social','Málaga','2026-12-09 17:00:00','2026-11-28 17:00:00','46354.791666666664','finalizado'),(7,6,'Encuentro gastronómico','social','Bilbao','2026-12-10 19:00:00','2026-11-29 19:00:00','46355.875','finalizado'),(8,7,'Quedada fotográfica','social','Valencia','2026-12-11 17:00:00','2026-11-30 17:00:00','46356.791666666664','finalizado'),(9,8,'Ruta por el centro','social','Barcelona','2026-12-12 11:00:00','2026-12-12 11:00:00','46368.541666666664','programado'),(10,2,'Taller de conversación','social','Alicante','2026-11-30 16:00:00','2026-11-30 18:00:00','46356.833333333336','finalizado');
/*!40000 ALTER TABLE `evento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fotografia`
--

DROP TABLE IF EXISTS `fotografia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fotografia` (
  `id_foto` int unsigned NOT NULL,
  `id_perfil` int unsigned NOT NULL,
  `url_foto` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `es_principal` tinyint(1) NOT NULL,
  `fecha_subida` datetime NOT NULL,
  `estado_moderacion` enum('pendiente','aprobada','rechazada') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_foto`),
  KEY `fk_fotografia_id_perfil` (`id_perfil`),
  CONSTRAINT `fk_fotografia_id_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfil` (`id_perfil`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fotografia`
--

LOCK TABLES `fotografia` WRITE;
/*!40000 ALTER TABLE `fotografia` DISABLE KEYS */;
INSERT INTO `fotografia` VALUES (1,1,'foto1',1,'2026-06-12 00:00:00','aprobada'),(2,2,'foto2',1,'2025-05-30 00:00:00','aprobada'),(3,3,'foto3',1,'2012-10-10 00:00:00','aprobada'),(4,7,'perfil_7_principal.jpg',1,'2026-11-15 00:00:00','aprobada'),(5,8,'perfil_8_principal.jpg',1,'2026-11-16 00:00:00','aprobada'),(6,9,'perfil_9_principal.jpg',1,'2026-11-17 00:00:00','aprobada'),(7,10,'perfil_10_principal.jpg',1,'2026-11-18 00:00:00','aprobada'),(8,11,'perfil_11_principal.jpg',1,'2026-11-19 00:00:00','aprobada'),(9,12,'perfil_12_principal.jpg',1,'2026-11-20 00:00:00','aprobada'),(10,13,'perfil_13_principal.jpg',1,'2026-11-21 00:00:00','aprobada'),(11,14,'perfil_14_principal.jpg',1,'2026-11-22 00:00:00','aprobada'),(12,7,'perfil_7_adicional_1.jpg',0,'2026-11-16 00:00:00','aprobada'),(13,8,'perfil_8_adicional_1.jpg',0,'2026-11-17 00:00:00','aprobada'),(14,9,'perfil_9_adicional_1.jpg',0,'2026-11-18 00:00:00','aprobada'),(15,10,'perfil_10_adicional_1.jpg',0,'2026-11-19 00:00:00','aprobada'),(16,11,'perfil_11_adicional_1.jpg',0,'2026-11-20 00:00:00','aprobada'),(17,12,'perfil_12_adicional_1.jpg',0,'2026-11-21 00:00:00','aprobada'),(18,4,'perfil_4_principal.jpg',1,'2026-11-21 00:00:00','aprobada'),(19,5,'perfil_5_principal.jpg',1,'2026-11-22 00:00:00','aprobada'),(20,6,'perfil_6_principal.jpg',1,'2026-11-23 00:00:00','aprobada');
/*!40000 ALTER TABLE `fotografia` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `interaccion`
--

DROP TABLE IF EXISTS `interaccion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `interaccion` (
  `id_interaccion` bigint unsigned NOT NULL,
  `id_emisor` int unsigned NOT NULL,
  `id_receptor` int unsigned NOT NULL,
  `tipo` enum('LIKE','DISLIKE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_interaccion` datetime NOT NULL,
  PRIMARY KEY (`id_interaccion`),
  KEY `fk_interaccion_id_emisor` (`id_emisor`),
  KEY `fk_interaccion_id_receptor` (`id_receptor`),
  CONSTRAINT `fk_interaccion_id_emisor` FOREIGN KEY (`id_emisor`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_interaccion_id_receptor` FOREIGN KEY (`id_receptor`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_interaccion_diferentes` CHECK ((`id_emisor` <> `id_receptor`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `interaccion`
--

LOCK TABLES `interaccion` WRITE;
/*!40000 ALTER TABLE `interaccion` DISABLE KEYS */;
INSERT INTO `interaccion` VALUES (1,1,4,'LIKE','2026-08-23 00:00:00'),(2,2,5,'LIKE','2025-12-12 00:00:00'),(3,3,6,'DISLIKE','2015-12-25 18:00:00'),(4,4,1,'LIKE','2026-08-23 12:00:00'),(5,5,2,'LIKE','2025-12-13 00:00:00'),(6,3,6,'LIKE','2015-12-24 00:00:00'),(7,6,3,'LIKE','2015-12-24 01:00:00'),(8,7,8,'LIKE','2026-11-19 11:00:00'),(9,8,7,'LIKE','2026-11-19 11:28:48'),(10,9,10,'LIKE','2026-11-19 12:00:00'),(11,10,9,'LIKE','2026-11-19 12:28:48'),(12,11,12,'LIKE','2026-11-20 13:00:00'),(13,12,11,'LIKE','2026-11-20 13:28:48'),(14,7,11,'LIKE','2026-11-20 14:00:00'),(15,11,7,'LIKE','2026-11-20 14:28:48'),(16,8,12,'LIKE','2026-11-21 11:00:00'),(17,12,8,'LIKE','2026-11-21 11:28:48'),(18,9,14,'LIKE','2026-11-21 12:00:00'),(19,14,9,'LIKE','2026-11-21 12:28:48'),(20,10,13,'LIKE','2026-11-22 13:00:00'),(21,13,10,'LIKE','2026-11-22 13:28:48'),(22,13,14,'LIKE','2026-11-22 14:00:00'),(23,14,13,'LIKE','2026-11-22 14:28:48'),(24,7,9,'LIKE','2026-11-27 10:00:00'),(25,11,14,'DISLIKE','2026-11-27 11:00:00'),(26,12,4,'LIKE','2026-11-28 12:00:00'),(27,13,5,'DISLIKE','2026-11-28 15:00:00');
/*!40000 ALTER TABLE `interaccion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `interes`
--

DROP TABLE IF EXISTS `interes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `interes` (
  `id_interes` int unsigned NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoria` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_interes`),
  UNIQUE KEY `uq_interes_nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `interes`
--

LOCK TABLES `interes` WRITE;
/*!40000 ALTER TABLE `interes` DISABLE KEYS */;
INSERT INTO `interes` VALUES (1,'Deportista','Deporte','Que haga deporte'),(2,'Motera','Motor','Que le gusten las motos'),(3,'Viajera','Viajes','Que le guste viajar'),(4,'Cine','Cultura','Películas, estrenos y festivales'),(5,'Música en directo','Ocio','Conciertos y actuaciones musicales'),(6,'Senderismo','Deporte','Rutas y actividades en la naturaleza'),(7,'Lectura','Cultura','Libros y clubes de lectura'),(8,'Cocina','Gastronomía','Preparar platos y descubrir recetas'),(9,'Fotografía','Arte','Fotografía creativa y viajes fotográficos'),(10,'Baile','Ocio','Bailes sociales y clases de baile'),(11,'Videojuegos','Entretenimiento','Videojuegos de distintos géneros'),(12,'Animales','Naturaleza','Interés por los animales y su bienestar'),(13,'Teatro','Cultura','Obras y espectáculos teatrales'),(14,'Running','Deporte','Correr y participar en carreras'),(15,'Yoga','Bienestar','Práctica de yoga y relajación'),(16,'Museos','Arte','Exposiciones, museos y galerías'),(17,'Ciclismo','Deporte','Salidas y rutas en bicicleta'),(18,'Series','Entretenimiento','Series y recomendaciones'),(19,'Viajes culturales','Viajes','Descubrir otras ciudades y culturas'),(20,'Juegos de mesa','Ocio','Juegos y actividades en grupo'),(21,'Naturaleza','Naturaleza','Escapadas al aire libre'),(22,'Café de especialidad','Gastronomía','Cafeterías y degustaciones'),(23,'Voluntariado','Social','Colaboración en causas sociales');
/*!40000 ALTER TABLE `interes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `match_usuario`
--

DROP TABLE IF EXISTS `match_usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `match_usuario` (
  `id_match` bigint unsigned NOT NULL,
  `id_usuario1` int unsigned NOT NULL,
  `id_usuario2` int unsigned NOT NULL,
  `fecha_match` datetime NOT NULL,
  `estado` enum('Activo','Desactivado') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_match`),
  KEY `fk_match_usuario_id_usuario1` (`id_usuario1`),
  KEY `fk_match_usuario_id_usuario2` (`id_usuario2`),
  CONSTRAINT `fk_match_usuario_id_usuario1` FOREIGN KEY (`id_usuario1`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_match_usuario_id_usuario2` FOREIGN KEY (`id_usuario2`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_match_diferentes` CHECK ((`id_usuario1` <> `id_usuario2`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `match_usuario`
--

LOCK TABLES `match_usuario` WRITE;
/*!40000 ALTER TABLE `match_usuario` DISABLE KEYS */;
INSERT INTO `match_usuario` VALUES (1,1,4,'2026-08-24 00:00:00','Activo'),(2,2,5,'2026-01-03 00:00:00','Activo'),(3,3,6,'2015-12-25 00:00:00','Desactivado'),(4,7,8,'2026-11-20 14:00:00','Activo'),(5,9,10,'2026-11-20 14:00:00','Activo'),(6,11,12,'2026-11-21 14:00:00','Activo'),(7,7,11,'2026-11-21 14:00:00','Activo'),(8,8,12,'2026-11-22 14:00:00','Activo'),(9,9,14,'2026-11-22 14:00:00','Activo'),(10,10,13,'2026-11-23 14:00:00','Activo'),(11,13,14,'2026-11-23 14:00:00','Activo');
/*!40000 ALTER TABLE `match_usuario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mensaje`
--

DROP TABLE IF EXISTS `mensaje`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mensaje` (
  `id_mensaje` bigint unsigned NOT NULL,
  `id_match` bigint unsigned NOT NULL,
  `id_emisor` int unsigned NOT NULL,
  `contenido` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_envio` datetime NOT NULL,
  `fecha_lectura` datetime DEFAULT NULL,
  PRIMARY KEY (`id_mensaje`),
  KEY `fk_mensaje_id_emisor` (`id_emisor`),
  KEY `fk_mensaje_id_match` (`id_match`),
  CONSTRAINT `fk_mensaje_id_emisor` FOREIGN KEY (`id_emisor`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_mensaje_id_match` FOREIGN KEY (`id_match`) REFERENCES `match_usuario` (`id_match`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mensaje`
--

LOCK TABLES `mensaje` WRITE;
/*!40000 ALTER TABLE `mensaje` DISABLE KEYS */;
INSERT INTO `mensaje` VALUES (1,1,1,'texto1','2026-08-24 00:00:00','2026-08-24 00:00:00'),(2,2,2,'texto2','2026-01-03 00:00:00','2026-01-03 00:00:00'),(3,3,3,'texto3','2015-12-25 00:00:00','2015-12-27 00:00:00'),(4,4,7,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-21 16:00:00','2026-11-21 18:00:00'),(5,4,8,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-21 18:05:00',NULL),(6,5,9,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-21 16:00:00','2026-11-21 18:00:00'),(7,5,10,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-21 18:05:00',NULL),(8,6,11,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-22 16:00:00','2026-11-22 18:00:00'),(9,6,12,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-22 18:05:00',NULL),(10,7,7,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-22 16:00:00','2026-11-22 18:00:00'),(11,7,11,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-22 18:05:00',NULL),(12,8,8,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-23 16:00:00','2026-11-23 18:00:00'),(13,8,12,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-23 18:05:00',NULL),(14,9,9,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-23 16:00:00','2026-11-23 18:00:00'),(15,9,14,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-23 18:05:00',NULL),(16,10,10,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-24 16:00:00','2026-11-24 18:00:00'),(17,10,13,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-24 18:05:00',NULL),(18,11,13,'Hola, ¿qué tal? He visto que tenemos cosas en común.','2026-11-24 16:00:00','2026-11-24 18:00:00'),(19,11,14,'¡Hola! ¿Te apetece que charlemos un rato?','2026-11-24 18:05:00',NULL);
/*!40000 ALTER TABLE `mensaje` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notificacion`
--

DROP TABLE IF EXISTS `notificacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificacion` (
  `id_notificacion` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `tipo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contenido` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_creacion` datetime NOT NULL,
  `leida` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_notificacion`),
  KEY `fk_notificacion_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_notificacion_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificacion`
--

LOCK TABLES `notificacion` WRITE;
/*!40000 ALTER TABLE `notificacion` DISABLE KEYS */;
INSERT INTO `notificacion` VALUES (1,1,'Nuevo match','texto1','2026-09-25 00:00:00',1),(2,2,'likes','texto2','2026-09-25 00:00:00',1),(3,3,'bloqueos','texto3','2020-02-10 00:00:00',1),(4,7,'Nuevo match','Tienes una nueva conexión','2026-11-28 11:00:00',0),(5,8,'Mensaje','Has recibido un mensaje','2026-11-24 11:00:00',0),(6,9,'Nuevo match','Tienes una nueva conexión','2026-11-25 11:00:00',1),(7,10,'Evento','Se acerca un evento que te interesa','2026-11-26 11:00:00',0),(8,11,'Nuevo match','Tienes una nueva conexión','2026-11-27 11:00:00',1),(9,12,'Mensaje','Has recibido un mensaje','2026-11-28 11:00:00',0),(10,13,'Promoción','Hay un nuevo código promocional','2026-11-24 11:00:00',0),(11,14,'Nuevo match','Tienes una nueva conexión','2026-11-25 11:00:00',1),(12,4,'Evento','Hay un evento disponible en tu zona','2026-11-26 11:00:00',0),(13,5,'Seguridad','Revisa las opciones de privacidad','2026-11-27 11:00:00',1),(14,6,'Promoción','Descubre los próximos eventos','2026-11-28 11:00:00',0);
/*!40000 ALTER TABLE `notificacion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `participacion_evento`
--

DROP TABLE IF EXISTS `participacion_evento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `participacion_evento` (
  `id_participacion` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_evento` int unsigned NOT NULL,
  `fecha_checkin` datetime DEFAULT NULL,
  `fecha_checkout` datetime DEFAULT NULL,
  `visible_en_evento` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_participacion`),
  KEY `fk_participacion_evento_id_usuario` (`id_usuario`),
  KEY `fk_participacion_evento_id_evento` (`id_evento`),
  CONSTRAINT `fk_participacion_evento_id_evento` FOREIGN KEY (`id_evento`) REFERENCES `evento` (`id_evento`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_participacion_evento_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `participacion_evento`
--

LOCK TABLES `participacion_evento` WRITE;
/*!40000 ALTER TABLE `participacion_evento` DISABLE KEYS */;
INSERT INTO `participacion_evento` VALUES (1,1,1,'2026-11-20 18:05:00','2026-11-20 19:30:00',1),(2,4,1,'2026-11-20 18:10:00','2026-11-20 19:45:00',0),(3,2,2,'2026-11-22 17:05:00','2026-11-22 20:00:00',1),(4,7,4,NULL,NULL,1),(5,8,4,NULL,NULL,0),(6,11,5,NULL,NULL,1),(7,4,5,NULL,NULL,0),(8,9,6,NULL,NULL,1),(9,10,6,NULL,NULL,0),(10,8,7,NULL,NULL,1),(11,12,8,NULL,NULL,1),(12,14,9,NULL,NULL,1),(13,13,10,NULL,NULL,0),(14,5,10,NULL,NULL,1),(15,6,3,NULL,NULL,1),(16,3,2,NULL,NULL,0),(17,1,5,NULL,NULL,1);
/*!40000 ALTER TABLE `participacion_evento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfil`
--

DROP TABLE IF EXISTS `perfil`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `perfil` (
  `id_perfil` int unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_nacimiento` date NOT NULL,
  `genero` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `ciudad` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_relacion` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_perfil`),
  UNIQUE KEY `uq_perfil_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_perfil_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfil`
--

LOCK TABLES `perfil` WRITE;
/*!40000 ALTER TABLE `perfil` DISABLE KEYS */;
INSERT INTO `perfil` VALUES (1,1,'Daniel','2007-02-20','masculino','descripcion1','Madrid','Soltero'),(2,2,'Pedro','2003-03-07','masculino','descripcion2','Barcelona','Soltero'),(3,3,'Gonzalo','1997-05-14','masculino','descripcion3','Valencia','Relacion abierta'),(4,4,'Lucia','2006-10-12','femenino','descripcion4','Castellon','Soltera'),(5,5,'Lorena','2002-07-01','femenino','descripcion5','Zaragoza','Soltera'),(6,6,'Anastasia','2000-01-31','femenino','descripcion6','Bilbao','Soltera'),(7,7,'Marina','1998-04-09','femenino','Me encantan los conciertos y las escapadas improvisadas.','Sevilla','Soltera'),(8,8,'Hugo','1992-07-18','masculino','Cocino bien y siempre digo sí a una ruta.','Bilbao','Soltero'),(9,9,'Carla','1985-03-03','femenino','Cine, libros y planes tranquilos.','Málaga','Soltera'),(10,10,'Álvaro','1980-09-21','masculino','Viajes, fotografía y buena conversación.','Valladolid','Soltero'),(11,11,'Irene','2001-12-11','femenino','Me gusta descubrir restaurantes y hacer deporte.','Madrid','Soltera'),(12,12,'Sergio','1989-01-29','masculino','Entre el mar, la música y los amigos.','Valencia','Soltero'),(13,13,'Ana','1977-05-14','femenino','Senderismo, arte y tardes de lectura.','Alicante','Soltera'),(14,14,'Raúl','1995-10-05','masculino','Busco alguien con quien descubrir lugares nuevos.','Barcelona','Soltero');
/*!40000 ALTER TABLE `perfil` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfil_interes`
--

DROP TABLE IF EXISTS `perfil_interes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `perfil_interes` (
  `id_perfil` int unsigned NOT NULL,
  `id_interes` int unsigned NOT NULL,
  PRIMARY KEY (`id_perfil`,`id_interes`),
  KEY `fk_perfil_interes_id_interes` (`id_interes`),
  CONSTRAINT `fk_perfil_interes_id_interes` FOREIGN KEY (`id_interes`) REFERENCES `interes` (`id_interes`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_perfil_interes_id_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfil` (`id_perfil`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfil_interes`
--

LOCK TABLES `perfil_interes` WRITE;
/*!40000 ALTER TABLE `perfil_interes` DISABLE KEYS */;
INSERT INTO `perfil_interes` VALUES (1,1),(2,2),(3,3),(1,4),(4,4),(9,4),(1,5),(5,5),(7,5),(12,5),(1,6),(6,6),(7,6),(8,6),(3,7),(9,7),(13,7),(2,8),(8,8),(14,8),(4,9),(10,9),(14,9),(11,10),(6,11),(5,12),(2,14),(11,14),(12,15),(13,15),(10,16),(12,16),(8,17),(9,18),(7,19),(10,19),(3,20),(13,20),(11,22),(14,23);
/*!40000 ALTER TABLE `perfil_interes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan`
--

DROP TABLE IF EXISTS `plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan` (
  `id_plan` int unsigned NOT NULL,
  `nombre` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `precio_mensual` decimal(8,2) NOT NULL,
  `likes_diarios` int unsigned NOT NULL,
  `sesiones_ciegas_mes` int unsigned NOT NULL,
  `minimapa_incluido` tinyint(1) NOT NULL,
  `modo_discreto_incluido` tinyint(1) NOT NULL,
  `filtros_avanzados` tinyint(1) NOT NULL,
  `prioridad_descubrimiento` tinyint(1) NOT NULL,
  `activo` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_plan`),
  UNIQUE KEY `uq_plan_nombre` (`nombre`),
  CONSTRAINT `ck_plan_precio` CHECK ((`precio_mensual` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan`
--

LOCK TABLES `plan` WRITE;
/*!40000 ALTER TABLE `plan` DISABLE KEYS */;
INSERT INTO `plan` VALUES (1,'Gratis',0.00,20,1,0,0,0,0,1),(2,'Plus',12.99,80,3,1,1,1,0,1),(3,'Premium',23.99,200,8,1,1,1,1,1);
/*!40000 ALTER TABLE `plan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `preferencia`
--

DROP TABLE IF EXISTS `preferencia`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `preferencia` (
  `id_preferencia` int unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `edad_minima` tinyint unsigned NOT NULL,
  `edad_maxima` tinyint unsigned NOT NULL,
  `distancia_maxima_km` smallint unsigned DEFAULT NULL,
  `genero_buscado` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_preferencia`),
  UNIQUE KEY `uq_preferencia_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_preferencia_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_preferencia_edades` CHECK ((`edad_minima` <= `edad_maxima`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `preferencia`
--

LOCK TABLES `preferencia` WRITE;
/*!40000 ALTER TABLE `preferencia` DISABLE KEYS */;
INSERT INTO `preferencia` VALUES (1,1,20,35,NULL,'Femenino'),(2,2,18,50,100,'Femenino'),(3,3,30,60,5000,'Femenino'),(4,4,22,42,150,'Masculino'),(5,5,25,50,80,'Masculino'),(6,6,25,50,200,'Masculino'),(7,7,25,43,120,'Todos'),(8,8,25,42,90,'Femenino'),(9,9,33,50,70,'Masculino'),(10,10,35,50,150,'Femenino'),(11,11,23,35,60,'Todos'),(12,12,27,44,100,'Femenino'),(13,13,38,50,80,'Masculino'),(14,14,24,45,200,'Femenino');
/*!40000 ALTER TABLE `preferencia` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pregunta_a_ciegas`
--

DROP TABLE IF EXISTS `pregunta_a_ciegas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pregunta_a_ciegas` (
  `id_pregunta` int unsigned NOT NULL,
  `enunciado` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoria` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activa` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_pregunta`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pregunta_a_ciegas`
--

LOCK TABLES `pregunta_a_ciegas` WRITE;
/*!40000 ALTER TABLE `pregunta_a_ciegas` DISABLE KEYS */;
INSERT INTO `pregunta_a_ciegas` VALUES (1,'pregunta1','deporte',1),(2,'pregunta2','comida',1),(3,'pregunta3','salud',1),(4,'¿Qué plan disfrutas más un domingo?','planes',1),(5,'¿Qué canción no te cansas de escuchar?','musica',1),(6,'¿Prefieres playa o montaña?','viajes',1),(7,'¿Cuál es tu comida favorita?','gastronomia',1),(8,'¿Qué película volverías a ver?','cine',1),(9,'¿Cuál ha sido tu viaje más especial?','viajes',1),(10,'¿Qué te hace reír?','personalidad',1),(11,'¿Cómo sería una tarde ideal?','planes',1),(12,'¿Qué afición quieres aprender?','aficiones',1),(13,'¿Qué valoras en una amistad?','relaciones',1),(14,'¿Qué libro recomendarías?','lectura',1),(15,'¿Qué ciudad te gustaría visitar?','viajes',1);
/*!40000 ALTER TABLE `pregunta_a_ciegas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `presencia_mapa`
--

DROP TABLE IF EXISTS `presencia_mapa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `presencia_mapa` (
  `id_presencia` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_zona` int unsigned NOT NULL,
  `ultima_actualizacion` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  PRIMARY KEY (`id_presencia`),
  UNIQUE KEY `uq_presencia_mapa_id_usuario` (`id_usuario`),
  KEY `fk_presencia_mapa_id_zona` (`id_zona`),
  CONSTRAINT `fk_presencia_mapa_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_presencia_mapa_id_zona` FOREIGN KEY (`id_zona`) REFERENCES `zona_mapa` (`id_zona`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `presencia_mapa`
--

LOCK TABLES `presencia_mapa` WRITE;
/*!40000 ALTER TABLE `presencia_mapa` DISABLE KEYS */;
INSERT INTO `presencia_mapa` VALUES (1,1,1,'2026-11-20 00:00:00','2026-12-01 00:00:00'),(2,2,2,'2026-11-20 00:00:00','2026-12-02 00:00:00'),(3,3,3,'2026-11-20 00:00:00','2026-12-03 00:00:00'),(4,4,10,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(5,5,11,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(6,6,6,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(7,7,4,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(8,8,6,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(9,9,5,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(10,10,9,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(11,11,1,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(12,12,7,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(13,13,2,'2026-11-30 10:00:00','2026-12-01 10:00:00'),(14,14,8,'2026-11-30 10:00:00','2026-12-01 10:00:00');
/*!40000 ALTER TABLE `presencia_mapa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `respuesta_ciegas`
--

DROP TABLE IF EXISTS `respuesta_ciegas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `respuesta_ciegas` (
  `id_respuesta` bigint unsigned NOT NULL,
  `id_sesion` bigint unsigned NOT NULL,
  `id_pregunta` int unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `respuesta` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_respuesta` datetime NOT NULL,
  PRIMARY KEY (`id_respuesta`),
  KEY `fk_respuesta_ciegas_id_usuario` (`id_usuario`),
  KEY `fk_respuesta_ciegas_id_sesion` (`id_sesion`),
  KEY `fk_respuesta_ciegas_id_pregunta` (`id_pregunta`),
  CONSTRAINT `fk_respuesta_ciegas_id_pregunta` FOREIGN KEY (`id_pregunta`) REFERENCES `pregunta_a_ciegas` (`id_pregunta`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_respuesta_ciegas_id_sesion` FOREIGN KEY (`id_sesion`) REFERENCES `sesion_a_ciegas` (`id_sesion`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_respuesta_ciegas_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `respuesta_ciegas`
--

LOCK TABLES `respuesta_ciegas` WRITE;
/*!40000 ALTER TABLE `respuesta_ciegas` DISABLE KEYS */;
INSERT INTO `respuesta_ciegas` VALUES (1,1,1,1,'respuesta1','2026-10-23 00:00:00'),(2,2,2,2,'respuesta2','2026-09-25 00:00:00'),(3,3,3,3,'respuesta3','2024-11-16 00:00:00'),(4,1,1,4,'Me gusta salir a correr','2026-11-20 18:00:00'),(5,2,2,5,'Mi plato favorito es la pasta','2026-11-21 19:00:00'),(6,3,3,6,'Caminar y estar al aire libre','2026-11-22 18:00:00'),(7,4,4,7,'Salir a caminar y después tomar un café','2026-11-27 17:10:00'),(8,4,4,8,'Una ruta en bicicleta','2026-11-27 17:12:00'),(9,4,5,7,'La música que escuchaba de adolescente','2026-11-27 17:20:00'),(10,5,6,9,'Montaña, sobre todo en otoño','2026-11-28 18:10:00'),(11,5,6,10,'Playa, sin duda','2026-11-28 18:12:00'),(12,6,7,11,'La comida casera','2026-11-29 19:10:00'),(13,6,7,12,'La paella','2026-11-29 19:11:00'),(14,7,8,13,'Una comedia clásica','2026-11-30 17:10:00'),(15,7,8,14,'Una película de aventuras','2026-11-30 17:12:00');
/*!40000 ALTER TABLE `respuesta_ciegas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `servicio`
--

DROP TABLE IF EXISTS `servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `servicio` (
  `id_servicio` int unsigned NOT NULL,
  `codigo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `precio` decimal(8,2) NOT NULL,
  `duracion_horas` int unsigned NOT NULL,
  `creditos` int unsigned NOT NULL,
  `activo` tinyint(1) NOT NULL,
  PRIMARY KEY (`id_servicio`),
  UNIQUE KEY `uq_servicio_codigo` (`codigo`),
  CONSTRAINT `ck_servicio_precio` CHECK ((`precio` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `servicio`
--

LOCK TABLES `servicio` WRITE;
/*!40000 ALTER TABLE `servicio` DISABLE KEYS */;
INSERT INTO `servicio` VALUES (1,'HOT_BOOST','Impulso HOT HOUR',4.99,1,0,1),(2,'CIEGAS_EXTRA','Sesión a ciegas extra',2.99,0,1,1),(3,'MAPA_24H','Minimapa 24 horas',3.99,24,0,1);
/*!40000 ALTER TABLE `servicio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesion_a_ciegas`
--

DROP TABLE IF EXISTS `sesion_a_ciegas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sesion_a_ciegas` (
  `id_sesion` bigint unsigned NOT NULL,
  `id_usuario1` int unsigned NOT NULL,
  `id_usuario2` int unsigned NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `estado` enum('En proceso','Terminado','Cancelado') COLLATE utf8mb4_unicode_ci NOT NULL,
  `aceptar_revelar1` tinyint(1) NOT NULL,
  `aceptar_revelar2` tinyint(1) NOT NULL,
  `id_activacion_consumida` bigint unsigned NOT NULL,
  PRIMARY KEY (`id_sesion`),
  KEY `fk_sesion_a_ciegas_id_usuario1` (`id_usuario1`),
  KEY `fk_sesion_a_ciegas_id_usuario2` (`id_usuario2`),
  KEY `fk_sesion_a_ciegas_id_activacion_consumida` (`id_activacion_consumida`),
  CONSTRAINT `fk_sesion_a_ciegas_id_activacion_consumida` FOREIGN KEY (`id_activacion_consumida`) REFERENCES `activacion_servicio` (`id_activacion`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_sesion_a_ciegas_id_usuario1` FOREIGN KEY (`id_usuario1`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_sesion_a_ciegas_id_usuario2` FOREIGN KEY (`id_usuario2`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `ck_sesion_diferentes` CHECK ((`id_usuario1` <> `id_usuario2`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesion_a_ciegas`
--

LOCK TABLES `sesion_a_ciegas` WRITE;
/*!40000 ALTER TABLE `sesion_a_ciegas` DISABLE KEYS */;
INSERT INTO `sesion_a_ciegas` VALUES (1,1,4,'2026-10-23 00:00:00','2026-10-31 00:00:00','Terminado',0,1,1),(2,2,5,'2026-09-25 00:00:00',NULL,'En proceso',1,1,2),(3,3,6,'2024-11-16 00:00:00',NULL,'En proceso',1,1,3),(4,7,8,'2026-11-27 17:00:00','2026-11-27 17:45:00','Terminado',1,1,4),(5,9,10,'2026-11-28 18:00:00','2026-11-28 18:30:00','Terminado',0,1,6),(6,11,12,'2026-11-29 19:00:00',NULL,'En proceso',0,0,8),(7,13,14,'2026-11-30 17:00:00',NULL,'En proceso',1,0,10);
/*!40000 ALTER TABLE `sesion_a_ciegas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suscripcion`
--

DROP TABLE IF EXISTS `suscripcion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suscripcion` (
  `id_suscripcion` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_plan` int unsigned NOT NULL,
  `inicio` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `estado` enum('activa','cancelada','caducada','pendiente') COLLATE utf8mb4_unicode_ci NOT NULL,
  `renovacion_automatica` tinyint(1) NOT NULL,
  `precio_contratado` decimal(8,2) NOT NULL,
  `referencia_proveedor` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_suscripcion`),
  UNIQUE KEY `uq_suscripcion_referencia_proveedor` (`referencia_proveedor`),
  KEY `fk_suscripcion_id_plan` (`id_plan`),
  KEY `fk_suscripcion_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_suscripcion_id_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id_plan`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_suscripcion_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suscripcion`
--

LOCK TABLES `suscripcion` WRITE;
/*!40000 ALTER TABLE `suscripcion` DISABLE KEYS */;
INSERT INTO `suscripcion` VALUES (1,1,1,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',0,0.00,NULL),(2,2,2,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',1,12.99,'SUB-DEMO-002'),(3,3,3,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',1,23.99,'SUB-DEMO-003'),(4,4,1,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',0,0.00,NULL),(5,5,2,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',1,12.99,'SUB-DEMO-005'),(6,6,3,'2026-06-01 00:00:00','2027-06-01 00:00:00','activa',1,23.99,'SUB-DEMO-006'),(7,7,1,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',0,0.00,NULL),(8,8,2,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',1,12.99,'SUB-DEMO-008'),(9,9,3,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',1,23.99,'SUB-DEMO-009'),(10,10,1,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',0,0.00,NULL),(11,11,2,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',1,12.99,'SUB-DEMO-011'),(12,12,3,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',1,23.99,'SUB-DEMO-012'),(13,13,1,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',0,0.00,NULL),(14,14,2,'2026-11-10 00:00:00','2027-11-10 00:00:00','activa',1,12.99,'SUB-DEMO-014');
/*!40000 ALTER TABLE `suscripcion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `token_promocional`
--

DROP TABLE IF EXISTS `token_promocional`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `token_promocional` (
  `id_token` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `id_evento` int unsigned NOT NULL,
  `codigo_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_emision` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `estado` enum('emitido','canjeado','caducado','anulado') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_token`),
  UNIQUE KEY `uq_token_promocional_codigo_hash` (`codigo_hash`),
  KEY `fk_token_promocional_id_usuario` (`id_usuario`),
  KEY `fk_token_promocional_id_evento` (`id_evento`),
  CONSTRAINT `fk_token_promocional_id_evento` FOREIGN KEY (`id_evento`) REFERENCES `evento` (`id_evento`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_token_promocional_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `token_promocional`
--

LOCK TABLES `token_promocional` WRITE;
/*!40000 ALTER TABLE `token_promocional` DISABLE KEYS */;
INSERT INTO `token_promocional` VALUES (1,1,1,'hash_demo_token_001','2026-11-18 00:00:00','2026-11-30 00:00:00','canjeado'),(2,4,1,'hash_demo_token_002','2026-11-18 00:00:00','2026-11-30 00:00:00','emitido'),(3,2,2,'hash_demo_token_003','2026-11-19 00:00:00','2026-11-30 00:00:00','canjeado'),(4,7,4,'hash_demo_token_004','2026-11-24 00:00:00','2026-12-20 00:00:00','canjeado'),(5,8,4,'hash_demo_token_005','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido'),(6,11,5,'hash_demo_token_006','2026-11-24 00:00:00','2026-12-20 00:00:00','canjeado'),(7,4,5,'hash_demo_token_007','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido'),(8,9,6,'hash_demo_token_008','2026-11-24 00:00:00','2026-12-20 00:00:00','canjeado'),(9,10,6,'hash_demo_token_009','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido'),(10,8,7,'hash_demo_token_010','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido'),(11,12,8,'hash_demo_token_011','2026-11-24 00:00:00','2026-12-20 00:00:00','canjeado'),(12,14,9,'hash_demo_token_012','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido'),(13,13,10,'hash_demo_token_013','2026-11-24 00:00:00','2026-12-20 00:00:00','canjeado'),(14,5,10,'hash_demo_token_014','2026-11-24 00:00:00','2026-12-20 00:00:00','emitido');
/*!40000 ALTER TABLE `token_promocional` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id_usuario` int unsigned NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_registro` datetime NOT NULL,
  `email_verificado` tinyint(1) NOT NULL,
  `estado_cuenta` enum('pendiente','activo','inactivo','suspendido','eliminado') COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` enum('usuario','administrador') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_eliminacion` datetime DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `uq_usuario_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario`
--

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES (1,'dani@gmail.com','hash_demo_no_real_1','2026-03-12 00:00:00',1,'activo','usuario',NULL),(2,'pedro@gmail.com','hash_demo_no_real_2','2023-08-19 00:00:00',1,'activo','usuario',NULL),(3,'gonza@gmail.com','hash_demo_no_real_3','2011-12-20 00:00:00',1,'activo','usuario',NULL),(4,'lucia@gmail.com','hash_demo_no_real_4','2025-06-18 00:00:00',1,'activo','usuario',NULL),(5,'lorena@gmail.com','hash_demo_no_real_5','2023-09-22 00:00:00',1,'activo','usuario',NULL),(6,'anasta@gmail.com','hash_demo_no_real_6','2001-11-11 00:00:00',1,'activo','usuario',NULL),(7,'marina7@example.com','hash_demo_no_real_7','2026-11-08 00:00:00',1,'activo','usuario',NULL),(8,'hugo8@example.com','hash_demo_no_real_8','2026-11-10 00:00:00',1,'activo','usuario',NULL),(9,'carla9@example.com','hash_demo_no_real_9','2026-11-12 00:00:00',1,'activo','usuario',NULL),(10,'alvaro10@example.com','hash_demo_no_real_10','2026-11-14 00:00:00',1,'activo','usuario',NULL),(11,'irene11@example.com','hash_demo_no_real_11','2026-11-16 00:00:00',1,'activo','usuario',NULL),(12,'sergio12@example.com','hash_demo_no_real_12','2026-11-18 00:00:00',1,'activo','usuario',NULL),(13,'ana13@example.com','hash_demo_no_real_13','2026-11-20 00:00:00',1,'activo','usuario',NULL),(14,'raul14@example.com','hash_demo_no_real_14','2026-11-22 00:00:00',1,'activo','usuario',NULL);
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `verificacion_cuenta`
--

DROP TABLE IF EXISTS `verificacion_cuenta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `verificacion_cuenta` (
  `id_verificacion` bigint unsigned NOT NULL,
  `id_usuario` int unsigned NOT NULL,
  `tipo` enum('email','telefono') COLLATE utf8mb4_unicode_ci NOT NULL,
  `codigo_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_emision` datetime NOT NULL,
  `fecha_expiracion` datetime NOT NULL,
  `fecha_validacion` datetime NOT NULL,
  PRIMARY KEY (`id_verificacion`),
  KEY `fk_verificacion_cuenta_id_usuario` (`id_usuario`),
  CONSTRAINT `fk_verificacion_cuenta_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `verificacion_cuenta`
--

LOCK TABLES `verificacion_cuenta` WRITE;
/*!40000 ALTER TABLE `verificacion_cuenta` DISABLE KEYS */;
INSERT INTO `verificacion_cuenta` VALUES (1,1,'email','hash_demo_verif_001','2026-03-12 00:00:00','2026-03-13 00:00:00','2026-03-12 11:00:00'),(2,2,'email','hash_demo_verif_002','2026-03-12 00:00:00','2026-03-13 00:00:00','2026-03-12 12:00:00'),(3,3,'email','hash_demo_verif_003','2026-03-12 00:00:00','2026-03-13 00:00:00','2026-03-12 13:00:00'),(7,7,'email','hash_demo_verif_007','2026-11-08 00:00:00','2026-11-09 00:00:00','2026-11-08 12:00:00'),(8,8,'email','hash_demo_verif_008','2026-11-10 00:00:00','2026-11-11 00:00:00','2026-11-10 12:00:00'),(9,9,'email','hash_demo_verif_009','2026-11-12 00:00:00','2026-11-13 00:00:00','2026-11-12 12:00:00'),(10,10,'email','hash_demo_verif_010','2026-11-14 00:00:00','2026-11-15 00:00:00','2026-11-14 12:00:00'),(11,11,'email','hash_demo_verif_011','2026-11-16 00:00:00','2026-11-17 00:00:00','2026-11-16 12:00:00'),(12,12,'email','hash_demo_verif_012','2026-11-18 00:00:00','2026-11-19 00:00:00','2026-11-18 12:00:00'),(13,13,'email','hash_demo_verif_013','2026-11-20 00:00:00','2026-11-21 00:00:00','2026-11-20 12:00:00'),(14,14,'email','hash_demo_verif_014','2026-11-22 00:00:00','2026-11-23 00:00:00','2026-11-22 12:00:00');
/*!40000 ALTER TABLE `verificacion_cuenta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zona_mapa`
--

DROP TABLE IF EXISTS `zona_mapa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zona_mapa` (
  `id_zona` int unsigned NOT NULL,
  `codigo_zona` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_zona` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `area_aprox` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_zona` enum('ciudad','region') COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_zona`),
  UNIQUE KEY `uq_zona_mapa_codigo_zona` (`codigo_zona`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zona_mapa`
--

LOCK TABLES `zona_mapa` WRITE;
/*!40000 ALTER TABLE `zona_mapa` DISABLE KEYS */;
INSERT INTO `zona_mapa` VALUES (1,'MAD','Madrid','Madrid capital','ciudad'),(2,'ALI','Alicante','Alicante capital','ciudad'),(3,'CAN','Canarias','Archipiélago canario','region'),(4,'SEV','Sevilla','Sevilla y su entorno','ciudad'),(5,'MAL','Málaga','Málaga capital','ciudad'),(6,'BIL','Bilbao','Bilbao y alrededores','ciudad'),(7,'VAL','Valencia','Valencia capital','ciudad'),(8,'BAR','Barcelona','Barcelona capital','ciudad'),(9,'VLL','Valladolid','Valladolid capital','ciudad'),(10,'CAS','Castellón','Castellón y su entorno','ciudad'),(11,'ZAR','Zaragoza','Zaragoza capital','ciudad');
/*!40000 ALTER TABLE `zona_mapa` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-30 21:23:53
