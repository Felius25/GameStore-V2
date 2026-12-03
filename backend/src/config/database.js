/**
 * Configuración del pool de conexiones a la base de datos MySQL.
 * Utiliza `mysql2/promise` para ejecutar consultas asíncronas con async/await
 * y toma las credenciales desde las variables de entorno.
 */

const mysql = require("mysql2/promise");
require("dotenv").config();

// Pool reutilizable de conexiones con soporte SSL para entornos gestionados en la nube
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    ssl: { rejectUnauthorized: false }
});

module.exports = pool;