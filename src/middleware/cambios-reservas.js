const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const turnosPermitidos = ["Mañana", "Tarde", "Noche"];
const estadosPermitidos = ["pendiente", "confirmada"];

// PUT exige todos los campos y valida su contenido por tipo y rango
function validarReemplazoReserva(req, res, next) {
  const datos = req.body;
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return res.status(400).json({ error: "Enviá un objeto JSON válido." });
  }

  const permitidos = ["estudiante", "email", "sala", "fecha", "turno", "personas", "estado"];
  for (const campo of Object.keys(datos)) {
    if (!permitidos.includes(campo)) {
      return res.status(400).json({ error: `El campo ${campo} no está permitido en PUT.` });
    }
  }
// Validar que todos los campos requeridos estén presentes
  const estudiante = typeof datos.estudiante === "string" ? datos.estudiante.trim() : "";
  const email = typeof datos.email === "string" ? datos.email.trim() : "";
  const sala = typeof datos.sala === "string" ? datos.sala.trim() : "";
  const fecha = typeof datos.fecha === "string" ? datos.fecha.trim() : "";
  const turno = typeof datos.turno === "string" ? datos.turno.trim() : "";
  const estado = typeof datos.estado === "string" ? datos.estado.trim() : "";

  const tipoPersonasValido = typeof datos.personas === "number" || (typeof datos.personas === "string" && datos.personas.trim() !== "");
  const personas = tipoPersonasValido ? Number(datos.personas) : NaN;

  const invalido =
    !estudiante || !email.includes("@") || !salasPermitidas.includes(sala) ||
    !fecha || !turnosPermitidos.includes(turno) || !Number.isInteger(personas) ||
    personas < 1 || personas > 6 || !estadosPermitidos.includes(estado);

  if (invalido) {
    return res.status(400).json({ error: "Completá todos los 7 campos con valores válidos." });
  }

  req.reservaValidada = { estudiante, email, sala, fecha, turno, personas, estado };
  next();
}

// PATCH solo permite personas y estado 
function validarActualizacionReserva(req, res, next) {
  const datos = req.body;
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return res.status(400).json({ error: "Enviá un objeto JSON válido." });
  }

  const permitidos = ["personas", "estado"];
  for (const campo of Object.keys(datos)) {
    if (!permitidos.includes(campo)) {
      return res.status(400).json({ error: `Solo se puede modificar personas o estado.` });
    }
  }

  if (datos.personas === undefined && datos.estado === undefined) {
    return res.status(400).json({ error: "Enviá al menos un campo para modificar." });
  }

  const cambios = {};
  if (datos.personas !== undefined) {
    const tipoValido = typeof datos.personas === "number" || (typeof datos.personas === "string" && datos.personas.trim() !== "");
    const num = tipoValido ? Number(datos.personas) : NaN;
    if (!Number.isInteger(num) || num < 1 || num > 6) {
      return res.status(400).json({ error: "personas debe ser un entero entre 1 y 6." });
    }
    cambios.personas = num;
  }

  if (datos.estado !== undefined) {
    if (!estadosPermitidos.includes(datos.estado)) {
      return res.status(400).json({ error: "estado debe ser 'pendiente' o 'confirmada'." });
    }
    cambios.estado = datos.estado;
  }

  req.cambiosValidos = cambios;
  next();
}

module.exports = { validarReemplazoReserva, validarActualizacionReserva };