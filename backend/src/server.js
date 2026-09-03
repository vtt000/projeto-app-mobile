const express = require('express');
const cors = require('cors');
const path = require('path');
const upload = require('./config/multer');
const { ensureAuthenticated, ensureAdmin, SECRET_KEY } = require('./middlewares/auth');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

// Servir arquivos de imagens estáticas
app.use('/files', express.static(path.resolve(__dirname, '..', 'uploads')));

// Rota de Login para gerar Token (role: 'ADMIN' ou 'USER')
app.post('/login', (req, res) => {
  const { email, role } = req.body;
  const token = jwt.sign({ id: 1, email, role: role || 'USER' }, SECRET_KEY, { expiresIn: '1d' });
  return res.json({ token });
});

// Rota para cadastrar item com foto (Protegida para ADMIN)
app.post('/products', ensureAuthenticated, ensureAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhuma imagem enviada' });
  }

  const { title, price } = req.body;
  const imageUrl = `http://localhost:3333/files/${req.file.filename}`;

  return res.status(201).json({
    message: 'Produto cadastrado com sucesso!',
    product: { title, price, imageUrl }
  });
});

app.listen(3333, () => console.log('🚀 Servidor rodando na porta 3333!'));