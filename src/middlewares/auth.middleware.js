
import jwt from "jsonwebtoken";

// Verifica se o usuário está autenticado
export function autenticar(req, res, next) {
  try {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
      return res.status(401).json({
        mensagem: "Acesso não autorizado. Informe um token JWT."
      });
    }

    const token = cabecalho.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET não configurada.");

      return res.status(500).json({
        mensagem: "Configuração de autenticação indisponível."
      });
    }

    const dadosToken = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = {
      id: dadosToken.sub,
      perfil: dadosToken.perfil
    };

    next();
  } catch (error) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado."
    });
  }
}

// Permite acesso somente a administradores
export function autorizarAdmin(req, res, next) {
  if (!req.usuario || req.usuario.perfil !== "ADMIN") {
    return res.status(403).json({
      mensagem: "Acesso permitido somente para administradores."
    });
  }

  next();
}
