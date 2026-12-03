/**
 * Middleware de carga de archivos multimedia hacia Cloudinary.
 * Configura `multer` junto con `multer-storage-cloudinary` para recibir imágenes
 * en peticiones multipart/form-data y almacenarlas optimizadas en la nube.
 */

const cloudinary = require('cloudinary');
const CloudinaryStorage = require('multer-storage-cloudinary');
const multer = require('multer');

// Credenciales de acceso a la cuenta de Cloudinary desde variables de entorno
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configuración del almacenamiento remoto: carpeta destino, formatos permitidos,
// optimización automática y generación de nombre único con marca de tiempo
const storage = new CloudinaryStorage({
  cloudinary,
  folder: "uploads",
  allowedFormats: ["jpg", "png", "jpeg", "webp"],
  transformation: [{ quality: "auto", fetch_format: "auto" }],
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname.split(".")[0]);
  }
});

// Instancia de Multer lista para usarse en rutas que reciban imágenes
const upload = multer({ storage: storage });

module.exports =
upload;