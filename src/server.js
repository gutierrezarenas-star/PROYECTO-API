import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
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

app.use(express.json());

// Ruta informativa.
app.get("/", (req, res) => {
  res.status(200).json({
    mensaje: "API StoreManager funcionando.",
    autenticacion: {
      registro: "POST /auth/registro",
      login: "POST /auth/login",
      perfil: "GET /auth/perfil (requiere token)",
    },
  });
});

// Rutas de autenticación. Se dejan los dos prefijos para comodidad:
// /auth/login y /login responden igual.
app.use("/auth", authRouter);
app.use("/", authRouter);

// Ruta no encontrada.
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// Manejador central de errores.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es JSON válido." });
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
