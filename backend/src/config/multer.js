const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Evita colisão de nomes gerando um hash único + extensão original
    const fileHash = crypto.randomBytes(10).toString('hex');
    const fileName = `${fileHash}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, fileName);
  }
});

const fileFilter = (req, file, cb) => {
  // Valida extensão de arquivos (apenas PNG, JPG, JPEG)
  const allowedMimes = ['image/jpeg', 'image/pjpeg', 'image/png'];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Formato de arquivo inválido. Envie JPG ou PNG.'));
  }
};

module.exports = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // Tamanho máximo: 2MB
  }
});