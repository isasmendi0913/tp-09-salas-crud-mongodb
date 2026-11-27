const mongoose = require("mongoose");
const { Reserva } = require("../modelos/reserva");

function representarReserva(doc) {
  return {
    id: doc._id.toString(),
    estudiante: doc.estudiante,
    email: doc.email,
    sala: doc.sala,
    fecha: doc.fecha,
    turno: doc.turno,
    personas: doc.personas,
    estado: doc.estado,
  };
}

function comprobarId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Identificador con formato inválido.");
    error.codigo = "ID_INVALIDO";
    throw error;
  }
}
function crearServicioReservasMongo() {
  async function listar(sala) {
    const filtro = {};
    if (sala !== undefined) {
      if (Array.isArray(sala) || typeof sala !== "string" || !sala.trim()) {
        const error = new Error("El filtro de sala es inválido.");
        error.codigo = "ENTRADA_INVALIDA";
        throw error;
      }
      filtro.sala = sala.trim();
    }
    const docs = await Reserva.find(filtro).lean();
    return docs.map(representarReserva);
  }

  async function obtenerPorId(id) {
    comprobarId(id);
    const doc = await Reserva.findById(id).lean();
    return doc ? representarReserva(doc) : null;
  }

  async function crear(datos) {
    const doc = await Reserva.create({
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
    });
    return representarReserva(doc);
  }

  async function reemplazar(id, datos) {
    comprobarId(id);
    const reemplazo = {
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
      estado: datos.estado,
    };
    const doc = await Reserva.findOneAndReplace({ _id: id }, reemplazo, {
      runValidators: true,
      returnDocument: "after",
      upsert: false,
    });
    return doc ? representarReserva(doc) : null;
  }

  async function actualizar(id, datos) {
    comprobarId(id);
    const cambios = {};
    for (const campo of ["personas", "estado"]) {
      if (Object.hasOwn(datos, campo)) {
        cambios[campo] = datos[campo];
      }
    }
    if (Object.keys(cambios).length === 0) {
      const error = new Error("No se enviaron cambios válidos.");
      error.codigo = "ENTRADA_INVALIDA";
      throw error;
    }
    const doc = await Reserva.findOneAndUpdate(
      { _id: id },
      { $set: cambios },
      { runValidators: true, returnDocument: "after", upsert: false }
    );
    return doc ? representarReserva(doc) : null;
  }

  async function eliminar(id) {
    comprobarId(id);
    const resultado = await Reserva.deleteOne({ _id: id });
    return resultado.deletedCount === 1;
  }

  async function contar() {
    return await Reserva.countDocuments();
  }

  // se exportan todas las funciones del servicio para que puedan ser usadas en otros módulos
  return { listar, obtenerPorId, crear, reemplazar, actualizar, eliminar, contar };
}

// No te olvides de exportar la fábrica al final
module.exports = { crearServicioReservasMongo };