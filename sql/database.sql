-- Base de datos del proyecto StoreManager.
-- Ejecutar desde phpMyAdmin o con:
--   mysql -u root < sql/database.sql
-- La contraseña del usuario de ejemplo es: Admin123*

CREATE DATABASE IF NOT EXISTS storemanager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE storemanager;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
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
