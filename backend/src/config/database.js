/**
 * Configuración del pool de conexiones a la base de datos MySQL.
 * Utiliza `mysql2/promise` para ejecutar consultas asíncronas con async/await
 * y toma las credenciales desde las variables de entorno.
 */

const mysql = require("mysql2/promise");
require("dotenv").config();

// Detecta si la base de datos es local para desactivar SSL automáticamente en desarrollo
// y mantenerlo activo en producción (o forzarlo manualmente con DB_SSL=true/false)
const isLocalDb = ["localhost", "127.0.0.1"].includes(process.env.DB_HOST);
const useSsl = process.env.DB_SSL
    ? process.env.DB_SSL === "true"
    : !isLocalDb;

// Pool reutilizable de conexiones con soporte SSL condicional para entornos en la nube
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {})
});

module.exports = pool;