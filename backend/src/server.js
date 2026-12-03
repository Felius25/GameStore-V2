/**
 * Punto de entrada del servidor backend de GameStore-V2.
 * Importa la instancia configurada de Express e inicia la escucha de peticiones HTTP.
 */

const app = require("./app");

// Puerto de escucha tomado de las variables de entorno o 10000 por defecto
const PORT = process.env.PORT || 10000;

// Inicia el servidor HTTP en el puerto configurado
app.listen(PORT, () => {
    console.log(
        `Servidor ejecutándose en puerto ${PORT}`
    );
});