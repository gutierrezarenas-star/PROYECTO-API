import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import productosRouter from "./routes/productos.routes.js";
import { db } from "./db.js";

if (!process.env.JWT_SECRET) {
  console.error("Falta JWT_SECRET en el archivo .env");
  process.exit(1);
}

const app = express();

app.disable("x-powered-by");

// CORS abierto para desarrollo: el front-end corre en otro puerto
// (por ejemplo http://localhost:5500) y necesita permiso del navegador.
app.use(cors());

// Límite amplio porque las imágenes de los productos se envían como data URL.
app.use(express.json({ limit: "10mb" }));

// Ruta informativa.
app.get("/", (req, res) => {
  res.status(200).json({
    mensaje: "API StoreManager funcionando.",
    autenticacion: {
      registro: "POST /auth/registro",
      login: "POST /auth/login",
      perfil: "GET /auth/perfil (requiere token)",
    },
    productos: {
      listar: "GET /productos",
      obtener: "GET /productos/:id",
      crear: "POST /productos (requiere token)",
      actualizar: "PUT /productos/:id (requiere token)",
      actualizarParcial: "PATCH /productos/:id (requiere token)",
      eliminar: "DELETE /productos/:id (requiere token y rol admin)",
    },
  });
});

// Rutas de autenticación. Se dejan los dos prefijos para comodidad:
// /auth/login y /login responden igual.
app.use("/auth", authRouter);
app.use("/", authRouter);

// Rutas del recurso productos.
app.use("/productos", productosRouter);

// Ruta no encontrada.
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// Manejador central de errores.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es JSON válido." });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "El cuerpo de la petición es demasiado grande." });
  }

  if (err.code === "ECONNREFUSED") {
    return res.status(503).json({
      error: "No se pudo conectar a MySQL. Verifica que el servidor esté encendido.",
    });
  }

  if (err.code === "ER_ACCESS_DENIED_ERROR") {
    return res.status(500).json({
      error: "Usuario o contraseña de MySQL incorrectos. Revisa el archivo .env.",
    });
  }

  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, async () => {
  console.log(`API escuchando en http://localhost:${PORT}`);

  try {
    await db.query("SELECT 1");
    console.log(`MySQL conectado a la base de datos "${process.env.DB_NAME || "storemanager"}".`);
  } catch (err) {
    console.error("No se pudo conectar a MySQL:", err.message);
  }
});
