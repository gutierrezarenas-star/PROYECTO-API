-- Base de datos del proyecto StoreManager.
-- Ejecutar desde phpMyAdmin o con:
--   mysql --default-character-set=utf8mb4 -u root < sql/database.sql
-- La contraseña del usuario de ejemplo es: Admin123*

CREATE DATABASE IF NOT EXISTS storemanager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE storemanager;

-- Evita que los acentos se guarden con doble codificación al importar.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(150) NOT NULL,
  categoria VARCHAR(80) NOT NULL,
  precio DECIMAL(12,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  descripcion TEXT NULL,
  imagen LONGTEXT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Usuario de prueba para poder iniciar sesión.
-- El hash corresponde a la contraseña Admin123* (bcrypt, 10 rondas).
INSERT INTO usuarios (nombre, email, password, rol)
SELECT 'Administrador', 'admin@storemanager.com',
       '$2b$10$.GENh3ro0ke7IeuQGRH3GOjvxAMkBd8GJKkzne1A9XhwxD7O.lcf2',
       'admin'
WHERE NOT EXISTS (
  SELECT 1 FROM usuarios WHERE email = 'admin@storemanager.com'
);

-- Productos de ejemplo para ver el inventario desde el primer arranque.
INSERT INTO productos (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'PROD-001', 'Café molido', 'Granos', 18000.00, 12, 'Café de origen colombiano.'
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE codigo = 'PROD-001');

INSERT INTO productos (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'PROD-002', 'Leche entera', 'Lácteos', 4200.00, 25, 'Leche entera en bolsa de 1 litro.'
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE codigo = 'PROD-002');

INSERT INTO productos (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'PROD-003', 'Arroz blanco', 'Despensa', 3500.00, 8, 'Arroz blanco por libra.'
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE codigo = 'PROD-003');

INSERT INTO productos (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'PROD-004', 'Jugo de naranja', 'Bebidas', 5500.00, 6, 'Jugo natural de naranja.'
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE codigo = 'PROD-004');
