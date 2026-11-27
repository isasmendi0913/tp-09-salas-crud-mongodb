function crearManejadorErrores() {
  return (error, req, res, next) => {
    if (res.headersSent) return next(error);

    console.error("Solicitud fallida:", res.locals.solicitudId, error.name);

    // ACÁ ESTÁ LA CLAVE: ValidationError y CastError (de Mongoose) van a 400
    const esEntradaInvalida =
      error.name === "ValidationError" ||
      error.name === "CastError" ||
      error.codigo === "ID_INVALIDO" ||
      error.codigo === "ENTRADA_INVALIDA" ||
      error.type === "entity.parse.failed";

    const status = esEntradaInvalida ? 400 : 500;
    let mensaje = esEntradaInvalida
      ? "Revisá los datos enviados. El formato es inválido."
      : "Ocurrió un error interno en el servidor.";

    if (error.codigo === "ID_INVALIDO") {
      mensaje = "El identificador debe tener formato ObjectId válido.";
    }

    if (req.baseUrl.startsWith("/api/") || req.path.startsWith("/api/")) {
      return res.status(status).json({ error: mensaje });
    }

    res.status(status).render("no-encontrado", {
      titulo: "Error",
      mensaje: mensaje,
    });
  };
}

module.exports = { crearManejadorErrores };