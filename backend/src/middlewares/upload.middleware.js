const cloudinary = require('cloudinary');
const CloudinaryStorage = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary,
  folder: "uploads",
  allowedFormats: ["jpg", "png", "jpeg", "webp"],
  transformation: [{ quality: "auto", fetch_format: "auto" }],
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname.split(".")[0]);
  }
});
const upload = multer({ storage: storage });

module.exports =
upload;