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

// Envuelve handlers async para que Express reciba los errores con next().
export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
