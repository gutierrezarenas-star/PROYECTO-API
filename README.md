# StoreManager API

API REST del proyecto **StoreManager**, hecha con Node.js, Express y MySQL.
En esta primera parte están funcionando el **registro**, el **login** y la
**consulta del perfil** con token JWT.

- **Repositorio del front-end:** https://github.com/gutierrezarenas-star/PROYECTO-WEB

## Requisitos

- Node.js 18 o superior.
- MySQL o MariaDB encendido.
- npm.

## Puesta en marcha

1. Entra a la carpeta del proyecto:

   ```bash
   cd PROYECTO-API
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Crea la base de datos. Puedes importar `sql/database.sql` desde phpMyAdmin
   o ejecutarlo desde la terminal:

   ```bash
   mysql -u root < sql/database.sql
   ```

   Si tu usuario de MySQL tiene contraseña, agrega `-p`.

4. Copia `.env.example` como `.env` y completa tus datos:

   ```env
   PORT=3001
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=storemanager
   JWT_SECRET=una_frase_larga_y_secreta
   JWT_EXPIRES_IN=2h
   ```

   El archivo `.env` no se sube al repositorio.

5. Enciende la API:

   ```bash
   npm run dev
   ```

   Debe aparecer:

   ```text
   API escuchando en http://localhost:3001
   MySQL conectado a la base de datos "storemanager".
   ```

## Usuario de prueba

El script SQL crea este usuario:

- **Correo:** `admin@storemanager.com`
- **Contraseña:** `Admin123*`
- **Rol:** `admin`

También puedes crear usuarios con `POST /auth/registro`.

## Endpoints

| Método | Ruta | Descripción | Código correcto |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Registra un usuario (contraseña cifrada con bcrypt) | 201 |
| POST | `/auth/login` | Inicia sesión y entrega un token JWT | 200 |
| GET | `/auth/perfil` | Devuelve el usuario del token (requiere `Authorization`) | 200 |

También responden sin el prefijo `/auth`: `/registro`, `/login` y `/perfil`.

### Ejemplo de login

```http
POST http://localhost:3001/auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@storemanager.com",
  "password": "Admin123*"
}
```

Respuesta `200`:

```json
{
  "mensaje": "Inicio de sesión exitoso.",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": {
    "id": 1,
    "nombre": "Administrador",
    "email": "admin@storemanager.com",
    "rol": "admin"
  }
}
```

### Errores por campo

Si los datos están mal, la API responde `400` con un mensaje por cada campo:

```json
{
  "error": "Datos inválidos.",
  "errores": {
    "email": "Escribe un correo electrónico válido.",
    "password": "La contraseña es obligatoria."
  }
}
```

Credenciales incorrectas responden `401`:

```json
{
  "error": "Correo o contraseña incorrectos."
}
```

## Estructura

```text
PROYECTO-API/
├── sql/
│   └── database.sql
├── src/
│   ├── middlewares/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   └── auth.routes.js
│   ├── db.js
│   ├── server.js
│   └── validaciones.js
├── postman/
│   └── StoreManager-Auth.postman_collection.json
├── .env.example
├── .gitignore
└── package.json
```

## Notas

- Las contraseñas se guardan con hash bcrypt, nunca en texto plano.
- El middleware `verificarToken` consulta el usuario en MySQL en cada petición,
  así que el rol siempre es el actual de la base de datos y no el que traía el
  token cuando se creó.
- CORS está habilitado para que el front-end pueda consumir la API desde otro
  puerto.
- Para el siguiente paso faltan los 6 endpoints del recurso (productos) y la
  conexión de las pantallas del CRUD.
