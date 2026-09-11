const express = require('express');
const cors = require('cors');
const path = require('path');
const upload = require('./config/multer');
const { ensureAuthenticated, ensureAdmin, SECRET_KEY } = require('./middlewares/auth');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

// Banco de dados temporário em memória para salvar os posts
let posts = [];

// Servir arquivos de imagens estáticas
app.use('/files', express.static(path.resolve(__dirname, '..', 'uploads')));

// Rota de login para gerar Token (role: 'ADMIN' ou 'USER')
app.post('/login', (req, res) => {
  const { email, role } = req.body;
  const token = jwt.sign({ id: 1, email, role: role || 'USER' }, SECRET_KEY, { expiresIn: '1d' });
  return res.json({ token });
});

// Rota para listar todas as fotos (READ do CRUD)
app.get('/posts', (req, res) => {
  return res.json(posts);
});

// Rota para cadastrar foto com Título e Descrição (CREATE do CRUD)
app.post('/posts', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhuma imagem enviada' });
  }

  const { title, description } = req.body;
  const hostIp = '192.168.100.102'; // Seu IP da rede local

  const newPost = {
    id: String(Date.now()),
    title: title || req.file.originalname,
    description: description || '',
    name: req.file.originalname,
    url: `http://${hostIp}:3333/files/${req.file.filename}`
  };

  posts.unshift(newPost); // Adiciona o item no início da lista
  return res.status(201).json(newPost);
});

// Rota para deletar foto por ID (DELETE do CRUD)
app.delete('/posts/:id', (req, res) => {
  const { id } = req.params;
  posts = posts.filter(post => post.id !== id);
  return res.status(200).json({ message: 'Imagem removida com sucesso!' });
});

app.listen(3333, () => {
  console.log('🚀 Servidor rodando na porta 3333!');
});