const jwt = require('jsonwebtoken');
const SECRET_KEY = 'sua_chave_secreta_aqui';

// Middleware para verificar se o usuário está autenticado
function ensureAuthenticated(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token não fornecido' });

  const [, token] = authHeader.split(' ');
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

// Middleware para verificar perfil de Admin
function ensureAdmin(req, res, next) {
  if (req.user && req.user.role === 'ADMIN') {
    return next();
  }
  return res.status(403).json({ error: 'Acesso negado: Requer perfil de Administrador' });
}

module.exports = { ensureAuthenticated, ensureAdmin, SECRET_KEY };