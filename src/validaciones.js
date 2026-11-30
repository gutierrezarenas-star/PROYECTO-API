// Utilidades y validaciones compartidas por las rutas.

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parsearId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function normalizarEmail(valor) {
  return String(valor ?? "").trim().toLowerCase();
}

// Devuelve { campo: mensaje } para que el front-end pinte
// cada error debajo del campo que corresponde.
export function validarLogin(body) {
  const errores = {};
  const email = normalizarEmail(body.email);
  const password = body.password;

  if (!email) {
    errores.email = "El correo electrónico es obligatorio.";
  } else if (!CORREO_VALIDO.test(email)) {
    errores.email = "Escribe un correo electrónico válido.";
  }

  if (typeof password !== "string" || password === "") {
    errores.password = "La contraseña es obligatoria.";
  }

  return errores;
}

export function validarRegistro(body) {
  const errores = {};
  const nombre = String(body.nombre ?? "").trim();
  const email = normalizarEmail(body.email);
  const password = body.password;

  if (!nombre) {
    errores.nombre = "El nombre es obligatorio.";
  } else if (nombre.length > 100) {
    errores.nombre = "El nombre no puede superar los 100 caracteres.";
  }

  if (!email) {
    errores.email = "El correo electrónico es obligatorio.";
  } else if (!CORREO_VALIDO.test(email)) {
    errores.email = "Escribe un correo electrónico válido.";
  } else if (email.length > 100) {
    errores.email = "El correo no puede superar los 100 caracteres.";
  }

  if (typeof password !== "string" || password === "") {
    errores.password = "La contraseña es obligatoria.";
  } else if (password.length < 6) {
    errores.password = "La contraseña debe tener al menos 6 caracteres.";
  } else if (password.length > 72) {
    errores.password = "La contraseña no puede superar los 72 caracteres.";
  }

  return errores;
}

export function responder400(res, errores) {
  return res.status(400).json({
    error: "Datos inválidos.",
    errores,
  });
}

export function responderErrorCampo(res, estado, campo, mensaje) {
  return res.status(estado).json({
    error: "Datos inválidos.",
    errores: { [campo]: mensaje },
  });
}

// ---------- Productos ----------

const CAMPOS_PRODUCTO = [
  "codigo",
  "nombre",
  "categoria",
  "precio",
  "stock",
  "descripcion",
  "imagen",
];

export function camposProductoEnviados(body) {
  return CAMPOS_PRODUCTO.filter((campo) => body[campo] !== undefined);
}

// Valida los campos del producto. Con `parcial = true` (PATCH) solo revisa
// los campos que llegaron en el cuerpo.
export function validarProducto(body, parcial = false) {
  const errores = {};
  const tiene = (campo) => body[campo] !== undefined;

  if (!parcial || tiene("codigo")) {
    const codigo = String(body.codigo ?? "").trim();
    if (!codigo) {
      errores.codigo = "El código es obligatorio.";
    } else if (codigo.length > 50) {
      errores.codigo = "El código no puede superar los 50 caracteres.";
    }
  }

  if (!parcial || tiene("nombre")) {
    const nombre = String(body.nombre ?? "").trim();
    if (!nombre) {
      errores.nombre = "El nombre es obligatorio.";
    } else if (nombre.length > 150) {
      errores.nombre = "El nombre no puede superar los 150 caracteres.";
    }
  }

  if (!parcial || tiene("categoria")) {
    const categoria = String(body.categoria ?? "").trim();
    if (!categoria) {
      errores.categoria = "La categoría es obligatoria.";
    } else if (categoria.length > 80) {
      errores.categoria = "La categoría no puede superar los 80 caracteres.";
    }
  }

  if (!parcial || tiene("precio")) {
    const precio =
      typeof body.precio === "string" ? Number(body.precio) : body.precio;

    if (typeof precio !== "number" || !Number.isFinite(precio) || precio <= 0) {
      errores.precio = "El precio debe ser un número mayor que 0.";
    }
  }

  if (!parcial || tiene("stock")) {
    const stock =
      typeof body.stock === "string" ? Number(body.stock) : body.stock;

    if (!Number.isInteger(stock) || stock < 0) {
      errores.stock = "El stock debe ser un número entero mayor o igual a 0.";
    }
  }

  if (tiene("descripcion") && body.descripcion !== null) {
    if (typeof body.descripcion !== "string") {
      errores.descripcion = "La descripción debe ser texto.";
    } else if (body.descripcion.length > 2000) {
      errores.descripcion = "La descripción no puede superar los 2000 caracteres.";
    }
  }

  if (tiene("imagen") && body.imagen !== null) {
    if (typeof body.imagen !== "string") {
      errores.imagen = "La imagen debe ser una cadena de texto.";
    } else if (body.imagen.length > 8_000_000) {
      errores.imagen = "La imagen es demasiado grande.";
    }
  }

  return errores;
}

// Deja los datos listos para guardar: textos sin espacios sobrantes y
// números convertidos. En modo parcial solo incluye los campos enviados.
export function normalizarProducto(body, parcial = false) {
  const datos = {};
  const asignar = (campo, transformar) => {
    if (!parcial || body[campo] !== undefined) {
      datos[campo] = transformar(body[campo]);
    }
  };

  asignar("codigo", (valor) => String(valor).trim());
  asignar("nombre", (valor) => String(valor).trim());
  asignar("categoria", (valor) => String(valor).trim());
  asignar("precio", (valor) => Number(valor));
  asignar("stock", (valor) => Number(valor));
  asignar("descripcion", (valor) =>
    valor === undefined || valor === null ? null : String(valor).trim()
  );
  asignar("imagen", (valor) =>
    valor === undefined || valor === null ? null : String(valor)
  );

  return datos;
}

// MySQL devuelve DECIMAL como texto; se convierte a número para la API.
export function formatearProducto(fila) {
  return {
    id: Number(fila.id),
    codigo: fila.codigo,
    nombre: fila.nombre,
    categoria: fila.categoria,
    precio: Number(fila.precio),
    stock: Number(fila.stock),
    descripcion: fila.descripcion ?? "",
    imagen: fila.imagen ?? "",
  };
}

// Envuelve handlers async para que Express reciba los errores con next().
export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
