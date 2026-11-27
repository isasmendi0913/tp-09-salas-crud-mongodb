const { leerConfiguracion } = require("./config/entorno");
const { conectarBaseDatos, desconectarBaseDatos } = require("./config/base-datos");
const { crearServicioReservasMongo } = require("./servicios/reservas-mongo");
const { crearApp } = require("./app");

async function main() {
  const { puerto, formatoRegistro } = leerConfiguracion();

  try {
    // 1. Conectar antes de arrancar
    await conectarBaseDatos();
    console.log("Conexión con MongoDB establecida.");

    const servicioReservas = crearServicioReservasMongo();
    const app = crearApp({ servicioReservas, formatoRegistro });

    const server = app.listen(puerto, () => {
      console.log(`Aplicación disponible en http://localhost:${puerto}`);
    });

    const cerrar = async () => {
      console.log("\nCerrando servidor y base de datos...");
      server.close(async () => {
        await desconectarBaseDatos();
        process.exit(0);
      });
    };

    process.on("SIGINT", cerrar);
    process.on("SIGTERM", cerrar);
  } catch (error) {
    console.error("No se pudo iniciar la aplicación:", error.message);
    // CIERRE AL FALLAR: si algo explota acá, nos aseguramos de desconectar
    await desconectarBaseDatos().catch(() => {});
    process.exitCode = 1;
  }
}

main();