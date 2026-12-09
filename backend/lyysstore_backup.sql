-- MySQL dump 10.13  Distrib 26.10.0, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: lyys_store
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'b0d9d87e-e343-11f1-b211-d493901e054b:1-196';

--
-- Current Database: `lyys_store`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `lyys_store` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `lyys_store`;

--
-- Table structure for table `addresses`
--

DROP TABLE IF EXISTS `addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addresses` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiver_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ward` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `street` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address_line` varchar(512) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addresses`
--

LOCK TABLES `addresses` WRITE;
/*!40000 ALTER TABLE `addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `items` text COLLATE utf8mb4_unicode_ci,
  `total_price` double NOT NULL DEFAULT '0',
  `total_quantity` double NOT NULL DEFAULT '0',
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_carts_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES ('4f0158b3d74ccee498596e64','2026-12-01 23:34:35.559361','2026-12-05 03:09:25.000000',NULL,'b1761d41a8f84784668dfc80','[{\"product_id\":\"6a3795b17a1dd8a1b0f7d89d\",\"quantity\":1,\"price\":250000},{\"product_id\":\"6a2bc1d0ca52af403b9df8bd\",\"quantity\":2,\"price\":120000}]',490000,3,'ACTIVE');
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `parent_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  `sort_order` double NOT NULL DEFAULT '0',
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES ('6a2bbf2aca52af403b9df8a3','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT001','Gọng kính','gong-kinh',NULL,1,1,'6a25188fdad83f0e837d8465'),('6a2bbf2aca52af403b9df8a4','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT002','Hình dáng','hinh-dang',NULL,1,2,'6a25188fdad83f0e837d8465'),('6a2bbf2aca52af403b9df8a5','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT003','Bộ sưu tập','bo-suu-tap',NULL,1,3,'6a25188fdad83f0e837d8465'),('6a2bbf2aca52af403b9df8a6','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT004','Tròng kính','trong-kinh',NULL,1,4,'6a25188fdad83f0e837d8465'),('6a2bbf9bca52af403b9df8a7','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT005','Titanium','titanium','6a2bbf2aca52af403b9df8a3',1,1,'6a25188fdad83f0e837d8465'),('6a2bbf9bca52af403b9df8a8','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT006','Acetate','acetate','6a2bbf2aca52af403b9df8a3',1,2,'6a25188fdad83f0e837d8465'),('6a2bbf9bca52af403b9df8a9','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT007','TR90','tr90','6a2bbf2aca52af403b9df8a3',1,3,'6a25188fdad83f0e837d8465'),('6a2bbf9bca52af403b9df8aa','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT008','Kim loại','kim-loai','6a2bbf2aca52af403b9df8a3',1,4,'6a25188fdad83f0e837d8465'),('6a2bbfbeca52af403b9df8ab','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT009','Tròn','tron','6a2bbf2aca52af403b9df8a4',1,1,'6a25188fdad83f0e837d8465'),('6a2bbfbeca52af403b9df8ac','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT010','Vuông','vuong','6a2bbf2aca52af403b9df8a4',1,2,'6a25188fdad83f0e837d8465'),('6a2bbfbeca52af403b9df8ad','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT011','Chữ nhật','chu-nhat','6a2bbf2aca52af403b9df8a4',1,3,'6a25188fdad83f0e837d8465'),('6a2bbfbeca52af403b9df8ae','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT012','Oval','oval','6a2bbf2aca52af403b9df8a4',1,4,'6a25188fdad83f0e837d8465'),('6a2bbfbeca52af403b9df8af','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT013','Mắt mèo','mat-meo','6a2bbf2aca52af403b9df8a4',1,5,'6a25188fdad83f0e837d8465'),('6a2bbfc3ca52af403b9df8b0','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT014','Minimalist','minimalist','6a2bbf2aca52af403b9df8a5',1,1,'6a25188fdad83f0e837d8465'),('6a2bbfc3ca52af403b9df8b1','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT015','Street Style','street-style','6a2bbf2aca52af403b9df8a5',1,2,'6a25188fdad83f0e837d8465'),('6a2bbfc3ca52af403b9df8b2','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT016','Smart Casual','smart-casual','6a2bbf2aca52af403b9df8a5',1,3,'6a25188fdad83f0e837d8465'),('6a2bbfc3ca52af403b9df8b3','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT017','Office Chic','office-chic','6a2bbf2aca52af403b9df8a5',1,4,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b4','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT018','Kính cận, viễn, loạn','prescription','6a2bbf2aca52af403b9df8a6',1,1,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b5','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT019','Kính đa tròng','progressive','6a2bbf2aca52af403b9df8a6',1,2,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b6','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT020','Tròng siêu mỏng','thin','6a2bbf2aca52af403b9df8a6',1,3,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b7','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT021','Kính mát','sunglasses','6a2bbf2aca52af403b9df8a6',1,4,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b8','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT022','Kính đổi màu','photochromic','6a2bbf2aca52af403b9df8a6',1,5,'6a25188fdad83f0e837d8465'),('6a2bbfe0ca52af403b9df8b9','2026-12-01 22:03:03.893165','2026-12-01 22:03:03.893165','CAT023','Kính chống ánh sáng xanh','blue-light','6a2bbf2aca52af403b9df8a6',1,6,'6a25188fdad83f0e837d8465');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` double NOT NULL,
  `min_order_value` double NOT NULL DEFAULT '0',
  `max_discount` double NOT NULL DEFAULT '0',
  `usage_limit` double NOT NULL DEFAULT '0',
  `used_count` double NOT NULL DEFAULT '0',
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  `per_user_limit` double NOT NULL DEFAULT '0',
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_coupons_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES ('477d607ddace0a9f611dd856','2026-12-01 23:57:35.045530','2026-12-01 23:59:21.000000',NULL,'LYYSSTORE','PERCENTAGE',20,100000,50000,1,1,'2026-12-01 23:56:00','2026-12-02 01:00:00',1,0);
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory`
--

DROP TABLE IF EXISTS `inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity_on_hand` double NOT NULL DEFAULT '0',
  `quantity_reserved` double NOT NULL DEFAULT '0',
  `updated_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_inventory_variant_id` (`variant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory`
--

LOCK TABLES `inventory` WRITE;
/*!40000 ALTER TABLE `inventory` DISABLE KEYS */;
INSERT INTO `inventory` VALUES ('712000000000000000000001','2026-12-10 01:56:07.988795','2026-12-10 02:00:53.000000','711000000000000000000001',25,0,'713000000000000000000001'),('712000000000000000000002','2026-12-10 01:56:08.003678','2026-12-10 02:00:53.000000','711000000000000000000002',23,0,'713000000000000000000001'),('712000000000000000000003','2026-12-10 01:56:08.004484','2026-12-10 02:00:53.000000','711000000000000000000003',27,0,'713000000000000000000001'),('712000000000000000000004','2026-12-10 01:56:08.005284','2026-12-10 02:00:53.000000','711000000000000000000004',21,0,'713000000000000000000001'),('712000000000000000000005','2026-12-10 01:56:08.006167','2026-12-10 02:00:53.000000','711000000000000000000005',22,0,'713000000000000000000001'),('712000000000000000000006','2026-12-10 01:56:08.007283','2026-12-10 02:00:53.000000','711000000000000000000006',24,0,'713000000000000000000001');
/*!40000 ALTER TABLE `inventory` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_inventory_minimum_stock_update` BEFORE UPDATE ON `inventory` FOR EACH ROW BEGIN
  DECLARE v_item_name VARCHAR(255);
  DECLARE v_error VARCHAR(128);
  IF NEW.quantity_on_hand < OLD.quantity_on_hand
     AND NEW.quantity_on_hand < 5 THEN
    SET v_item_name = (
      SELECT COALESCE(p.name, CONCAT('SKU ', pv.sku))
        FROM product_variants pv
        LEFT JOIN products p ON p._id = pv.product_id
       WHERE pv._id = OLD.variant_id
       LIMIT 1
    );
    SET v_item_name = COALESCE(v_item_name, OLD.variant_id);
    SET v_error = CONCAT('Stock below 5 for ', LEFT(v_item_name, 60), '.');
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error;
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `invoice_number` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tax` double NOT NULL DEFAULT '0',
  `subtotal` double NOT NULL,
  `total` double NOT NULL,
  `issued_at` datetime NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_invoices_order_id` (`order_id`),
  UNIQUE KEY `UQ_invoices_invoice_number` (`invoice_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES ('34423520df52265737742803','2026-12-02 02:55:53.889746','2026-12-02 02:55:53.889746',NULL,'INV-B517D16CE9AE4C6A9A07','5da7bb2497091f3ca587cfbc',0,180000,210000,'2026-12-02 02:55:54'),('5bbb49add82a1dfc7862b5ed','2026-12-02 02:31:59.547137','2026-12-02 02:31:59.547137',NULL,'INV-480C5B57064B46769520','63d0f373464a916e4978d17d',0,180000,210000,'2026-12-02 02:32:00'),('625011a2d5d8009da4ea7e0a','2026-12-02 02:06:32.533870','2026-12-02 02:06:32.533870',NULL,'INV-1858FBFDA56748E29412','8f0efbbf1c0ce7d1c5e9efb4',0,170000,200000,'2026-12-02 02:06:33'),('6fa16a5c93154e33c48c2e37','2026-12-02 02:05:04.089210','2026-12-02 02:05:04.089210',NULL,'INV-B9D2F5BB932E4CDD981D','dbf8bfa92f16dc0ca426df07',0,340000,370000,'2026-12-02 02:05:04'),('c116def686d369e6bd6a1270','2026-12-02 02:02:28.762718','2026-12-02 02:02:28.762718',NULL,'INV-BB659997CE9849509BAB','874d4af13b4c0c25d6f82219',0,120000,150000,'2026-12-02 02:02:29');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `order_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `coupon_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `coupon_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `items` text COLLATE utf8mb4_unicode_ci,
  `subtotal` double NOT NULL DEFAULT '0',
  `discount` double NOT NULL DEFAULT '0',
  `shipping_fee` double NOT NULL DEFAULT '0',
  `total` double NOT NULL DEFAULT '0',
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `payment_status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `shipping_status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `address_snapshot` text COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_orders_order_code` (`order_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES ('5da7bb2497091f3ca587cfbc','2026-12-02 02:55:53.878429','2026-12-02 02:55:53.878429','ORD-7b4b0783-e69f-49f3-b0a1-a408416b38aa','b1761d41a8f84784668dfc80',NULL,NULL,'[{\"variant_id\":\"217a52fd334dc39fd8d5332a\",\"product_name\":\"Gọng kính nhựa dẻo - chân titan #KCTT8349\",\"sku\":\"217a52fd334dc39fd8d5332a\",\"attributes\":{},\"quantity\":1,\"unit_price\":180000,\"total_price\":180000}]',180000,0,30000,210000,'PENDING','UNPAID','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}'),('5f08bf15176d7d911f3bf8c7','2026-12-01 23:59:21.398960','2026-12-05 05:00:18.000000','ORD-26da6c74-1007-421c-8d5d-af33004e9f3c','b1761d41a8f84784668dfc80','477d607ddace0a9f611dd856','LYYSSTORE','[{\"variant_id\":\"6a2bc1d0ca52af403b9df8be\",\"product_name\":\"Kính mát #KM8652\",\"sku\":\"PRD005\",\"attributes\":{},\"quantity\":2,\"unit_price\":170000,\"total_price\":340000},{\"variant_id\":\"6a3795b17a1dd8a1b0f7d89d\",\"product_name\":\"Gọng kim loại form oval #KL0809\",\"sku\":\"PRD006\",\"attributes\":{},\"quantity\":1,\"unit_price\":250000,\"total_price\":250000},{\"variant_id\":\"6a37960d7a1dd8a1b0f7d89e\",\"product_name\":\"Gọng nhựa form vuông #KC9203\",\"sku\":\"6a37960d7a1dd8a1b0f7d89e\",\"attributes\":{},\"quantity\":3,\"unit_price\":240000,\"total_price\":720000}]',1310000,50000,30000,1290000,'COMPLETED','UNPAID','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}'),('63d0f373464a916e4978d17d','2026-12-02 02:31:59.512104','2026-12-02 02:33:36.000000','ORD-ca164b5d-1876-40da-869b-ae56e21f0be7','b1761d41a8f84784668dfc80',NULL,NULL,'[{\"variant_id\":\"217a52fd334dc39fd8d5332a\",\"product_name\":\"Gọng kính nhựa dẻo - chân titan #KCTT8349\",\"sku\":\"217a52fd334dc39fd8d5332a\",\"attributes\":{},\"quantity\":1,\"unit_price\":180000,\"total_price\":180000}]',180000,0,30000,210000,'PENDING','PAID','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}'),('874d4af13b4c0c25d6f82219','2026-12-02 02:02:28.746861','2026-12-05 05:00:23.000000','ORD-e7f935b8-0417-49cd-a6d0-4f5db5766c2b','b1761d41a8f84784668dfc80',NULL,NULL,'[{\"variant_id\":\"6a2bc1d0ca52af403b9df8bd\",\"product_name\":\"Kính mát #KM17008\",\"sku\":\"PRD004\",\"attributes\":{},\"quantity\":1,\"unit_price\":120000,\"total_price\":120000}]',120000,0,30000,150000,'CANCELLED','UNPAID','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}'),('8f0efbbf1c0ce7d1c5e9efb4','2026-12-02 02:06:32.529182','2026-12-02 02:33:41.000000','ORD-1370566d-0b78-4b27-9dd5-601551f881ea','b1761d41a8f84784668dfc80',NULL,NULL,'[{\"variant_id\":\"6a2bc1d0ca52af403b9df8be\",\"product_name\":\"Kính mát #KM8652\",\"sku\":\"PRD005\",\"attributes\":{},\"quantity\":1,\"unit_price\":170000,\"total_price\":170000}]',170000,0,30000,200000,'PENDING','PAID','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}'),('dbf8bfa92f16dc0ca426df07','2026-12-02 02:05:04.083274','2026-12-02 02:33:45.000000','ORD-ca2c9d7c-5612-4d04-a860-c799b48d342c','b1761d41a8f84784668dfc80',NULL,NULL,'[{\"variant_id\":\"6a379ec62b4b8f69c51971e1\",\"product_name\":\"Gọng nhựa dẻo form oval nhỏ #KC86101\",\"sku\":\"6a379ec62b4b8f69c51971e1\",\"attributes\":{},\"quantity\":1,\"unit_price\":140000,\"total_price\":140000},{\"variant_id\":\"6a2bc1d0ca52af403b9df8ba\",\"product_name\":\"Kính cận ClubMaster #KC2245A\",\"sku\":\"PRD001\",\"attributes\":{},\"quantity\":1,\"unit_price\":200000,\"total_price\":200000}]',340000,0,30000,370000,'PENDING','REFUNDED','PENDING','{\"receiver_name\":\"Võ Ngô Minh\",\"phone\":\"0798799842\",\"province\":\"Thành phố Hồ Chí Minh\",\"district\":\"Huyện Bình Chánh\",\"ward\":\"Xã Vĩnh Lộc A\",\"street\":\"Đường Lê Thị Ngay\",\"address_line\":\"Đường Lê Thị Ngay\"}');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `page_image_placements`
--

DROP TABLE IF EXISTS `page_image_placements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_image_placements` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `page_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `route` varchar(512) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slot_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_page_image_placements_page_slot` (`page_id`,`slot_key`),
  KEY `IDX_page_image_placements_route_slot_active` (`route`,`slot_key`,`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `page_image_placements`
--

LOCK TABLES `page_image_placements` WRITE;
/*!40000 ALTER TABLE `page_image_placements` DISABLE KEYS */;
INSERT INTO `page_image_placements` VALUES ('924cea5efc0c2792960f6334','2026-12-05 07:23:04.712821','2026-12-05 07:23:04.712821','d47cebbef02a11f19244d493','/auth/register','auth-visual','/uploads/13c43504-ffcd-4111-b7b7-023f8a0518d2.jpg',1);
/*!40000 ALTER TABLE `page_image_placements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `page_routes`
--

DROP TABLE IF EXISTS `page_routes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_routes` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `route_path` varchar(512) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_system_route` tinyint(1) NOT NULL DEFAULT '1',
  `is_protected` tinyint(1) NOT NULL DEFAULT '1',
  `is_access_restricted` tinyint(1) NOT NULL DEFAULT '0',
  `access_roles` text COLLATE utf8mb4_unicode_ci,
  `access_user_ids` text COLLATE utf8mb4_unicode_ci,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_page_routes_route_path` (`route_path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `page_routes`
--

LOCK TABLES `page_routes` WRITE;
/*!40000 ALTER TABLE `page_routes` DISABLE KEYS */;
INSERT INTO `page_routes` VALUES ('d47b7797f02a11f19244d493','Trang chủ','/',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c8651f02a11f19244d493','Tổng quan quản trị','/dashboard',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c90c8f02a11f19244d493','Phân tích','/dashboard/analytics',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c9482f02a11f19244d493','Phân tích khách hàng','/dashboard/analytics/customers',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c981cf02a11f19244d493','Phân tích sản phẩm','/dashboard/analytics/products',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c9b3bf02a11f19244d493','Phân tích doanh thu','/dashboard/analytics/sales',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47c9e2df02a11f19244d493','Quản lý danh mục','/dashboard/categories',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cbb52f02a11f19244d493','Chi tiết danh mục','/dashboard/categories/[id]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cc0cef02a11f19244d493','Quản lý mã giảm giá','/dashboard/coupons',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cc3e8f02a11f19244d493','Quản lý hóa đơn','/dashboard/invoices',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cc736f02a11f19244d493','Quản lý trang','/dashboard/pages',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cca20f02a11f19244d493','Quản lý sản phẩm','/dashboard/products',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cccfdf02a11f19244d493','Quản lý đánh giá','/dashboard/reviews',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47ccff1f02a11f19244d493','Cài đặt quản trị','/dashboard/settings',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cd36ff02a11f19244d493','Quản lý hình ảnh và phương tiện','/dashboard/uploads',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cd651f02a11f19244d493','Quản lý người dùng','/dashboard/users',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cd92bf02a11f19244d493','Nhập kho','/dashboard/stock-in',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cdc21f02a11f19244d493','Xuất kho','/dashboard/stock-out',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cdeeff02a11f19244d493','Quản lý cửa hàng và kho','/dashboard/stores',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47ce1adf02a11f19244d493','Đơn hàng đang xử lý','/dashboard/orders',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47ce45ef02a11f19244d493','Đơn hàng hoàn tất và đã hủy','/dashboard/orders/closed',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47ce727f02a11f19244d493','Đăng nhập','/auth/login',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cebbef02a11f19244d493','Đăng ký','/auth/register',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47ceecef02a11f19244d493','Xác minh tài khoản','/verify/[id]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cf18af02a11f19244d493','Giới thiệu','/about',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cf582f02a11f19244d493','Blog','/blog',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cf912f02a11f19244d493','Giỏ hàng','/cart',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cfbfef02a11f19244d493','Danh mục sản phẩm','/categories',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47cfeb1f02a11f19244d493','Đo khúc xạ mắt','/eye-refraction',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d0174f02a11f19244d493','Trang chủ cửa hàng','/home',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d0424f02a11f19244d493','Chi tiết hóa đơn','/invoice/[id]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d0885f02a11f19244d493','Tin tức','/news',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d0b77f02a11f19244d493','Đơn hàng của tôi','/orders',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d0e35f02a11f19244d493','Chính sách khách hàng','/policies/customer',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d10e2f02a11f19244d493','Chính sách thanh toán','/policies/payment',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d1384f02a11f19244d493','Chính sách bảo mật','/policies/security',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d162bf02a11f19244d493','Chính sách vận chuyển','/policies/shipping',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d18cdf02a11f19244d493','Chính sách bảo hành','/policies/warranty',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d1b77f02a11f19244d493','Chi tiết sản phẩm','/products/[id]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d1e44f02a11f19244d493','Sản phẩm theo bộ sưu tập','/products/collections/[slug]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d2822f02a11f19244d493','Sản phẩm theo chất liệu','/products/material/[slug]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d2bdef02a11f19244d493','Tất cả sản phẩm','/products',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d38e6f02a11f19244d493','Sản phẩm theo hình dáng','/products/shape/[slug]',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d3caef02a11f19244d493','Hồ sơ cá nhân','/profile',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d3f83f02a11f19244d493','Cửa hàng','/stores',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000'),('d47d4151f02a11f19244d493','Sản phẩm yêu thích','/wishlist',1,1,0,NULL,NULL,'2026-12-05 04:36:56.000000','2026-12-05 04:36:56.000000');
/*!40000 ALTER TABLE `page_routes` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_page_routes_protected_update` BEFORE UPDATE ON `page_routes` FOR EACH ROW BEGIN
  IF (OLD.is_protected = 1 OR OLD.is_system_route = 1)
     AND NOT (NEW.route_path <=> OLD.route_path) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Protected application routes cannot be moved.';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_page_routes_protected_delete` BEFORE DELETE ON `page_routes` FOR EACH ROW BEGIN
  IF OLD.is_protected = 1 OR OLD.is_system_route = 1 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Protected application routes cannot be deleted.';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `pages`
--

DROP TABLE IF EXISTS `pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pages` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PAGE',
  `is_published` tinyint NOT NULL DEFAULT '0',
  `seo_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `seo_description` text COLLATE utf8mb4_unicode_ci,
  `access_roles` text COLLATE utf8mb4_unicode_ci,
  `access_user_ids` text COLLATE utf8mb4_unicode_ci,
  `is_access_restricted` tinyint NOT NULL DEFAULT '0',
  `banner_url` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `route_path` varchar(512) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_system_route` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_pages_slug` (`slug`),
  UNIQUE KEY `UQ_pages_route_path` (`route_path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pages`
--

LOCK TABLES `pages` WRITE;
/*!40000 ALTER TABLE `pages` DISABLE KEYS */;
INSERT INTO `pages` VALUES ('aa4ed75c4737b2eac4d87586','2026-12-05 06:17:23.018053','2026-12-05 06:17:23.018053',NULL,'Giới thiệu','about','Trang giới thiệu LYYS Store. Hình ảnh của trang được quản lý trong Hình ảnh và phương tiện.','PAGE',1,NULL,NULL,'[]','[]',0,'/uploads/about/about1.jpg',NULL,0),('df7832dcc844d58449b5502d','2026-12-05 06:52:21.498132','2026-12-05 07:03:41.000000',NULL,'Đăng ký','auth/register','Trang đăng ký cho website Lyys Store ❤️','PAGE',0,NULL,NULL,'[]','[]',0,'/uploads/91985e4a-18b5-4999-b164-67afba2b17f5.jpg',NULL,0),('f14dd2d0d14984d62aa44fbd','2026-12-10 02:08:39.598081','2026-12-10 02:08:39.598081',NULL,'Trang chủ cửa hàng','home','Trang chủ siêu cute của Lyys Store 😍💕','PAGE',0,NULL,NULL,'[]','[]',0,'',NULL,0);
/*!40000 ALTER TABLE `pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `method` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` double NOT NULL,
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `transaction_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `gateway_response` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES ('0b76203ce83f91d3e7ad866d','2026-12-02 02:05:04.086503','2026-12-02 02:33:45.000000',NULL,'dbf8bfa92f16dc0ca426df07','MOMO',370000,'REFUNDED',NULL,NULL,'{}'),('23f67077bc7e13c66efc428d','2026-12-01 23:59:21.401937','2026-12-01 23:59:21.401937',NULL,'5f08bf15176d7d911f3bf8c7','COD',1290000,'PENDING',NULL,NULL,'{}'),('3152a6ca990dbaca57894d3f','2026-12-02 02:06:32.531895','2026-12-02 02:33:41.000000',NULL,'8f0efbbf1c0ce7d1c5e9efb4','BANK_TRANSFER',200000,'SUCCESS',NULL,'2026-12-02 02:33:42','{}'),('c3554e92686b8a490c5cd925','2026-12-02 02:55:53.885783','2026-12-02 02:55:53.885783',NULL,'5da7bb2497091f3ca587cfbc','MOMO',210000,'PENDING',NULL,NULL,'{}'),('f158e22af089acfbd5afb373','2026-12-02 02:02:28.756273','2026-12-02 02:33:47.000000',NULL,'874d4af13b4c0c25d6f82219','COD',150000,'FAILED',NULL,NULL,'{}'),('fcd8a85fa46a135671f145d7','2026-12-02 02:31:59.539145','2026-12-02 02:33:36.000000',NULL,'63d0f373464a916e4978d17d','MOMO',210000,'SUCCESS',NULL,'2026-12-02 02:33:36','{}');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_details`
--

DROP TABLE IF EXISTS `product_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_details` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `long_description` text COLLATE utf8mb4_unicode_ci,
  `specifications` text COLLATE utf8mb4_unicode_ci,
  `seo_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `seo_description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_product_details_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_details`
--

LOCK TABLES `product_details` WRITE;
/*!40000 ALTER TABLE `product_details` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_likes`
--

DROP TABLE IF EXISTS `product_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_likes` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_product_likes_user_product` (`user_id`,`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_likes`
--

LOCK TABLES `product_likes` WRITE;
/*!40000 ALTER TABLE `product_likes` DISABLE KEYS */;
/*!40000 ALTER TABLE `product_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_variants` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sku` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `attributes` text COLLATE utf8mb4_unicode_ci,
  `price` double NOT NULL,
  `cost_price` double NOT NULL,
  `stock` double NOT NULL DEFAULT '0',
  `is_default` tinyint NOT NULL DEFAULT '0',
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_product_variants_sku` (`sku`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES ('711000000000000000000001','2026-12-10 01:56:07.874640','2026-12-10 02:00:53.194721',NULL,'6a2bc1d0ca52af403b9df8bd','KM4044','{}',350000,350000,25,0,'693ce83babe8d49f843000e8'),('711000000000000000000002','2026-12-10 01:56:08.002835','2026-12-10 02:00:53.209809',NULL,'6a2bc1d0ca52af403b9df8ba','ESSILOR-GEN-S','{}',650000,650000,23,0,'693ce83babe8d49f843000e8'),('711000000000000000000003','2026-12-10 01:56:08.004048','2026-12-10 02:00:53.218925',NULL,'6a2bc1d0ca52af403b9df8bd','KM4038','{}',420000,420000,27,0,'693ce83babe8d49f843000e8'),('711000000000000000000004','2026-12-10 01:56:08.004903','2026-12-10 02:00:53.221420',NULL,'6a2bc1d0ca52af403b9df8ba','ESSILOR-SIGNATURE-GEN8','{}',850000,850000,21,0,'693ce83babe8d49f843000e8'),('711000000000000000000005','2026-12-10 01:56:08.005762','2026-12-10 02:00:53.222884',NULL,'6a2bc1d0ca52af403b9df8ba','ESSILOR-TRANSITIONS-GEN-S','{}',650000,650000,22,0,'693ce83babe8d49f843000e8'),('711000000000000000000006','2026-12-10 01:56:08.006459','2026-12-10 02:00:53.224421',NULL,'6a2bc1d0ca52af403b9df8bb','KLTT350K','{}',520000,520000,24,0,'693ce83babe8d49f843000e8');
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_product_variants_minimum_stock_update` BEFORE UPDATE ON `product_variants` FOR EACH ROW BEGIN
  DECLARE v_item_name VARCHAR(255);
  DECLARE v_error VARCHAR(128);
  IF NEW.stock < OLD.stock AND NEW.stock < 5 THEN
    SET v_item_name = (
      SELECT COALESCE(p.name, CONCAT('SKU ', OLD.sku))
        FROM products p
       WHERE p._id = OLD.product_id
       LIMIT 1
    );
    SET v_item_name = COALESCE(v_item_name, CONCAT('SKU ', OLD.sku));
    SET v_error = CONCAT(LEFT(v_item_name, 40), ' (',
                         LEFT(OLD.sku, 24),
                         '): minimum remaining stock is 5.');
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error;
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `base_price` double NOT NULL,
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DRAFT',
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_by` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_products_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES ('217a52fd334dc39fd8d5332a','2026-12-01 23:27:35.312144','2026-12-01 23:27:35.312144',NULL,'Gọng kính nhựa dẻo - chân titan #KCTT8349','gong-kinh-nhua-deo-chan-titan-kctt8349','6a2bbfbeca52af403b9df8af',180000,'ACTIVE','Bền, nhẹ, đàn hồi tốt, hạn chế kích ứng ạ 🫶🏻 Form cat eye bầu, lên mặt nhẹ nhàng dễ thươngg 💯','693ce83babe8d49f843000e8',NULL),('6a2bc1d0ca52af403b9df8ba','2026-12-01 22:17:31.507726','2026-12-01 22:17:31.507726','PRD001','Kính cận ClubMaster #KC2245A','kinh-can-clubmaster-kc2245a','6a2bbf9bca52af403b9df8aa',200000,'ACTIVE','Kính cận ClubMaster kiểu dáng cổ điển, phù hợp môi trường công sở và thời trang hàng ngày.','6a25188fdad83f0e837d8465',NULL),('6a2bc1d0ca52af403b9df8bb','2026-12-01 22:17:31.507726','2026-12-01 22:17:31.507726','PRD002','Kính kim loại Titan #KLTT350B','kinh-kim-loai-titan-kltt350b','6a2bbf9bca52af403b9df8a7',350000,'ACTIVE','Gọng kính Titan siêu nhẹ, bền và chống ăn mòn.','6a25188fdad83f0e837d8465',NULL),('6a2bc1d0ca52af403b9df8bc','2026-12-01 22:17:31.507726','2026-12-01 22:17:31.507726','PRD003','Kính dẻo #KD8105','kinh-deo-kd8105','6a2bbf9bca52af403b9df8a9',120000,'ACTIVE','Gọng kính TR90 dẻo dai, nhẹ và thoải mái khi sử dụng.','6a25188fdad83f0e837d8465',NULL),('6a2bc1d0ca52af403b9df8bd','2026-12-01 22:17:31.507726','2026-12-01 22:17:31.507726','PRD004','Kính mát #KM17008','kinh-mat-km17008','6a2bbfe0ca52af403b9df8b7',120000,'ACTIVE','Kính mát thời trang giúp giảm chói và bảo vệ mắt.','6a25188fdad83f0e837d8465',NULL),('6a2bc1d0ca52af403b9df8be','2026-12-01 22:17:31.507726','2026-12-01 22:17:31.507726','PRD005','Kính mát #KM8652','kinh-mat-km8652','6a2bbfe0ca52af403b9df8b7',170000,'ACTIVE','Kính mát chống tia UV với thiết kế hiện đại.','6a25188fdad83f0e837d8465',NULL),('6a3795b17a1dd8a1b0f7d89d','2026-06-21 14:41:37.000000','2026-06-21 14:59:51.000000','PRD006','Gọng kim loại form oval #KL0809','gong-kim-loai-form-oval-kl0809','6a2bbfbeca52af403b9df8ae',250000,'ACTIVE','Gọng không viền . Gọng kim loại khoan ốc, form oval nhẹ nhàng 💓','6a25188fdad83f0e837d8465','6a25188fdad83f0e837d8465'),('6a37960d7a1dd8a1b0f7d89e','2026-06-21 14:43:09.000000','2026-06-21 14:43:09.000000',NULL,'Gọng nhựa form vuông #KC9203','gong-nhua-form-vuong-kc9203','6a2bbfbeca52af403b9df8ac',240000,'ACTIVE','Gọng nhựa form vuông','6a25188fdad83f0e837d8465',NULL),('6a379ec62b4b8f69c51971e1','2026-06-21 15:20:22.000000','2026-06-21 15:20:22.000000',NULL,'Gọng nhựa dẻo form oval nhỏ #KC86101','gong-nhua-deo-form-oval-nho-kc86101','6a2bbf9bca52af403b9df8a9',140000,'ACTIVE','Gọng nhựa dẻo form oval nhỏ, điểm nhấn ở phần chân phối kim loại. Kiểu dáng cổ điển retro','6a25188fdad83f0e837d8465',NULL);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review_likes`
--

DROP TABLE IF EXISTS `review_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review_likes` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `review_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_review_likes_user_review` (`user_id`,`review_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review_likes`
--

LOCK TABLES `review_likes` WRITE;
/*!40000 ALTER TABLE `review_likes` DISABLE KEYS */;
/*!40000 ALTER TABLE `review_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` double NOT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `images` text COLLATE utf8mb4_unicode_ci,
  `is_verified_purchase` tinyint NOT NULL DEFAULT '0',
  `is_approved` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_reviews_user_product` (`user_id`,`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES ('c41a9fd1c3524155a440e01f','2026-12-02 01:05:29.327009','2026-12-02 01:05:29.327009',NULL,'b1761d41a8f84784668dfc80','6a3795b17a1dd8a1b0f7d89d',NULL,NULL,5,'Sản rất là okeee lunn ❤️😍','[]',0,1);
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `site_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hotline` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(320) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_upload_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shipping`
--

DROP TABLE IF EXISTS `shipping`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shipping` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `carrier` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tracking_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipping_fee` double NOT NULL DEFAULT '0',
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `estimated_delivery` datetime DEFAULT NULL,
  `shipped_at` datetime DEFAULT NULL,
  `delivered_at` datetime DEFAULT NULL,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipping`
--

LOCK TABLES `shipping` WRITE;
/*!40000 ALTER TABLE `shipping` DISABLE KEYS */;
/*!40000 ALTER TABLE `shipping` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_in`
--

DROP TABLE IF EXISTS `stock_in`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_in` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` double NOT NULL,
  `cost_price` double NOT NULL,
  `reference_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `supplier` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receiver` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `item_details` text COLLATE utf8mb4_unicode_ci,
  `occurred_at` datetime NOT NULL,
  `metadata` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_in`
--

LOCK TABLES `stock_in` WRITE;
/*!40000 ALTER TABLE `stock_in` DISABLE KEYS */;
INSERT INTO `stock_in` VALUES ('057ce536929fd9170787d062','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000004',6,850000,'STKIN-af91cc8af40211f1b68a','713000000000000000000001','Test nhập kho – nhóm Signature Gen 8','Nhà phân phối Essilor Việt Nam','Phạm Thu Hà','Kho tròng kính','Essilor Transitions Signature Gen 8 – Công nghệ đổi màu của dòng tròng kính cao cấp Essilor France; lọc ánh sáng xanh tím có hại; đổi màu nhanh và đậm hơn; nhả màu nhanh hơn; độ đậm màu thay đổi theo cường độ ánh sáng để hỗ trợ tầm nhìn rõ và dễ chịu.','2026-12-09 17:00:00','{\"sku\": \"ESSILOR-SIGNATURE-GEN8\", \"note\": \"Test nhập kho – nhóm Signature Gen 8\", \"sender\": \"Kho tròng kính\", \"quantity\": 6, \"receiver\": \"Phạm Thu Hà\", \"supplier\": \"Nhà phân phối Essilor Việt Nam\", \"cost_price\": 850000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"Essilor Transitions Signature Gen 8 – Công nghệ đổi màu của dòng tròng kính cao cấp Essilor France; lọc ánh sáng xanh tím có hại; đổi màu nhanh và đậm hơn; nhả màu nhanh hơn; độ đậm màu thay đổi theo cường độ ánh sáng để hỗ trợ tầm nhìn rõ và dễ chịu.\"}'),('8116977e97a263366bc68862','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000002',8,650000,'STKIN-af906b11f40211f1b68a','713000000000000000000001','Test nhập kho – tròng Essilor Transitions Gen S','Nhà phân phối Essilor Việt Nam','Trần Thị Lan','Kho tròng kính','Essilor Transitions Gen S – Tròng kính đổi màu với 2 tone màu mát mắt, phù hợp sử dụng ngoài trời. Nhóm nội dung riêng giữa KM4044 và KM4038.','2026-12-09 17:00:00','{\"sku\": \"ESSILOR-GEN-S\", \"note\": \"Test nhập kho – tròng Essilor Transitions Gen S\", \"sender\": \"Kho tròng kính\", \"quantity\": 8, \"receiver\": \"Trần Thị Lan\", \"supplier\": \"Nhà phân phối Essilor Việt Nam\", \"cost_price\": 650000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"Essilor Transitions Gen S – Tròng kính đổi màu với 2 tone màu mát mắt, phù hợp sử dụng ngoài trời. Nhóm nội dung riêng giữa KM4044 và KM4038.\"}'),('823824874df52e86ec09cb84','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000001',10,350000,'STKIN-af8d6ad0f40211f1b68a','713000000000000000000001','Test nhập kho – nhóm KM4044','Công ty TNHH Kính mắt ABC','Nguyễn Văn Minh','Kho tổng','New Arrivals – Mẫu gọng kính khoan ốc, thiết kế không viền, form phù hợp cả nam và nữ, kiểu dáng thời trang. Nhóm nội dung riêng trước dấu phân cách thứ nhất.','2026-12-09 17:00:00','{\"sku\": \"KM4044\", \"note\": \"Test nhập kho – nhóm KM4044\", \"sender\": \"Kho tổng\", \"quantity\": 10, \"receiver\": \"Nguyễn Văn Minh\", \"supplier\": \"Công ty TNHH Kính mắt ABC\", \"cost_price\": 350000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"New Arrivals – Mẫu gọng kính khoan ốc, thiết kế không viền, form phù hợp cả nam và nữ, kiểu dáng thời trang. Nhóm nội dung riêng trước dấu phân cách thứ nhất.\"}'),('c7294e90787016e44d52fa91','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000005',7,650000,'STKIN-af91f751f40211f1b68a','713000000000000000000001','Test nhập kho – nhóm Transitions Gen S','Nhà phân phối Essilor Việt Nam','Nguyễn Minh Khang','Kho tròng kính','ESSILOR TRANSITIONS GEN S – Tròng kính đổi màu kết hợp lọc ánh sáng xanh, thuộc thế hệ mới của Essilor. Đây là nhóm nội dung riêng sau phần Signature Gen 8.','2026-12-09 17:00:00','{\"sku\": \"ESSILOR-TRANSITIONS-GEN-S\", \"note\": \"Test nhập kho – nhóm Transitions Gen S\", \"sender\": \"Kho tròng kính\", \"quantity\": 7, \"receiver\": \"Nguyễn Minh Khang\", \"supplier\": \"Nhà phân phối Essilor Việt Nam\", \"cost_price\": 650000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"ESSILOR TRANSITIONS GEN S – Tròng kính đổi màu kết hợp lọc ánh sáng xanh, thuộc thế hệ mới của Essilor. Đây là nhóm nội dung riêng sau phần Signature Gen 8.\"}'),('cee5e399949b068677df77ab','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000006',9,520000,'STKIN-af9222a2f40211f1b68a','713000000000000000000001','Test nhập kho – nhóm KLTT350K','Công ty TNHH Kính mắt Titan','Đỗ Ngọc Mai','Kho tổng','New Arrivals – Gọng kính titan khoan ốc không viền, dáng oval, phong cách thời trang và nhẹ nhàng. Nhóm nội dung cuối cùng sau dấu phân cách.','2026-12-09 17:00:00','{\"sku\": \"KLTT350K\", \"note\": \"Test nhập kho – nhóm KLTT350K\", \"sender\": \"Kho tổng\", \"quantity\": 9, \"receiver\": \"Đỗ Ngọc Mai\", \"supplier\": \"Công ty TNHH Kính mắt Titan\", \"cost_price\": 520000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"New Arrivals – Gọng kính titan khoan ốc không viền, dáng oval, phong cách thời trang và nhẹ nhàng. Nhóm nội dung cuối cùng sau dấu phân cách.\"}'),('e60180ddb630181ab324432a','2026-12-10 01:59:39.000000','2026-12-10 01:59:39.000000','711000000000000000000003',12,420000,'STKIN-af90d5ccf40211f1b68a','713000000000000000000001','Test nhập kho – nhóm KM4038','Công ty TNHH Kính mắt ABC','Lê Hoàng Anh','Kho tổng','New Arrivals – Kính mát khoan ốc trendy, form oval nhỏ, kiểu dáng dễ phối đồ. Nhóm nội dung riêng trước phần mô tả Transitions Signature Gen 8.','2026-12-09 17:00:00','{\"sku\": \"KM4038\", \"note\": \"Test nhập kho – nhóm KM4038\", \"sender\": \"Kho tổng\", \"quantity\": 12, \"receiver\": \"Lê Hoàng Anh\", \"supplier\": \"Công ty TNHH Kính mắt ABC\", \"cost_price\": 420000, \"occurred_at\": \"2026-12-09T17:00:00.000Z\", \"item_details\": \"New Arrivals – Kính mát khoan ốc trendy, form oval nhỏ, kiểu dáng dễ phối đồ. Nhóm nội dung riêng trước phần mô tả Transitions Signature Gen 8.\"}');
/*!40000 ALTER TABLE `stock_in` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_in_validate_insert` BEFORE INSERT ON `stock_in` FOR EACH ROW BEGIN
  DECLARE v_variant_id CHAR(24);
  DECLARE v_missing BOOLEAN DEFAULT FALSE;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_missing = TRUE;

  IF NEW.quantity <= 0 OR NEW.quantity <> FLOOR(NEW.quantity) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock-in quantity must be a positive whole number.';
  END IF;
  IF NEW.cost_price < 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock-in cost price cannot be negative.';
  END IF;
  SELECT _id INTO v_variant_id
    FROM product_variants
   WHERE _id = NEW.variant_id
   LIMIT 1
   FOR UPDATE;
  IF v_missing THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock-in variant does not exist.';
  END IF;
  IF NEW._id IS NULL OR NEW._id = '' THEN
    SET NEW._id = LEFT(REPLACE(UUID(), '-', ''), 24);
  END IF;
  IF NEW.reference_code IS NULL OR NEW.reference_code = '' THEN
    SET NEW.reference_code = CONCAT('STKIN-', LEFT(REPLACE(UUID(), '-', ''), 20));
  END IF;
  IF NEW.occurred_at IS NULL THEN
    SET NEW.occurred_at = CURRENT_TIMESTAMP;
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_in_apply_insert` AFTER INSERT ON `stock_in` FOR EACH ROW BEGIN
  UPDATE product_variants
     SET stock = stock + NEW.quantity
   WHERE _id = NEW.variant_id;

  INSERT INTO inventory (
    _id, variant_id, quantity_on_hand, quantity_reserved, updated_by,
    createdAt, updatedAt
  )
  SELECT LEFT(REPLACE(UUID(), '-', ''), 24), pv._id, pv.stock, 0,
         NEW.created_by, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM product_variants pv
   WHERE pv._id = NEW.variant_id
  ON DUPLICATE KEY UPDATE
    quantity_on_hand = VALUES(quantity_on_hand),
    updated_by = VALUES(updated_by),
    updatedAt = VALUES(updatedAt);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_in_immutable_update` BEFORE UPDATE ON `stock_in` FOR EACH ROW BEGIN
  IF NOT (NEW.variant_id <=> OLD.variant_id)
     OR NOT (NEW.quantity <=> OLD.quantity) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock ledger quantity and item are immutable; create a correcting movement.';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `stock_out`
--

DROP TABLE IF EXISTS `stock_out`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_out` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` double NOT NULL,
  `reason` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference_order_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `supplier` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receiver` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `item_details` text COLLATE utf8mb4_unicode_ci,
  `occurred_at` datetime NOT NULL,
  `metadata` text COLLATE utf8mb4_unicode_ci,
  `note` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_out`
--

LOCK TABLES `stock_out` WRITE;
/*!40000 ALTER TABLE `stock_out` DISABLE KEYS */;
INSERT INTO `stock_out` VALUES ('29a9e80674638a13f5d8e104','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000003',5,'ORDER',NULL,'713000000000000000000001',NULL,'Khách hàng','Kho tổng','Xuất đơn hàng','2026-12-10 00:00:00','{\"sku\": \"KM4038\", \"note\": \"Test xuất kho KM4038\", \"reason\": \"ORDER\", \"sender\": \"Kho tổng\", \"quantity\": 5, \"receiver\": \"Khách hàng\", \"supplier\": \"\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"Xuất đơn hàng\"}','Test xuất kho KM4038'),('7ea3a8f33753af75a5e9d182','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000005',5,'RETURN_SUPPLIER',NULL,'713000000000000000000001','Nhà phân phối Essilor Việt Nam','Nhà phân phối Essilor Việt Nam','Kho tròng kính','Trả nhà cung cấp','2026-12-10 00:00:00','{\"sku\": \"ESSILOR-TRANSITIONS-GEN-S\", \"note\": \"Test xuất kho Transitions\", \"reason\": \"RETURN_SUPPLIER\", \"sender\": \"Kho tròng kính\", \"quantity\": 5, \"receiver\": \"Nhà phân phối Essilor Việt Nam\", \"supplier\": \"Nhà phân phối Essilor Việt Nam\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"Trả nhà cung cấp\"}','Test xuất kho Transitions'),('847354980606baccbf63b1e8','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000004',5,'LOST',NULL,'713000000000000000000001',NULL,'Kho kiểm kê','Kho tròng kính','Hàng thất lạc','2026-12-10 00:00:00','{\"sku\": \"ESSILOR-SIGNATURE-GEN8\", \"note\": \"Test xuất kho Signature\", \"reason\": \"LOST\", \"sender\": \"Kho tròng kính\", \"quantity\": 5, \"receiver\": \"Kho kiểm kê\", \"supplier\": \"\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"Hàng thất lạc\"}','Test xuất kho Signature'),('9ebf383f2a91fc03842c43da','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000001',5,'DAMAGED',NULL,'713000000000000000000001',NULL,'Kho bảo hành','Kho tổng','5 sản phẩm lỗi','2026-12-10 00:00:00','{\"sku\": \"KM4044\", \"note\": \"Test xuất kho KM4044\", \"reason\": \"DAMAGED\", \"sender\": \"Kho tổng\", \"quantity\": 5, \"receiver\": \"Kho bảo hành\", \"supplier\": \"\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"5 sản phẩm lỗi\"}','Test xuất kho KM4044'),('c7a8d920a46f9fb533dab221','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000002',5,'ADJUSTMENT',NULL,'713000000000000000000001',NULL,'Kho chi nhánh','Kho tròng kính','Điều chỉnh tồn','2026-12-10 00:00:00','{\"sku\": \"ESSILOR-GEN-S\", \"note\": \"Test xuất kho Essilor Gen S\", \"reason\": \"ADJUSTMENT\", \"sender\": \"Kho tròng kính\", \"quantity\": 5, \"receiver\": \"Kho chi nhánh\", \"supplier\": \"\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"Điều chỉnh tồn\"}','Test xuất kho Essilor Gen S'),('f101e39241fa04d34479044b','2026-12-10 02:00:53.000000','2026-12-10 02:00:53.000000','711000000000000000000006',5,'ADJUSTMENT',NULL,'713000000000000000000001',NULL,'Kho chi nhánh','Kho tổng','Điều chỉnh tồn','2026-12-10 00:00:00','{\"sku\": \"KLTT350K\", \"note\": \"Test xuất kho KLTT350K\", \"reason\": \"ADJUSTMENT\", \"sender\": \"Kho tổng\", \"quantity\": 5, \"receiver\": \"Kho chi nhánh\", \"supplier\": \"\", \"occurred_at\": \"2026-12-10\", \"item_details\": \"Điều chỉnh tồn\"}','Test xuất kho KLTT350K');
/*!40000 ALTER TABLE `stock_out` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_out_validate_insert` BEFORE INSERT ON `stock_out` FOR EACH ROW BEGIN
  DECLARE v_stock DECIMAL(18, 4);
  DECLARE v_item_name VARCHAR(255);
  DECLARE v_missing BOOLEAN DEFAULT FALSE;
  DECLARE v_error VARCHAR(128);
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_missing = TRUE;

  IF NEW.quantity <= 0 OR NEW.quantity <> FLOOR(NEW.quantity) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock-out quantity must be a positive whole number.';
  END IF;
  IF NEW.reason IS NULL OR NEW.reason NOT IN
     ('ORDER', 'DAMAGED', 'LOST', 'RETURN_SUPPLIER', 'ADJUSTMENT') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock-out reason is invalid.';
  END IF;

  SELECT pv.stock, COALESCE(p.name, CONCAT('SKU ', pv.sku))
    INTO v_stock, v_item_name
    FROM product_variants pv
    LEFT JOIN products p ON p._id = pv.product_id
   WHERE pv._id = NEW.variant_id
   LIMIT 1
   FOR UPDATE;

  IF v_missing THEN
    SET v_error = CONCAT('Cannot stock out missing variant ',
                         LEFT(NEW.variant_id, 24), '.');
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error;
  END IF;

  IF v_stock - NEW.quantity < 5 THEN
    SET v_error = CONCAT('Stock below 5 for ', LEFT(v_item_name, 48),
                         ' (', LEFT(NEW.variant_id, 24), '): remaining ',
                         v_stock - NEW.quantity, '.');
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error;
  END IF;
  IF NEW._id IS NULL OR NEW._id = '' THEN
    SET NEW._id = LEFT(REPLACE(UUID(), '-', ''), 24);
  END IF;
  IF NEW.occurred_at IS NULL THEN
    SET NEW.occurred_at = CURRENT_TIMESTAMP;
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_out_apply_insert` AFTER INSERT ON `stock_out` FOR EACH ROW BEGIN
  UPDATE product_variants
     SET stock = stock - NEW.quantity
   WHERE _id = NEW.variant_id;

  INSERT INTO inventory (
    _id, variant_id, quantity_on_hand, quantity_reserved, updated_by,
    createdAt, updatedAt
  )
  SELECT LEFT(REPLACE(UUID(), '-', ''), 24), pv._id, pv.stock, 0,
         NEW.created_by, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM product_variants pv
   WHERE pv._id = NEW.variant_id
  ON DUPLICATE KEY UPDATE
    quantity_on_hand = VALUES(quantity_on_hand),
    updated_by = VALUES(updated_by),
    updatedAt = VALUES(updatedAt);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_stock_out_immutable_update` BEFORE UPDATE ON `stock_out` FOR EACH ROW BEGIN
  IF NOT (NEW.variant_id <=> OLD.variant_id)
     OR NOT (NEW.quantity <=> OLD.quantity) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Stock ledger quantity and item are immutable; create a correcting movement.';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `stores`
--

DROP TABLE IF EXISTS `stores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stores` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(320) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `owner_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `rating` double NOT NULL DEFAULT '0',
  `is_active` tinyint NOT NULL DEFAULT '1',
  `contact_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `website` varchar(512) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location_type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'STORE',
  `parent_store_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `operating_hours` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stores`
--

LOCK TABLES `stores` WRITE;
/*!40000 ALTER TABLE `stores` DISABLE KEYS */;
INSERT INTO `stores` VALUES ('6a33d0d78cf2910b7f9df8a3','2026-12-01 22:58:58.779789','2026-12-01 22:58:58.779789',NULL,'Chi nhánh Quận 3','203 Nguyễn Thiện Thuật, P. Bàn Cờ (Q3)','0898 703 088','quan3@lyys.vn','6a25188fdad83f0e837d8465','Chi nhánh trung tâm Quận 3',5,1,NULL,NULL,'STORE',NULL,NULL),('6a33d0d78cf2910b7f9df8a4','2026-12-01 22:58:58.779789','2026-12-01 22:58:58.779789',NULL,'Chi nhánh Tân Bình','317 Nguyễn Thái Bình, P. Bảy Hiền (Tân Bình)','0898 703 088','tanbinh@lyys.vn','6a25188fdad83f0e837d8465','Chi nhánh khu Tân Bình',4.8,1,NULL,NULL,'STORE',NULL,NULL),('6a33d0d78cf2910b7f9df8a5','2026-12-01 22:58:58.779789','2026-12-01 22:58:58.779789',NULL,'Chi nhánh Bình Thạnh','78 Võ Oanh, P. Thạnh Mỹ Tây (Bình Thạnh)','0898 703 088','binhthanh@lyys.vn','6a25188fdad83f0e837d8465','Chi nhánh Bình Thạnh',4.9,1,NULL,NULL,'STORE',NULL,NULL),('6a33d0d78cf2910b7f9df8a6','2026-12-01 22:58:58.779789','2026-12-01 22:58:58.779789',NULL,'Chi nhánh Thủ Đức','101 Thống Nhất, P. Thủ Đức','0898 703 088','thuduc@lyys.vn','6a25188fdad83f0e837d8465','Chi nhánh Thủ Đức',4.7,1,NULL,NULL,'STORE',NULL,NULL),('6a33d0d78cf2910b7f9df8a7','2026-12-01 22:58:58.779789','2026-12-01 22:58:58.779789',NULL,'Chi nhánh Quận 1','The New Playground 26 Lý Tự Trọng, P. Sài Gòn, Q1 (10h - 21h30)','0898 703 088','quan1@lyys.vn','6a25188fdad83f0e837d8465','Chi nhánh trung tâm Quận 1',5,1,NULL,NULL,'STORE',NULL,NULL);
/*!40000 ALTER TABLE `stores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `uploads`
--

DROP TABLE IF EXISTS `uploads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `uploads` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `url` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` double NOT NULL,
  `entity_type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `uploaded_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `uploads`
--

LOCK TABLES `uploads` WRITE;
/*!40000 ALTER TABLE `uploads` DISABLE KEYS */;
INSERT INTO `uploads` VALUES ('0335e0ba08716b2ad15477ac','2026-12-01 22:31:32.622972','2026-12-01 22:31:32.622972',NULL,'/uploads/33d0285d-ee09-45d5-a036-2ce1205ae4ad.jpg','IMAGE',365813,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('0b02c5f7fa786d581dd5a273','2026-12-01 22:31:32.607230','2026-12-01 22:31:32.607230',NULL,'/uploads/5b3acee9-2979-41e8-bab7-8c9c3b1ee842.jpg','IMAGE',257141,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('0fa148eefbda8764dc2f2c28','2026-12-05 06:17:23.066906','2026-12-05 06:17:23.066906',NULL,'/uploads/about/about6_TramAnh.png','IMAGE',309054,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('17f3282b6ddca89eceb7c17d','2026-12-01 23:23:01.988126','2026-12-01 23:23:01.988126',NULL,'/uploads/31f2fb62-47e6-4ab6-aba1-42b237efdab1.jpg','IMAGE',101165,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('185922c5ab7eb62b13e22272','2026-12-01 22:31:32.636734','2026-12-01 22:31:32.636734',NULL,'/uploads/5fa414ad-a1e3-4620-ad37-349f08868d07.jpg','IMAGE',455085,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('1cf0638642ee4c6cf531b583','2026-12-01 23:34:10.481588','2026-12-01 23:34:10.481588',NULL,'/uploads/54b9467c-13b6-47ca-809e-dc2b91ff0194.jpg','IMAGE',724776,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('1eacd364142dee2d8b268320','2026-12-01 23:22:41.745579','2026-12-01 23:22:41.745579',NULL,'/uploads/84a1df8d-f040-4f99-b6f8-b27d05d6ff10.jpg','IMAGE',145087,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('1fb14d24b429364a06f71a44','2026-12-01 23:17:38.942677','2026-12-01 23:17:38.942677',NULL,'/uploads/c97c33b2-cfcb-47eb-bb1c-e99e362507d4.jpg','IMAGE',219525,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('20926dfaec008780954b8be4','2026-12-01 23:22:41.748912','2026-12-01 23:22:41.748912',NULL,'/uploads/9074cc9a-e33a-46f8-a2fd-179a8737913c.jpg','IMAGE',231247,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('21fa7e296da5d46a1c2e969a','2026-12-01 23:12:59.198013','2026-12-01 23:12:59.198013',NULL,'/uploads/c4b1c10c-1dd1-4077-80be-18cc864f274d.jpg','IMAGE',333680,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('236a855bb8786e687044513a','2026-12-01 23:34:10.523736','2026-12-01 23:34:10.523736',NULL,'/uploads/ab2b7ef3-599b-46bc-82ce-c0865146b7f4.jpg','IMAGE',617339,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('266c3f61ce1def33cabe692e','2026-12-01 23:14:24.603767','2026-12-01 23:14:24.603767',NULL,'/uploads/9b58d79a-86fa-4797-a23a-0a81a1f175fc.jpg','IMAGE',318919,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('27a3b58be75e7edae9c44154','2026-12-01 22:20:22.669869','2026-12-01 22:20:22.669869',NULL,'/uploads/b9547807-2455-41f5-ab1a-6402d1aa6cd2.jpg','IMAGE',194890,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('2ccbbcfcffeb63f0e3725eed','2026-12-05 06:17:23.064061','2026-12-05 06:17:23.064061',NULL,'/uploads/about/about3.jpg','IMAGE',173844,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('2f0f52df229fe2f966f04ba7','2026-12-01 23:12:59.173294','2026-12-01 23:12:59.173294',NULL,'/uploads/9b8f8d08-4df6-4b48-aea5-ec50fbf453c7.jpg','IMAGE',275708,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('354ba6db037e2356f6a9f9bb','2026-12-01 23:17:38.927888','2026-12-01 23:17:38.927888',NULL,'/uploads/54ba0b69-a9f7-444e-b493-42bd8038376a.jpg','IMAGE',207542,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('35f704611fde6fb62865d497','2026-12-01 23:34:10.469449','2026-12-01 23:34:10.469449',NULL,'/uploads/3b556624-1f98-4a4c-8dde-fa0f4406aa70.jpg','IMAGE',698756,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('362a97b25718bc2e851b7daa','2026-12-01 23:12:59.195611','2026-12-01 23:12:59.195611',NULL,'/uploads/19cc03f5-035d-4e95-8c1c-84ed622633ca.jpg','IMAGE',320984,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('36619d4252cc852f1db366b3','2026-12-01 23:23:01.999946','2026-12-01 23:23:01.999946',NULL,'/uploads/e26da869-b60e-4681-80f9-d42613440308.jpg','IMAGE',476575,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('37251b85a33d8a8bb85333d8','2026-12-01 23:12:59.200981','2026-12-01 23:12:59.200981',NULL,'/uploads/62cd1e8b-2d12-4085-a85f-90285afdcbe3.jpg','IMAGE',319909,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('3a35ff8f6dd320c5e921cedd','2026-12-01 22:20:22.675153','2026-12-01 22:20:22.675153',NULL,'/uploads/1786f08c-0a48-45b3-8fc5-2ad563ced972.jpg','IMAGE',429351,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('3cc8b2dd45ccc7014689397c','2026-12-01 23:22:41.734441','2026-12-01 23:22:41.734441',NULL,'/uploads/feea7efa-169a-40c7-bb67-7dfe914db013.jpg','IMAGE',169670,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('3e0c8aa3491241756112bbbf','2026-12-01 23:14:24.599765','2026-12-01 23:14:24.599765',NULL,'/uploads/3d1f330d-b8f7-4fb0-a7bf-bfc451d3d5fb.jpg','IMAGE',395648,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('3f24f6b3c4194fe7da290364','2026-12-01 23:17:38.925541','2026-12-01 23:17:38.925541',NULL,'/uploads/8bf01bee-3443-4472-ae25-3e16c80be780.jpg','IMAGE',142733,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('3ff8f09f17a7dae4f7e72387','2026-12-01 23:34:10.506284','2026-12-01 23:34:10.506284',NULL,'/uploads/e0819334-5ed0-4c9c-a838-0992a8961a55.jpg','IMAGE',556640,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('40f80ea6661bc0b771f2a7ed','2026-12-01 22:31:32.643015','2026-12-01 22:31:32.643015',NULL,'/uploads/337a4838-e953-414e-9e0c-07071e914274.jpg','IMAGE',386724,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('412872495da01e68796e0664','2026-12-05 07:01:10.757707','2026-12-05 07:01:10.757707',NULL,'/uploads/91985e4a-18b5-4999-b164-67afba2b17f5.jpg','IMAGE',124359,'PAGE','df7832dcc844d58449b5502d','693ce83babe8d49f843000e8'),('467ccbc9ce0791b867875262','2026-12-01 23:17:38.940646','2026-12-01 23:17:38.940646',NULL,'/uploads/e9eb2ca0-85ee-4775-9a13-aad4618d2eba.jpg','IMAGE',137371,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('482d9ec964240589c37cf279','2026-12-01 23:34:10.376899','2026-12-01 23:34:10.376899',NULL,'/uploads/5fa9be68-4bd9-4c82-aea7-3234e9872ce0.jpg','IMAGE',517445,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('4d9b7f52de998160fe4e03ae','2026-12-05 06:17:23.067995','2026-12-05 06:17:23.067995',NULL,'/uploads/about/about7_customer.png','IMAGE',295627,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('558f81684518b55d41f3572c','2026-12-01 23:23:01.995057','2026-12-01 23:23:01.995057',NULL,'/uploads/dafb68b8-435c-4385-b0e5-ee3ffecd33d0.jpg','IMAGE',371314,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('565b683fe2466b383a2bfa14','2026-12-01 23:23:02.004957','2026-12-01 23:23:02.004957',NULL,'/uploads/ab208f0b-17fa-4f5d-882e-cf7e79a24b0f.jpg','IMAGE',386724,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('58ea371ead6ba25dc4a1a36a','2026-12-01 23:12:59.189567','2026-12-01 23:12:59.189567',NULL,'/uploads/c6420059-de0e-4376-a466-1d99a1c927c6.jpg','IMAGE',470675,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('5ade0d1c26edd48ba7d0a08e','2026-12-01 23:16:18.563759','2026-12-01 23:16:18.563759',NULL,'/uploads/74a718bd-bd11-4967-9638-ef969b58a0de.jpg','IMAGE',404587,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('5f95ad322181afd55218dc05','2026-12-01 23:16:18.569829','2026-12-01 23:16:18.569829',NULL,'/uploads/6ab3cf75-8a7f-4dab-bc3e-1fc7ba67b826.jpg','IMAGE',333020,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('625063abbc03511599a8ad95','2026-12-01 23:14:24.606796','2026-12-01 23:14:24.606796',NULL,'/uploads/640da429-c1ee-4b06-8351-7c21a1c0069e.jpg','IMAGE',303817,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('6315d2a4ce62edb4da0fafd9','2026-12-01 23:34:10.527830','2026-12-01 23:34:10.527830',NULL,'/uploads/3943d8ea-1925-487b-b5c9-996784fa612b.jpg','IMAGE',746035,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('69164888ffd3620c98fa2537','2026-12-01 23:16:18.551515','2026-12-01 23:16:18.551515',NULL,'/uploads/bb3df5e8-46a1-45b5-9323-5fc9fce5da1c.jpg','IMAGE',218068,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('6a73bf0f03571bfb71781f81','2026-12-01 23:16:18.538126','2026-12-01 23:16:18.538126',NULL,'/uploads/4c9ace77-7a47-482a-8a37-c04078af26f8.jpg','IMAGE',149774,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('6b5a0725e63fd42cebab6258','2026-12-01 23:16:18.572106','2026-12-01 23:16:18.572106',NULL,'/uploads/3aa1f892-4f69-492d-af9e-b01ec0ab246d.jpg','IMAGE',134782,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('70b1cd8eb629e7b862b0a5f8','2026-12-01 23:22:41.758422','2026-12-01 23:22:41.758422',NULL,'/uploads/e52d573c-fa78-46db-8a28-88c26ff64833.jpg','IMAGE',158523,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('74515ac73af5ec251b1987d9','2026-12-01 23:12:59.186332','2026-12-01 23:12:59.186332',NULL,'/uploads/53451e55-5f2a-4a87-aa89-73d278e5c0b9.jpg','IMAGE',335313,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('79324d08304f9a92459c7f0b','2026-12-01 22:20:22.648832','2026-12-01 22:20:22.648832',NULL,'/uploads/b8552f79-2742-4575-99bc-a3e1f249f860.jpg','IMAGE',83745,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('799ff36161aa913d4fbe2bad','2026-12-01 23:34:10.517566','2026-12-01 23:34:10.517566',NULL,'/uploads/680ebb25-c295-4bc6-bcfc-0d5c8c14f16f.jpg','IMAGE',804507,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('7acf796e606e1557785d9ff1','2026-12-01 23:17:38.931537','2026-12-01 23:17:38.931537',NULL,'/uploads/a6690f88-67d5-4737-9f04-d0e7abfd0b2a.jpg','IMAGE',241393,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('7bbf6b20686d820bf5b815c5','2026-12-01 23:16:18.572801','2026-12-01 23:16:18.572801',NULL,'/uploads/e9cbed09-419f-453f-bcf4-3b5696833d92.jpg','IMAGE',328262,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('7f33d9e7664c5117b2e40197','2026-12-01 23:22:41.726594','2026-12-01 23:22:41.726594',NULL,'/uploads/4417ef6e-7389-49a7-aac9-5ad1292dcf02.jpg','IMAGE',381943,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('823789b833414c3b9e2fe0b6','2026-12-01 23:16:18.571210','2026-12-01 23:16:18.571210',NULL,'/uploads/d073c42d-8409-4b99-805e-d553dd3ceed8.jpg','IMAGE',452493,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('85405ea6b076eff5bfc22d56','2026-12-01 23:14:24.601979','2026-12-01 23:14:24.601979',NULL,'/uploads/b39bba4b-75c8-4a50-9acd-9eeb90867f32.jpg','IMAGE',380704,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('86e5c146129ef918c21da676','2026-12-01 23:17:38.933412','2026-12-01 23:17:38.933412',NULL,'/uploads/f965652f-b576-4359-be10-b6d265c1a0c9.jpg','IMAGE',215082,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('8a5aac4ba4b12ec63d817eda','2026-12-01 23:17:38.937135','2026-12-01 23:17:38.937135',NULL,'/uploads/b6842fc0-774d-4aad-baf3-58d15aab7856.jpg','IMAGE',163306,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('910c4673df55e61fdfd5e8a3','2026-12-01 22:20:22.664118','2026-12-01 22:20:22.664118',NULL,'/uploads/fe874985-55c5-404a-8e1a-0af8e18cc952.jpg','IMAGE',374912,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('933643ac95d4a0181d8d13ed','2026-12-01 23:22:41.754512','2026-12-01 23:22:41.754512',NULL,'/uploads/67ef2848-8b55-42cd-a367-0ae31c9f24af.jpg','IMAGE',384521,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('95459f54473dc4b080a73013','2026-12-01 23:14:24.612941','2026-12-01 23:14:24.612941',NULL,'/uploads/44681885-73d5-42df-b737-a56701317233.jpg','IMAGE',288206,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('985eebc1f348682a0480dc77','2026-12-01 22:17:31.526863','2026-12-01 22:17:31.526863',NULL,'/uploads/products/PRD006/1.jpg','IMAGE',83745,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','6a25188fdad83f0e837d8465'),('9981af3592ba6992a64418f1','2026-12-01 22:20:22.660925','2026-12-01 22:20:22.660925',NULL,'/uploads/e81ce0c0-78dd-4135-b73d-0aa2354b61a5.jpg','IMAGE',295350,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('9d15571df608287052b791db','2026-12-01 23:22:41.737785','2026-12-01 23:22:41.737785',NULL,'/uploads/bdc66a15-0f43-449f-bdf5-fb3f575eb893.jpg','IMAGE',196301,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('a2bafce2b4fd5e72f0b4f5c0','2026-12-01 23:34:10.498269','2026-12-01 23:34:10.498269',NULL,'/uploads/ed09cd5b-5d64-41b0-bc5e-f8e724e5f8c0.jpg','IMAGE',593143,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('a893372e9086ca5d9eddeb29','2026-12-01 23:12:59.182768','2026-12-01 23:12:59.182768',NULL,'/uploads/9826142d-b412-4abc-84bb-543d5dbb9b79.jpg','IMAGE',378285,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('a9d690057e928b5ccecf1858','2026-12-05 06:17:23.062597','2026-12-05 06:17:23.062597',NULL,'/uploads/about/about2.jpg','IMAGE',737126,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('aa770f44fa834654f9c5edcc','2026-12-01 23:23:01.992313','2026-12-01 23:23:01.992313',NULL,'/uploads/2e6cd10c-bb10-4dc9-970d-fcd3a465e022.jpg','IMAGE',422378,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('ab8a182254d7ba866b1de908','2026-12-01 22:31:32.640812','2026-12-01 22:31:32.640812',NULL,'/uploads/87302d1a-179b-41d3-9c6f-edcf197e1243.jpg','IMAGE',426077,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('ae2273c49b8b4429b2bd7ec3','2026-12-01 22:31:32.629518','2026-12-01 22:31:32.629518',NULL,'/uploads/0a5cd92b-3fbb-4364-960f-b1af827104cb.jpg','IMAGE',230965,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('b1cff0829bff07b4fdad1a9b','2026-12-01 23:22:41.740690','2026-12-01 23:22:41.740690',NULL,'/uploads/6c866b21-ce36-45da-af42-d353d1574e6c.jpg','IMAGE',125470,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('b402234a4c926d121013e4bd','2026-12-01 23:23:02.002975','2026-12-01 23:23:02.002975',NULL,'/uploads/8c66f1f2-d443-4de0-ba8e-c3e592ffd11d.jpg','IMAGE',426077,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('b49a17cc51a85f6fc6f83ef0','2026-12-05 06:17:23.066142','2026-12-05 06:17:23.066142',NULL,'/uploads/about/about5_KhanhLinh.jpg','IMAGE',22270,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('b4aca2ef5f3f699c8943092f','2026-12-01 23:17:38.919682','2026-12-01 23:17:38.919682',NULL,'/uploads/2060e9d7-8f4d-46cd-84c0-5ca54fa84223.jpg','IMAGE',367009,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('b7a9c873b9b64850be2992c4','2026-12-01 23:12:59.158591','2026-12-01 23:12:59.158591',NULL,'/uploads/516cf3dd-0b83-470d-bbd4-06fc9a30d4b8.jpg','IMAGE',129241,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('badc10902331cd5cf5497d64','2026-12-01 23:23:01.997056','2026-12-01 23:23:01.997056',NULL,'/uploads/e148fb8a-d1e7-40b2-9762-4452e141af79.jpg','IMAGE',230965,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('bb80cd172a55417f54f986d8','2026-12-01 23:16:18.544746','2026-12-01 23:16:18.544746',NULL,'/uploads/caf1146e-7283-4491-8403-2694d90b7f8f.jpg','IMAGE',424389,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('bc5ef5f86cfde2e1a637d066','2026-12-01 23:14:24.596586','2026-12-01 23:14:24.596586',NULL,'/uploads/74dc0e3a-2fc2-4599-9a0f-2aa46269cfd3.jpg','IMAGE',263010,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('bcf81ad5054a308a210684d8','2026-12-01 23:23:01.994071','2026-12-01 23:23:01.994071',NULL,'/uploads/f85e1e8a-800b-4e92-84c5-c379fbc8a878.jpg','IMAGE',365813,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('bfe9b0a4b42cc1d83bd1d344','2026-12-01 22:20:22.678396','2026-12-01 22:20:22.678396',NULL,'/uploads/6dfd67aa-6840-427a-83cc-bf9bf8332b0f.jpg','IMAGE',358918,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('c32a9f7954b23e74aaf851b6','2026-12-05 07:23:04.692741','2026-12-05 07:23:04.692741',NULL,'/uploads/13c43504-ffcd-4111-b7b7-023f8a0518d2.jpg','IMAGE',124359,'PAGE','d47cebbef02a11f19244d493','693ce83babe8d49f843000e8'),('c69e51dfacc335fe7737fca0','2026-12-05 06:17:23.051095','2026-12-05 06:17:23.051095',NULL,'/uploads/about/about1.jpg','IMAGE',854063,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('c91435f72d47fc981bef2ae6','2026-12-01 22:31:32.632319','2026-12-01 22:31:32.632319',NULL,'/uploads/eed95ab7-05ba-4649-88a1-c16ac76b5aa4.jpg','IMAGE',476575,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('c9156efb3c898570545b8b8e','2026-12-01 22:20:22.672182','2026-12-01 22:20:22.672182',NULL,'/uploads/1a9b2fb8-7ef6-45ff-9c1e-e6d9ff0d4dc6.jpg','IMAGE',426158,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('c95bf487dce0545c6854e975','2026-12-01 23:14:24.610268','2026-12-01 23:14:24.610268',NULL,'/uploads/11b936ba-ab4f-488f-b7e5-d5f6182f772d.jpg','IMAGE',388869,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('d4f1eea6d8f292895229cdf6','2026-12-01 23:14:24.608579','2026-12-01 23:14:24.608579',NULL,'/uploads/052a5cbc-3820-4f4a-ad24-7e54dd26887d.jpg','IMAGE',281219,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('d78f584d901183ee10c00c84','2026-12-01 23:12:59.204076','2026-12-01 23:12:59.204076',NULL,'/uploads/26640f86-b6a9-41e8-a770-27523bfc9093.jpg','IMAGE',289107,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8'),('de01cea59a97dec40d1e7959','2026-12-01 23:23:01.991191','2026-12-01 23:23:01.991191',NULL,'/uploads/ed336eac-b504-4588-b219-4964d9738a32.jpg','IMAGE',257141,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('e18ff965f2b889ddc8a8b698','2026-12-01 22:20:22.682578','2026-12-01 22:20:22.682578',NULL,'/uploads/aba7dc5a-d7fd-41ca-af53-c9a7a12d6bcb.jpg','IMAGE',287636,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('e2b123a4988afbc88a846041','2026-12-01 23:23:02.001344','2026-12-01 23:23:02.001344',NULL,'/uploads/12f92353-ad41-469b-a73a-697afdc02a66.jpg','IMAGE',455085,'PRODUCT','6a2bc1d0ca52af403b9df8ba','693ce83babe8d49f843000e8'),('e34c231fa497be8ff6967c85','2026-12-01 22:31:32.611574','2026-12-01 22:31:32.611574',NULL,'/uploads/4a1611bb-5c27-40c6-858e-92bfd7deb7df.jpg','IMAGE',422378,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('e82ed4ae5c20b7d3d4a61081','2026-12-01 23:34:10.511501','2026-12-01 23:34:10.511501',NULL,'/uploads/a90b17c2-953b-4e9d-ac70-4f9ecd66d363.jpg','IMAGE',743280,'PRODUCT','217a52fd334dc39fd8d5332a','693ce83babe8d49f843000e8'),('e8754cb18b77cf295fd22a13','2026-12-01 23:17:38.938699','2026-12-01 23:17:38.938699',NULL,'/uploads/8b99d2b9-d023-4b10-a895-9c352a4cf08d.jpg','IMAGE',230948,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('e8b8efbf7063323e7bb6d76d','2026-12-01 23:17:38.929599','2026-12-01 23:17:38.929599',NULL,'/uploads/5981b959-46a8-472b-b7ff-5ebbc84fe8e8.jpg','IMAGE',189968,'PRODUCT','6a2bc1d0ca52af403b9df8be','693ce83babe8d49f843000e8'),('eb9d61d14178d77408487dbd','2026-12-01 22:31:32.592629','2026-12-01 22:31:32.592629',NULL,'/uploads/8a6b6dd8-1db0-4bd3-933d-684a72bce62d.jpg','IMAGE',101165,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('ebd3419ea45d432f9dff2548','2026-12-05 06:17:23.068874','2026-12-05 06:17:23.068874',NULL,'/uploads/about/about8_NguyenMinh.jpg','IMAGE',29595,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('ee757e8a53ea850b6e776355','2026-12-01 22:31:32.626319','2026-12-01 22:31:32.626319',NULL,'/uploads/22d19b7e-1b5f-494a-b149-1fbaa1a9c9a8.jpg','IMAGE',371314,'PRODUCT','6a379ec62b4b8f69c51971e1','693ce83babe8d49f843000e8'),('efaf025c2df52b9531ef33d1','2026-12-01 22:20:22.667961','2026-12-01 22:20:22.667961',NULL,'/uploads/28bbd997-0341-440e-9858-c6f523ab12d8.jpg','IMAGE',178025,'PRODUCT','6a3795b17a1dd8a1b0f7d89d','693ce83babe8d49f843000e8'),('f329d4ac89f5a21f6426530e','2026-12-05 06:17:23.065243','2026-12-05 06:17:23.065243',NULL,'/uploads/about/about4_HoangNam.jpg','IMAGE',5071,'PAGE','aa4ed75c4737b2eac4d87586','000000000000000000000000'),('f34d5413ac7114bdc14ede48','2026-12-01 23:22:41.751399','2026-12-01 23:22:41.751399',NULL,'/uploads/6db2e23a-2dc4-4789-b77d-3ee7868690f2.jpg','IMAGE',216852,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('f45f67c6ad3c0a221197c6f5','2026-12-01 23:16:18.548003','2026-12-01 23:16:18.548003',NULL,'/uploads/dd4cbd44-957a-4e61-b603-80ce8d5457d0.jpg','IMAGE',425882,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('f7608a30de57f46d0195b8a5','2026-12-01 23:14:24.585910','2026-12-01 23:14:24.585910',NULL,'/uploads/56df09b9-d1ab-425f-883c-5ed9ce8bbafb.jpg','IMAGE',84251,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('f8d85293bcec79cd4d0ac5dc','2026-12-01 23:22:41.761147','2026-12-01 23:22:41.761147',NULL,'/uploads/ebfc4106-227f-4281-a944-0c5423d80d2b.jpg','IMAGE',187101,'PRODUCT','6a37960d7a1dd8a1b0f7d89e','693ce83babe8d49f843000e8'),('fb1ca1bd194fdc5452f77b0e','2026-12-01 23:16:18.567132','2026-12-01 23:16:18.567132',NULL,'/uploads/01239883-e94f-4d2c-bebb-d64562f12b45.jpg','IMAGE',168783,'PRODUCT','6a2bc1d0ca52af403b9df8bd','693ce83babe8d49f843000e8'),('fbb29107746f108833eb8b31','2026-12-01 23:14:24.614611','2026-12-01 23:14:24.614611',NULL,'/uploads/e1b61605-3c25-4006-a0cf-5f3144983388.jpg','IMAGE',379118,'PRODUCT','6a2bc1d0ca52af403b9df8bc','693ce83babe8d49f843000e8'),('ff326bffbf82ae57fa323c63','2026-12-01 23:12:59.193001','2026-12-01 23:12:59.193001',NULL,'/uploads/48aaee8a-434b-4bf6-9818-b5879c9463f2.jpg','IMAGE',303177,'PRODUCT','6a2bc1d0ca52af403b9df8bb','693ce83babe8d49f843000e8');
/*!40000 ALTER TABLE `uploads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(320) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'LOCAL',
  `role` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USER',
  `is_active` tinyint NOT NULL DEFAULT '1',
  `is_deleted` tinyint NOT NULL DEFAULT '0',
  `deleted_at` datetime DEFAULT NULL,
  `verification_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verification_expires` datetime DEFAULT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('693ce83babe8d49f843000e8','2026-12-01 21:12:17.381726','2026-12-01 21:15:46.396816',NULL,'Admin','voongminh2395@gmail.com','$2b$10$/OcKTepsM93SBr.8D5s9keFp2o.m2RwGf0bHVWOqYkTKb2hdctGlm',NULL,'LOCAL','ADMIN',1,0,NULL,NULL,NULL),('713000000000000000000001','2026-12-10 01:56:27.812544','2026-12-10 01:56:27.812544',NULL,'Test kho local','stock-test-admin@lyys.local','$2b$10$hkUqhu1rm304ZbFJDM2FiOHt64blXoXV5AkKmbQxNNFE5E/nqoouS','','LOCAL','ADMIN',1,0,NULL,NULL,NULL),('b1761d41a8f84784668dfc80','2026-11-18 19:05:17.979736','2026-12-02 00:26:43.000000',NULL,'Võ Ngô Minh','vongominh2395@gmail.com','$2b$10$11mzLznSOvF32EoMiCkKh.zZXnkSzaYIF27eKOp1cYKPVLQhGg1XO','0798799842','LOCAL','USER',1,0,NULL,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_inventory_variants`
--

DROP TABLE IF EXISTS `v_inventory_variants`;
/*!50001 DROP VIEW IF EXISTS `v_inventory_variants`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_inventory_variants` AS SELECT 
 1 AS `variant_id`,
 1 AS `product_id`,
 1 AS `sku`,
 1 AS `product_name`,
 1 AS `category_name`,
 1 AS `stock`,
 1 AS `createdAt`,
 1 AS `updatedAt`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_in_daily_analytics`
--

DROP TABLE IF EXISTS `v_stock_in_daily_analytics`;
/*!50001 DROP VIEW IF EXISTS `v_stock_in_daily_analytics`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_in_daily_analytics` AS SELECT 
 1 AS `transaction_date`,
 1 AS `total_quantity`,
 1 AS `transaction_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_in_supplier_analytics`
--

DROP TABLE IF EXISTS `v_stock_in_supplier_analytics`;
/*!50001 DROP VIEW IF EXISTS `v_stock_in_supplier_analytics`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_in_supplier_analytics` AS SELECT 
 1 AS `distribution_label`,
 1 AS `quantity`,
 1 AS `total_quantity`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_in_transactions`
--

DROP TABLE IF EXISTS `v_stock_in_transactions`;
/*!50001 DROP VIEW IF EXISTS `v_stock_in_transactions`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_in_transactions` AS SELECT 
 1 AS `_id`,
 1 AS `variant_id`,
 1 AS `sku`,
 1 AS `product_name`,
 1 AS `category_name`,
 1 AS `quantity`,
 1 AS `cost_price`,
 1 AS `reference_code`,
 1 AS `supplier`,
 1 AS `receiver`,
 1 AS `sender`,
 1 AS `item_details`,
 1 AS `occurred_at`,
 1 AS `metadata`,
 1 AS `note`,
 1 AS `created_by`,
 1 AS `current_stock`,
 1 AS `createdAt`,
 1 AS `updatedAt`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_out_daily_analytics`
--

DROP TABLE IF EXISTS `v_stock_out_daily_analytics`;
/*!50001 DROP VIEW IF EXISTS `v_stock_out_daily_analytics`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_out_daily_analytics` AS SELECT 
 1 AS `transaction_date`,
 1 AS `total_quantity`,
 1 AS `transaction_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_out_supplier_analytics`
--

DROP TABLE IF EXISTS `v_stock_out_supplier_analytics`;
/*!50001 DROP VIEW IF EXISTS `v_stock_out_supplier_analytics`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_out_supplier_analytics` AS SELECT 
 1 AS `distribution_label`,
 1 AS `quantity`,
 1 AS `total_quantity`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_stock_out_transactions`
--

DROP TABLE IF EXISTS `v_stock_out_transactions`;
/*!50001 DROP VIEW IF EXISTS `v_stock_out_transactions`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_stock_out_transactions` AS SELECT 
 1 AS `_id`,
 1 AS `variant_id`,
 1 AS `sku`,
 1 AS `product_name`,
 1 AS `category_name`,
 1 AS `quantity`,
 1 AS `reason`,
 1 AS `reference_order_id`,
 1 AS `supplier`,
 1 AS `receiver`,
 1 AS `sender`,
 1 AS `item_details`,
 1 AS `occurred_at`,
 1 AS `metadata`,
 1 AS `note`,
 1 AS `created_by`,
 1 AS `current_stock`,
 1 AS `createdAt`,
 1 AS `updatedAt`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `warranty`
--

DROP TABLE IF EXISTS `warranty`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `warranty` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `order_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `warranty_months` double NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `status` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_by` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warranty`
--

LOCK TABLES `warranty` WRITE;
/*!40000 ALTER TABLE `warranty` DISABLE KEYS */;
/*!40000 ALTER TABLE `warranty` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlists` (
  `_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` char(24) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant_id` char(24) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`_id`),
  UNIQUE KEY `UQ_wishlists_user_product_variant` (`user_id`,`product_id`,`variant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
INSERT INTO `wishlists` VALUES ('2921e704b4b73b3c9c174118','2026-12-02 02:29:29.190011','2026-12-02 02:29:29.190011',NULL,'b1761d41a8f84784668dfc80','217a52fd334dc39fd8d5332a',NULL),('348461da7512765bed9ff01b','2026-12-02 02:00:43.074029','2026-12-02 02:00:43.074029',NULL,'b1761d41a8f84784668dfc80','6a3795b17a1dd8a1b0f7d89d',NULL),('80ce549cac29c8d122250122','2026-12-02 02:54:25.502833','2026-12-02 02:54:25.502833',NULL,'b1761d41a8f84784668dfc80','6a2bc1d0ca52af403b9df8be',NULL);
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'lyys_store'
--

--
-- Dumping routines for database 'lyys_store'
--
/*!50003 DROP PROCEDURE IF EXISTS `sp_stock_in_batch` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_stock_in_batch`(
    IN p_records JSON,
    IN p_created_by CHAR(24)
)
BEGIN
    DECLARE v_done BOOLEAN DEFAULT FALSE;
    DECLARE v_row_number INT;

    DECLARE v_id CHAR(24);
    DECLARE v_variant_id CHAR(24);
    DECLARE v_sku VARCHAR(255);
    DECLARE v_quantity DECIMAL(18,4);
    DECLARE v_cost_price DECIMAL(18,4);

    DECLARE v_reference_code VARCHAR(255);
    DECLARE v_supplier VARCHAR(255);
    DECLARE v_receiver VARCHAR(255);
    DECLARE v_sender VARCHAR(255);
    DECLARE v_item_details TEXT;

    DECLARE v_occurred_text VARCHAR(64);
    DECLARE v_occurred_at DATETIME;
    DECLARE v_note TEXT;

    DECLARE v_stock_variant_id CHAR(24);
    DECLARE v_item_name VARCHAR(255);
    DECLARE v_metadata LONGTEXT;
    DECLARE v_error VARCHAR(128);

    -- Cursor
    DECLARE record_cursor CURSOR FOR
        SELECT
            jt.row_no,
            jt.record_id,
            jt.variant_id,
            jt.sku,
            jt.quantity,
            jt.cost_price,
            jt.ref_code,
            jt.supplier,
            jt.receiver,
            jt.sender,
            jt.item_details,
            jt.occurred_at,
            jt.note
        FROM JSON_TABLE(
            p_records,
            '$[*]' COLUMNS (
                row_no FOR ORDINALITY,
                record_id CHAR(24) PATH '$._id' NULL ON EMPTY,
                variant_id CHAR(24) PATH '$.variant_id' NULL ON EMPTY,
                sku VARCHAR(255) PATH '$.sku' NULL ON EMPTY,
                quantity DECIMAL(18,4) PATH '$.quantity' NULL ON EMPTY,
                cost_price DECIMAL(18,4) PATH '$.cost_price'
                    DEFAULT '0' ON EMPTY,
                ref_code VARCHAR(255) PATH '$.reference_code' NULL ON EMPTY,
                supplier VARCHAR(255) PATH '$.supplier' NULL ON EMPTY,
                receiver VARCHAR(255) PATH '$.receiver' NULL ON EMPTY,
                sender VARCHAR(255) PATH '$.sender' NULL ON EMPTY,
                item_details TEXT PATH '$.item_details' NULL ON EMPTY,
                occurred_at VARCHAR(64) PATH '$.occurred_at' NULL ON EMPTY,
                note TEXT PATH '$.note' NULL ON EMPTY
            )
        ) AS jt;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    -- Validate input
    IF p_records IS NULL
       OR JSON_TYPE(p_records) <> 'ARRAY'
       OR JSON_LENGTH(p_records) = 0 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stock-in records must be a non-empty JSON array.';
    END IF;

    IF p_created_by IS NULL
       OR CHAR_LENGTH(p_created_by) <> 24 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A valid stock-in operator ID is required.';
    END IF;

    START TRANSACTION;

    OPEN record_cursor;

    stock_in_loop: LOOP

        SET v_done = FALSE;

        FETCH record_cursor INTO
            v_row_number,
            v_id,
            v_variant_id,
            v_sku,
            v_quantity,
            v_cost_price,
            v_reference_code,
            v_supplier,
            v_receiver,
            v_sender,
            v_item_details,
            v_occurred_text,
            v_note;

        IF v_done THEN
            LEAVE stock_in_loop;
        END IF;

        -- Validate quantity
        IF v_quantity IS NULL
           OR v_quantity <= 0
           OR v_quantity <> FLOOR(v_quantity) THEN

            SET v_error = CONCAT(
                'Invalid stock-in quantity at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Validate variant
        IF v_variant_id IS NULL
           AND (v_sku IS NULL OR v_sku = '') THEN

            SET v_error = CONCAT(
                'Missing variant ID or SKU at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Find product variant
        SET v_done = FALSE;

        SELECT
            pv._id,
            COALESCE(p.name, CONCAT('SKU ', pv.sku))
        INTO
            v_stock_variant_id,
            v_item_name
        FROM product_variants pv
        LEFT JOIN products p
            ON p._id = pv.product_id
        WHERE
            (v_variant_id IS NOT NULL AND pv._id = v_variant_id)
            OR
            (v_variant_id IS NULL AND pv.sku = v_sku)
        LIMIT 1
        FOR UPDATE;

        IF v_done THEN
            SET v_error = CONCAT(
                'Stock-in variant not found at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Validate timestamp
        SET v_occurred_at = IF(
            v_occurred_text IS NULL OR v_occurred_text = '',
            CURRENT_TIMESTAMP,
            STR_TO_DATE(
                REPLACE(LEFT(v_occurred_text, 19), 'T', ' '),
                '%Y-%m-%d %H:%i:%s'
            )
        );

        IF v_occurred_at IS NULL THEN
            SET v_error = CONCAT(
                'Invalid stock-in timestamp at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Metadata
        SET v_metadata = CAST(
            JSON_EXTRACT(
                p_records,
                CONCAT('$[', v_row_number - 1, '].metadata')
            ) AS CHAR
        );

        -- Insert stock-in transaction
        INSERT INTO stock_in (
            _id,
            variant_id,
            quantity,
            cost_price,
            reference_code,
            supplier,
            receiver,
            sender,
            item_details,
            occurred_at,
            metadata,
            note,
            created_by,
            createdAt,
            updatedAt
        )
        VALUES (
            COALESCE(
                NULLIF(v_id, ''),
                LEFT(REPLACE(UUID(), '-', ''), 24)
            ),
            v_stock_variant_id,
            v_quantity,
            COALESCE(v_cost_price, 0),
            COALESCE(
                NULLIF(v_reference_code, ''),
                CONCAT('STKIN-', LEFT(REPLACE(UUID(), '-', ''), 20))
            ),
            v_supplier,
            v_receiver,
            v_sender,
            COALESCE(NULLIF(v_item_details, ''), v_item_name),
            v_occurred_at,
            v_metadata,
            v_note,
            p_created_by,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        );

    END LOOP;

    CLOSE record_cursor;

    COMMIT;

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_stock_out_batch` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_stock_out_batch`(
    IN p_records JSON,
    IN p_created_by CHAR(24)
)
BEGIN
    DECLARE v_done BOOLEAN DEFAULT FALSE;
    DECLARE v_row_number INT;

    DECLARE v_id CHAR(24);
    DECLARE v_variant_id CHAR(24);
    DECLARE v_sku VARCHAR(255);
    DECLARE v_quantity DECIMAL(18,4);

    DECLARE v_reason VARCHAR(24);
    DECLARE v_reference_order_id CHAR(24);

    DECLARE v_supplier VARCHAR(255);
    DECLARE v_receiver VARCHAR(255);
    DECLARE v_sender VARCHAR(255);
    DECLARE v_item_details TEXT;

    DECLARE v_occurred_text VARCHAR(64);
    DECLARE v_occurred_at DATETIME;
    DECLARE v_note TEXT;

    DECLARE v_stock_variant_id CHAR(24);
    DECLARE v_item_name VARCHAR(255);
    DECLARE v_metadata LONGTEXT;
    DECLARE v_error VARCHAR(128);

    -- Cursor
    DECLARE record_cursor CURSOR FOR
        SELECT
            jt.row_no,
            jt.record_id,
            jt.variant_id,
            jt.sku,
            jt.quantity,
            jt.reason,
            jt.reference_order_id,
            jt.supplier,
            jt.receiver,
            jt.sender,
            jt.item_details,
            jt.occurred_at,
            jt.note
        FROM JSON_TABLE(
            p_records,
            '$[*]' COLUMNS (
                row_no FOR ORDINALITY,
                record_id CHAR(24) PATH '$._id' NULL ON EMPTY,
                variant_id CHAR(24) PATH '$.variant_id' NULL ON EMPTY,
                sku VARCHAR(255) PATH '$.sku' NULL ON EMPTY,
                quantity DECIMAL(18,4) PATH '$.quantity' NULL ON EMPTY,
                reason VARCHAR(24) PATH '$.reason' NULL ON EMPTY,
                reference_order_id CHAR(24)
                    PATH '$.reference_order_id' NULL ON EMPTY,
                supplier VARCHAR(255) PATH '$.supplier' NULL ON EMPTY,
                receiver VARCHAR(255) PATH '$.receiver' NULL ON EMPTY,
                sender VARCHAR(255) PATH '$.sender' NULL ON EMPTY,
                item_details TEXT PATH '$.item_details' NULL ON EMPTY,
                occurred_at VARCHAR(64) PATH '$.occurred_at' NULL ON EMPTY,
                note TEXT PATH '$.note' NULL ON EMPTY
            )
        ) AS jt;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    -- Validate input
    IF p_records IS NULL
       OR JSON_TYPE(p_records) <> 'ARRAY'
       OR JSON_LENGTH(p_records) = 0 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stock-out records must be a non-empty JSON array.';
    END IF;

    IF p_created_by IS NULL
       OR CHAR_LENGTH(p_created_by) <> 24 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A valid stock-out operator ID is required.';
    END IF;

    START TRANSACTION;

    OPEN record_cursor;

    stock_out_loop: LOOP

        SET v_done = FALSE;

        FETCH record_cursor INTO
            v_row_number,
            v_id,
            v_variant_id,
            v_sku,
            v_quantity,
            v_reason,
            v_reference_order_id,
            v_supplier,
            v_receiver,
            v_sender,
            v_item_details,
            v_occurred_text,
            v_note;

        IF v_done THEN
            LEAVE stock_out_loop;
        END IF;

        -- Validate quantity
        IF v_quantity IS NULL
           OR v_quantity <= 0
           OR v_quantity <> FLOOR(v_quantity) THEN

            SET v_error = CONCAT(
                'Invalid stock-out quantity at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Validate variant
        IF v_variant_id IS NULL
           AND (v_sku IS NULL OR v_sku = '') THEN

            SET v_error = CONCAT(
                'Missing variant ID or SKU at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Validate reason
        IF COALESCE(v_reason, 'ADJUSTMENT') NOT IN (
            'ORDER',
            'DAMAGED',
            'LOST',
            'RETURN_SUPPLIER',
            'ADJUSTMENT'
        ) THEN

            SET v_error = CONCAT(
                'Invalid stock-out reason at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Find product variant
        SET v_done = FALSE;

        SELECT
            pv._id,
            COALESCE(p.name, CONCAT('SKU ', pv.sku))
        INTO
            v_stock_variant_id,
            v_item_name
        FROM product_variants pv
        LEFT JOIN products p
            ON p._id = pv.product_id
        WHERE
            (v_variant_id IS NOT NULL AND pv._id = v_variant_id)
            OR
            (v_variant_id IS NULL AND pv.sku = v_sku)
        LIMIT 1
        FOR UPDATE;

        IF v_done THEN
            SET v_error = CONCAT(
                'Stock-out variant not found at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Validate timestamp
        SET v_occurred_at = IF(
            v_occurred_text IS NULL OR v_occurred_text = '',
            CURRENT_TIMESTAMP,
            STR_TO_DATE(
                REPLACE(LEFT(v_occurred_text, 19), 'T', ' '),
                '%Y-%m-%d %H:%i:%s'
            )
        );

        IF v_occurred_at IS NULL THEN
            SET v_error = CONCAT(
                'Invalid stock-out timestamp at row ',
                v_row_number,
                '.'
            );

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = v_error;
        END IF;

        -- Metadata
        SET v_metadata = CAST(
            JSON_EXTRACT(
                p_records,
                CONCAT('$[', v_row_number - 1, '].metadata')
            ) AS CHAR
        );

        -- Insert stock-out transaction
        INSERT INTO stock_out (
            _id,
            variant_id,
            quantity,
            reason,
            reference_order_id,
            supplier,
            receiver,
            sender,
            item_details,
            occurred_at,
            metadata,
            note,
            created_by,
            createdAt,
            updatedAt
        )
        VALUES (
            COALESCE(
                NULLIF(v_id, ''),
                LEFT(REPLACE(UUID(), '-', ''), 24)
            ),
            v_stock_variant_id,
            v_quantity,
            COALESCE(v_reason, 'ADJUSTMENT'),
            v_reference_order_id,
            v_supplier,
            v_receiver,
            v_sender,
            COALESCE(NULLIF(v_item_details, ''), v_item_name),
            v_occurred_at,
            v_metadata,
            v_note,
            p_created_by,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        );

    END LOOP;

    CLOSE record_cursor;

    COMMIT;

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `lyys_store`
--

USE `lyys_store`;

--
-- Final view structure for view `v_inventory_variants`
--

/*!50001 DROP VIEW IF EXISTS `v_inventory_variants`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_inventory_variants` AS select `pv`.`_id` AS `variant_id`,`pv`.`product_id` AS `product_id`,`pv`.`sku` AS `sku`,`p`.`name` AS `product_name`,`c`.`name` AS `category_name`,`pv`.`stock` AS `stock`,`pv`.`createdAt` AS `createdAt`,`pv`.`updatedAt` AS `updatedAt` from ((`product_variants` `pv` left join `products` `p` on((`p`.`_id` = `pv`.`product_id`))) left join `categories` `c` on((`c`.`_id` = `p`.`category_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_in_daily_analytics`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_in_daily_analytics`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_in_daily_analytics` AS select cast(`stock_in`.`occurred_at` as date) AS `transaction_date`,sum(`stock_in`.`quantity`) AS `total_quantity`,count(0) AS `transaction_count` from `stock_in` group by cast(`stock_in`.`occurred_at` as date) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_in_supplier_analytics`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_in_supplier_analytics`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_in_supplier_analytics` AS select `supplier_totals`.`distribution_label` AS `distribution_label`,`supplier_totals`.`quantity` AS `quantity`,sum(`supplier_totals`.`quantity`) OVER ()  AS `total_quantity` from (select coalesce(nullif(`si`.`supplier`,''),nullif(`c`.`name`,''),nullif(`si`.`item_details`,''),`p`.`name`,'Khác') AS `distribution_label`,sum(`si`.`quantity`) AS `quantity` from (((`stock_in` `si` left join `product_variants` `pv` on((`pv`.`_id` = `si`.`variant_id`))) left join `products` `p` on((`p`.`_id` = `pv`.`product_id`))) left join `categories` `c` on((`c`.`_id` = `p`.`category_id`))) group by `distribution_label`) `supplier_totals` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_in_transactions`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_in_transactions`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_in_transactions` AS select `si`.`_id` AS `_id`,`si`.`variant_id` AS `variant_id`,`pv`.`sku` AS `sku`,`p`.`name` AS `product_name`,`c`.`name` AS `category_name`,`si`.`quantity` AS `quantity`,`si`.`cost_price` AS `cost_price`,`si`.`reference_code` AS `reference_code`,`si`.`supplier` AS `supplier`,`si`.`receiver` AS `receiver`,`si`.`sender` AS `sender`,`si`.`item_details` AS `item_details`,`si`.`occurred_at` AS `occurred_at`,`si`.`metadata` AS `metadata`,`si`.`note` AS `note`,`si`.`created_by` AS `created_by`,`pv`.`stock` AS `current_stock`,`si`.`createdAt` AS `createdAt`,`si`.`updatedAt` AS `updatedAt` from (((`stock_in` `si` left join `product_variants` `pv` on((`pv`.`_id` = `si`.`variant_id`))) left join `products` `p` on((`p`.`_id` = `pv`.`product_id`))) left join `categories` `c` on((`c`.`_id` = `p`.`category_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_out_daily_analytics`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_out_daily_analytics`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_out_daily_analytics` AS select cast(`stock_out`.`occurred_at` as date) AS `transaction_date`,sum(`stock_out`.`quantity`) AS `total_quantity`,count(0) AS `transaction_count` from `stock_out` group by cast(`stock_out`.`occurred_at` as date) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_out_supplier_analytics`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_out_supplier_analytics`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_out_supplier_analytics` AS select `supplier_totals`.`distribution_label` AS `distribution_label`,`supplier_totals`.`quantity` AS `quantity`,sum(`supplier_totals`.`quantity`) OVER ()  AS `total_quantity` from (select coalesce(nullif(`so`.`supplier`,''),nullif(`c`.`name`,''),nullif(`so`.`item_details`,''),`p`.`name`,'Khác') AS `distribution_label`,sum(`so`.`quantity`) AS `quantity` from (((`stock_out` `so` left join `product_variants` `pv` on((`pv`.`_id` = `so`.`variant_id`))) left join `products` `p` on((`p`.`_id` = `pv`.`product_id`))) left join `categories` `c` on((`c`.`_id` = `p`.`category_id`))) group by `distribution_label`) `supplier_totals` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_stock_out_transactions`
--

/*!50001 DROP VIEW IF EXISTS `v_stock_out_transactions`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_stock_out_transactions` AS select `so`.`_id` AS `_id`,`so`.`variant_id` AS `variant_id`,`pv`.`sku` AS `sku`,`p`.`name` AS `product_name`,`c`.`name` AS `category_name`,`so`.`quantity` AS `quantity`,`so`.`reason` AS `reason`,`so`.`reference_order_id` AS `reference_order_id`,`so`.`supplier` AS `supplier`,`so`.`receiver` AS `receiver`,`so`.`sender` AS `sender`,`so`.`item_details` AS `item_details`,`so`.`occurred_at` AS `occurred_at`,`so`.`metadata` AS `metadata`,`so`.`note` AS `note`,`so`.`created_by` AS `created_by`,`pv`.`stock` AS `current_stock`,`so`.`createdAt` AS `createdAt`,`so`.`updatedAt` AS `updatedAt` from (((`stock_out` `so` left join `product_variants` `pv` on((`pv`.`_id` = `so`.`variant_id`))) left join `products` `p` on((`p`.`_id` = `pv`.`product_id`))) left join `categories` `c` on((`c`.`_id` = `p`.`category_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10  2:24:43
