import { prisma } from "../config/prisma.js";
import {
  cadastrarUsuarioSchema,
  loginSchema,
  solicitarRecuperacaoSchema,
  redefinirSenhaSchema
} from "../validators/auth.validator.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "crypto";

// Cadastro do primeiro administrador
export async function cadastrarUsuario(req, res) {
  try {
    const validacao = cadastrarUsuarioSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({
        mensagem: "Dados inválidos.",
        erros: validacao.error.flatten().fieldErrors
      });
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const quantidadeUsuarios = await tx.usuario.count();

      if (quantidadeUsuarios > 0) {
        return null;
      }

      const { nome, email, senha } = validacao.data;
      const senhaHash = await bcrypt.hash(senha, 12);

      return tx.usuario.create({
        data: {
          nome,
          email,
          senhaHash,
          perfil: "ADMIN"
        },
        select: {
          id: true,
          nome: true,
          email: true,
          perfil: true,
          createdAt: true
        }
      });
    });

    if (!resultado) {
      return res.status(403).json({
        mensagem: "O cadastro inicial já foi realizado."
      });
    }

    return res.status(201).json({
      mensagem: "Primeiro administrador cadastrado com sucesso!",
      usuario: resultado
    });
  } catch (error) {
    console.error("Erro no cadastro:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar administrador."
    });
  }
}

// Login do administrador
export async function login(req, res) {
  try {
    const validacao = loginSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({
        mensagem: "Dados inválidos.",
        erros: validacao.error.flatten().fieldErrors
      });
    }

    const { email, senha } = validacao.data;

    const usuario = await prisma.usuario.findUnique({
      where: { email }
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senhaHash
    );

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET não configurada.");

      return res.status(500).json({
        mensagem: "Configuração de autenticação indisponível."
      });
    }

    const token = jwt.sign(
      { perfil: usuario.perfil },
      process.env.JWT_SECRET,
      {
        subject: usuario.id,
        expiresIn: process.env.JWT_EXPIRES_IN || "1h"
      }
    );

    return res.status(200).json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      }
    });
  } catch (error) {
    console.error("Erro no login:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
}

// Solicitação de recuperação de senha
export async function solicitarRecuperacao(req, res) {
  try {
    const validacao = solicitarRecuperacaoSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({
        mensagem: "Dados inválidos.",
        erros: validacao.error.flatten().fieldErrors
      });
    }

    const { email } = validacao.data;

    const usuario = await prisma.usuario.findUnique({
      where: { email }
    });

    const resposta = {
      mensagem: "Se o e-mail estiver cadastrado, as instruções de recuperação serão disponibilizadas."
    };

    // Não revela se o e-mail existe.
    if (!usuario) {
      return res.status(200).json(resposta);
    }

    // Token aleatório forte. Apenas o hash será armazenado no banco.
    const token = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const agora = new Date();
    const expiracao = new Date(agora.getTime() + 15 * 60 * 1000);

    await prisma.$transaction(async (tx) => {
      // Invalida solicitações anteriores ainda não utilizadas.
      await tx.tokenRecuperacao.updateMany({
        where: {
          usuarioId: usuario.id,
          usedAt: null
        },
        data: {
          usedAt: agora
        }
      });

      await tx.tokenRecuperacao.create({
        data: {
          tokenHash,
          usuarioId: usuario.id,
          expiresAt: expiracao
        }
      });
    });

    // Em desenvolvimento, disponibiliza o token para os testes.
    // Em produção, ele deverá ser enviado por e-mail.
    if (process.env.NODE_ENV !== "production") {
      resposta.tokenDesenvolvimento = token;
      resposta.validade = "15 minutos";
    }

    return res.status(200).json(resposta);
  } catch (error) {
    console.error("Erro na recuperação de senha:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao solicitar recuperação de senha."
    });
  }
}

// Redefinição de senha usando token
export async function redefinirSenha(req, res) {
  try {
    const validacao = redefinirSenhaSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({
        mensagem: "Dados inválidos.",
        erros: validacao.error.flatten().fieldErrors
      });
    }

    const { token, novaSenha } = validacao.data;

    // Calcula o hash para localizar o token armazenado.
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const agora = new Date();

    const registro = await prisma.tokenRecuperacao.findUnique({
      where: { tokenHash }
    });

    if (
      !registro ||
      registro.usedAt !== null ||
      registro.expiresAt <= agora
    ) {
      return res.status(400).json({
        mensagem: "Token inválido, expirado ou já utilizado."
      });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 12);

    // Marca o token como utilizado e altera a senha.
    const atualizado = await prisma.$transaction(async (tx) => {
      const resultado = await tx.tokenRecuperacao.updateMany({
        where: {
          id: registro.id,
          usedAt: null,
          expiresAt: {
            gt: agora
          }
        },
        data: {
          usedAt: agora
        }
      });

      if (resultado.count !== 1) {
        return false;
      }

      await tx.usuario.update({
        where: {
          id: registro.usuarioId
        },
        data: {
          senhaHash
        }
      });

      return true;
    });

    if (!atualizado) {
      return res.status(400).json({
        mensagem: "Token inválido, expirado ou já utilizado."
      });
    }

    return res.status(200).json({
      mensagem: "Senha redefinida com sucesso! Faça login com sua nova senha."
    });
  } catch (error) {
    console.error("Erro ao redefinir senha:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao redefinir senha."
    });
  }
}