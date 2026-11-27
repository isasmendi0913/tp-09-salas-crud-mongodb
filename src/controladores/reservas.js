function crearControladorReservas(servicio) {
  async function listar(req, res) {
    const reservas = await servicio.listar();
    res.render("reservas/lista", { titulo: "Reservas de salas", reservas });
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: null,
      valores: {},
      salasPermitidas: ["Sala Norte", "Sala Sur", "Sala Multimedia"],
      turnosPermitidos: ["Mañana", "Tarde", "Noche"],
    });
  }

  async function mostrarDetalle(req, res) {
    const reserva = await servicio.obtenerPorId(req.params.id);
    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
      });
    }
    res.render("reservas/detalle", { titulo: `Reserva de ${reserva.estudiante}`, reserva });
  }

  async function crear(req, res) {
    await servicio.crear(req.reservaValidada);
    res.redirect("/reservas");
  }

  async function mostrarEstado(req, res) {
    const cantidad = await servicio.contar();
    res.json({ servicio: "activo", reservas: cantidad, solicitudId: res.locals.solicitudId });
  }

  async function listarApi(req, res) {
    const reservas = await servicio.listar(req.query.sala);
    res.json(reservas);
  }

  async function obtenerApi(req, res) {
    const reserva = await servicio.obtenerPorId(req.params.id);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada." });
    }
    res.json(reserva);
  }

  async function crearApi(req, res) {
    const reserva = await servicio.crear(req.reservaValidada);
    res.location(`/api/reservas/${reserva.id}`).status(201).json(reserva);
  }

  
  async function reemplazarApi(req, res) {
    const reserva = await servicio.reemplazar(req.params.id, req.reservaValidada);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada para reemplazar." });
    }
    res.json(reserva);
  }

  async function actualizarApi(req, res) {
    const reserva = await servicio.actualizar(req.params.id, req.cambiosValidos);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada para actualizar." });
    }
    res.json(reserva);
  }

  async function eliminarApi(req, res) {
    const eliminado = await servicio.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ error: "Reserva no encontrada para eliminar." });
    }
    res.status(204).end();
  }

  // devuelve un objeto con todos los métodos del controlador, para poder exportarlos y usarlos en el router
  return {
    listar, mostrarFormulario, mostrarDetalle, crear, mostrarEstado,
    listarApi, obtenerApi, crearApi,
    reemplazarApi, actualizarApi, eliminarApi
  };
}

module.exports = { crearControladorReservas };