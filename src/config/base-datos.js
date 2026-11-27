// Configuración de la base de datos en MongoDB usando Mongoose
const mongoose = require("mongoose");
const dns = require("node:dns");
const { leerUriMongo } = require("./entorno");

dns.setServers(["8.8.8.8", "1.1.1.1"]); // Configura los servidores DNS para resolver nombres de dominio

async function conectarBaseDatos() {
  await mongoose.connect(leerUriMongo(), { serverSelectionTimeoutMS: 5000 }); 
}

async function desconectarBaseDatos() {
  await mongoose.disconnect();
}

module.exports = { conectarBaseDatos, desconectarBaseDatos };