import jwt from "jsonwebtoken";
import { db } from "../db.js";
import { asyncHandler } from "../validaciones.js";

// Middleware: exige un token válido y consulta el usuario real en MySQL.
// Así el rol no se toma del token: si en la base de datos se lo cambian,
// la siguiente petición ya usa el rol actualizado.
export const verificarToken = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token requerido." });
  }

  let datosToken;
  try {
    datosToken = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Token inválido o vencido." });
  }

  const [filas] = await db.execute(
    "SELECT id, nombre, email, rol FROM usuarios WHERE id = ?",
    [datosToken.id]
  );

  if (filas.length === 0) {
    return res.status(401).json({ error: "El usuario del token ya no existe." });
  }

  req.usuario = filas[0];
  next();
});

// Exige que el usuario consultado en MySQL tenga rol de administrador.
export function soloAdmin(req, res, next) {
  if (req.usuario?.rol !== "admin") {
    return res.status(403).json({ error: "Solo un administrador puede hacer esto." });
  }

  next();
}
