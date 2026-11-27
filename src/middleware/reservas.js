const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

function validarReserva(req, res, next) {
  const valores = req.body ?? {};
  const estudiante = typeof valores.estudiante === "string" ? valores.estudiante.trim() : "";
  const email = typeof valores.email === "string" ? valores.email.trim() : "";
  const sala = typeof valores.sala === "string" ? valores.sala.trim() : "";
  const fecha = typeof valores.fecha === "string" ? valores.fecha.trim() : "";
  const turno = typeof valores.turno === "string" ? valores.turno.trim() : "";
  
  const tipoPersonasValido = typeof valores.personas === "number" || (typeof valores.personas === "string" && valores.personas.trim() !== "");
  const personas = tipoPersonasValido ? Number(valores.personas) : NaN;

  const invalido =
    !estudiante || !email.includes("@") || !salasPermitidas.includes(sala) ||
    !fecha || !turnosPermitidos.includes(turno) || !Number.isInteger(personas) ||
    personas < 1 || personas > 6;

  if (invalido) {
    if (req.baseUrl.includes("/api")) {
      return res.status(400).json({ error: "Completá todos los campos con valores válidos." });
    }
    return res.status(400).render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: "Completá todos los campos con valores válidos.",
      valores,
      salasPermitidas,
      turnosPermitidos,
    });
  }

  req.reservaValidada = { estudiante, email, sala, fecha, turno, personas };
  next();
}

module.exports = { prepararAreaReservas, validarReserva };