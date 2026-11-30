import { Router } from "express";
import { db } from "../db.js";
import {
  soloAdmin,
  verificarToken,
} from "../middlewares/auth.middleware.js";
import {
  asyncHandler,
  camposProductoEnviados,
  formatearProducto,
  normalizarProducto,
  parsearId,
  responder400,
  responderErrorCampo,
  validarProducto,
} from "../validaciones.js";

const router = Router();

const CAMPOS_SELECT =
  "id, codigo, nombre, categoria, precio, stock, descripcion, imagen";

async function buscarPorId(id) {
  const [filas] = await db.execute(
    `SELECT ${CAMPOS_SELECT} FROM productos WHERE id = ?`,
    [id]
  );

  return filas.length > 0 ? formatearProducto(filas[0]) : null;
}

async function codigoDuplicado(codigo, idExcluido = null) {
  const [filas] = idExcluido
    ? await db.execute(
        "SELECT id FROM productos WHERE codigo = ? AND id <> ?",
        [codigo, idExcluido]
      )
    : await db.execute("SELECT id FROM productos WHERE codigo = ?", [codigo]);

  return filas.length > 0;
}

// GET /productos
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const [filas] = await db.execute(
      `SELECT ${CAMPOS_SELECT} FROM productos ORDER BY id`
    );

    res.status(200).json(filas.map(formatearProducto));
  })
);

// GET /productos/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);

    if (id === null) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const producto = await buscarPorId(id);

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    res.status(200).json(producto);
  })
);

// POST /productos (requiere token)
router.post(
  "/",
  verificarToken,
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const errores = validarProducto(body);

    if (Object.keys(errores).length > 0) {
      return responder400(res, errores);
    }

    const datos = normalizarProducto(body);

    if (await codigoDuplicado(datos.codigo)) {
      return responderErrorCampo(
        res,
        400,
        "codigo",
        "Ya existe un producto con ese código."
      );
    }

    let resultado;
    try {
      [resultado] = await db.execute(
        `INSERT INTO productos
          (codigo, nombre, categoria, precio, stock, descripcion, imagen)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          datos.codigo,
          datos.nombre,
          datos.categoria,
          datos.precio,
          datos.stock,
          datos.descripcion,
          datos.imagen,
        ]
      );
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return responderErrorCampo(
          res,
          400,
          "codigo",
          "Ya existe un producto con ese código."
        );
      }
      throw err;
    }

    res.status(201).json(await buscarPorId(resultado.insertId));
  })
);

// PUT /productos/:id (requiere token)
router.put(
  "/:id",
  verificarToken,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);

    if (id === null) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const body = req.body ?? {};
    const errores = validarProducto(body);

    if (Object.keys(errores).length > 0) {
      return responder400(res, errores);
    }

    const actual = await buscarPorId(id);

    if (!actual) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const datos = normalizarProducto(body);

    if (await codigoDuplicado(datos.codigo, id)) {
      return responderErrorCampo(
        res,
        400,
        "codigo",
        "Ya existe un producto con ese código."
      );
    }

    try {
      await db.execute(
        `UPDATE productos
         SET codigo = ?, nombre = ?, categoria = ?, precio = ?, stock = ?,
             descripcion = ?, imagen = ?
         WHERE id = ?`,
        [
          datos.codigo,
          datos.nombre,
          datos.categoria,
          datos.precio,
          datos.stock,
          datos.descripcion,
          datos.imagen,
          id,
        ]
      );
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return responderErrorCampo(
          res,
          400,
          "codigo",
          "Ya existe un producto con ese código."
        );
      }
      throw err;
    }

    res.status(200).json(await buscarPorId(id));
  })
);

// PATCH /productos/:id (requiere token; actualiza solo los campos enviados)
router.patch(
  "/:id",
  verificarToken,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);

    if (id === null) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const body = req.body ?? {};
    const enviados = camposProductoEnviados(body);

    if (enviados.length === 0) {
      return responder400(res, {
        general: "Envía al menos un campo para actualizar.",
      });
    }

    const errores = validarProducto(body, true);

    if (Object.keys(errores).length > 0) {
      return responder400(res, errores);
    }

    const actual = await buscarPorId(id);

    if (!actual) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const datos = normalizarProducto(body, true);

    if (
      datos.codigo !== undefined &&
      (await codigoDuplicado(datos.codigo, id))
    ) {
      return responderErrorCampo(
        res,
        400,
        "codigo",
        "Ya existe un producto con ese código."
      );
    }

    const campos = [];
    const valores = [];

    for (const [campo, valor] of Object.entries(datos)) {
      campos.push(`${campo} = ?`);
      valores.push(valor);
    }

    valores.push(id);

    try {
      await db.execute(
        `UPDATE productos SET ${campos.join(", ")} WHERE id = ?`,
        valores
      );
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return responderErrorCampo(
          res,
          400,
          "codigo",
          "Ya existe un producto con ese código."
        );
      }
      throw err;
    }

    res.status(200).json(await buscarPorId(id));
  })
);

// DELETE /productos/:id (requiere token y rol admin)
router.delete(
  "/:id",
  verificarToken,
  soloAdmin,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);

    if (id === null) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const [resultado] = await db.execute(
      "DELETE FROM productos WHERE id = ?",
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    res.status(204).send();
  })
);

export default router;
