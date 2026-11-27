# Trabajo práctico 09 - CRUD de reservas de salas

## Punto de partida y nombre de la copia

Copia funcional del TP08 (`tp-08-salas-http-mongodb`), renombrada a `tp-09-salas-crud-mongodb`. Se conserva la estructura de capas y se implementan las operaciones de actualización (PUT, PATCH) y eliminación (DELETE) sobre MongoDB.

## Versiones utilizadas

- Node.js 22.13 o superior
- Express 5.1.0
- EJS 3.1.10
- express-ejs-layouts 2.5.1
- Mongoose 9.10.3
- Morgan 1.10.0

## Entorno y Base de Datos

- MongoDB Atlas Free (M0)
- Base: `reservas_salas_u9`
- Colección: `reservas`
- Variables de entorno: `PORT`, `NODE_ENV`, `MONGODB_URI`.
- Se utiliza `dns.setServers(["8.8.8.8", "1.1.1.1"])` en `src/config/base-datos.js` para evitar fallos SRV.

## Instalación y ejecución

```bash
npm install
npm start

Estructura por capas
src/modelos/: Esquema con los 7 campos y estado por defecto en "pendiente".

src/servicios/: Lógica asíncrona de DB (listar, crear, reemplazar, actualizar, eliminar).

src/controladores/: Maneja req/res tanto para HTML como para API JSON.

src/rutas/: Separadas en HTML y API.

src/middleware/: Validación de entrada (creación, PUT, PATCH) y manejo centralizado de errores.

Contrato HTTP (API JSON)
Método	Ruta	Body / Regla	Respuesta
GET	/api/reservas	None	200, arreglo de reservas
GET	/api/reservas/:id	None	200 recurso / 400 ID inválido / 404 inexistente
POST	/api/reservas	6 campos (sin estado ni _id)	201 Created + Header Location
PUT	/api/reservas/:id	Los 7 campos (incluye estado)	200 OK, recurso reemplazado
PATCH	/api/reservas/:id	Solo personas y/o estado	200 OK, campos parciales actualizados
DELETE	/api/reservas/:id	None	204 No Content (borrado físico)
Ejemplo de PUT válido
json
{
  "estudiante": "Prueba TP09 Modificado",
  "email": "tp09@test.com",
  "sala": "Sala Sur",
  "fecha": "2026-11-10",
  "turno": "Tarde",
  "personas": 4,
  "estado": "confirmada"
}
Matriz de pruebas observadas (Postman)
Se registraron los siguientes resultados reales tras iniciar el servidor y probar los endpoints:

Caso	Solicitud	Resultado Observado
Creación válida	POST /api/reservas	201 Created. ID generado, estado: "pendiente".
Reemplazo completo	PUT /api/reservas/:id	200 OK. Devuelve el mismo ID con los 7 campos modificados (Sala Sur, 4 personas, confirmada).
Actualización parcial	PATCH /api/reservas/:id con {"personas": 3}	200 OK. Modifica personas a 3, conserva el resto de los campos (Sala Sur, confirmada).
Eliminación válida	DELETE /api/reservas/:id	204 No Content (Body vacío).
Consulta post-eliminación	GET /api/reservas/:id (ID eliminado)	404 Not Found. {"error": "Reserva no encontrada."}
ID inválido	PATCH /api/reservas/1	400 Bad Request. {"error": "El identificador debe tener formato ObjectId válido."}
Campo no permitido en PATCH	PATCH /api/reservas/:id con {"nombre": "Hola"}	400 Bad Request. {"error": "Solo se puede modificar personas o estado."}
PUT incompleto	PUT /api/reservas/:id (faltando campos)	400 Bad Request.
PATCH vacío	PATCH /api/reservas/:id con {}	400 Bad Request.
Evidencia de persistencia y reinicio
Se modificó una reserva usando PATCH y se anotó su ID.

Se detuvo el servidor con Ctrl+C y se volvió a iniciar con npm start.

Se consultó GET /api/reservas/:id y el recurso devolvió los datos modificados, confirmando que la persistencia funciona sobre MongoDB Atlas y no en memoria.

Se verificó que el endpoint /estado refleja la cantidad actual de documentos consultando la base de datos.

Comparación con el TP08
Nuevas funcionalidades: Se agregaron los métodos PUT (reemplazo) y PATCH (actualización parcial), además de DELETE (eliminación física).

Separación de validaciones: Se creó un nuevo middleware (cambios-reservas.js) para validar los cuerpos de PUT y PATCH, manteniendo la validación del POST original.

Borrado físico: El DELETE retira el documento de MongoDB, respondiendo 204. Esto es distinto de modificar estado a confirmada o pendiente, que conserva el registro.

Manejo de errores: El middleware de errores diferencia correctamente las validaciones del modelo y los IDs inválidos (400), de los fallos inesperados del servidor (500).

DELETE /api/reservas/6b090dc6fd984ae5f5d29cf6 204 63.498 ms - -
[BIB-0006] DELETE /api/reservas/6b090dc6fd984ae5f5d29cf6 204 73.38 ms
GET /api/reservas/6b090dc6fd984ae5f5d29cf6 404 69.358 ms - 34
[BIB-0007] GET /api/reservas/6b090dc6fd984ae5f5d29cf6 404 72.65 ms
Solicitud fallida: BIB-0008 Error
PATCH /api/reservas/1 400 1.988 ms - 65
[BIB-0008] PATCH /api/reservas/1 400 2.63 ms
GET /api/reservas/ 200 67.897 ms - 1197
[BIB-0009] GET /api/reservas/ 200 68.94 ms
PATCH /api/reservas/6ad59feb55b78016e21bec83 400 1.178 ms - 54
[BIB-0010] PATCH /api/reservas/6ad59feb55b78016e21bec83 400 7.09 ms