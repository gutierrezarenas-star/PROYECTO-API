import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import {
  asyncHandler,
  normalizarEmail,
  responder400,
  responderErrorCampo,
  validarLogin,
  validarRegistro,
} from "../validaciones.js";

const router = Router();

// POST /auth/registro (también disponible como /registro)
router.post(
  "/registro",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errores = validarRegistro(body);

    if (Object.keys(errores).length > 0) {
      return responder400(res, errores);
    }

    const nombre = String(body.nombre).trim();
    const email = normalizarEmail(body.email);
    const password = body.password;

    const [existentes] = await db.execute(
      "SELECT id FROM usuarios WHERE email = ?",
      [email]
    );

    if (existentes.length > 0) {
      return responderErrorCampo(
        res,
        400,
        "email",
        "Ya existe una cuenta con este correo electrónico."
      );
    }

    const hash = await bcrypt.hash(password, 10);

    let resultado;
    try {
      [resultado] = await db.execute(
        "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
        [nombre, email, hash, "usuario"]
      );
    } catch (err) {
      // Por si dos registros con el mismo correo llegan al mismo tiempo.
      if (err.code === "ER_DUP_ENTRY") {
        return responderErrorCampo(
          res,
          400,
          "email",
          "Ya existe una cuenta con este correo electrónico."
        );
      }
      throw err;
    }

    res.status(201).json({
      mensaje: "Usuario registrado correctamente.",
      usuario: {
        id: resultado.insertId,
        nombre,
        email,
        rol: "usuario",
      },
    });
  })
);

// POST /auth/login (también disponible como /login)
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errores = validarLogin(body);

    if (Object.keys(errores).length > 0) {
      return responder400(res, errores);
    }

    const email = normalizarEmail(body.email);
    const password = body.password;

    const [filas] = await db.execute(
      "SELECT id, nombre, email, password, rol FROM usuarios WHERE email = ?",
      [email]
    );

    const usuario = filas[0];
    const claveCorrecta = usuario
      ? await bcrypt.compare(password, usuario.password)
      : false;

    // El mismo mensaje si el correo no existe o si la contraseña está mal.
    if (!usuario || !claveCorrecta) {
      return res.status(401).json({
        error: "Correo o contraseña incorrectos.",
      });
    }

    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
    );

    res.status(200).json({
      mensaje: "Inicio de sesión exitoso.",
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  })
);

// GET /auth/perfil (también disponible como /perfil)
// Sirve para comprobar que el token sigue siendo válido.
router.get("/perfil", verificarToken, (req, res) => {
  res.status(200).json({ usuario: req.usuario });
});

export default router;
