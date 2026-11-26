import { Router } from "express";

import {
  cadastrarUsuario,
  login,
  solicitarRecuperacao,
  redefinirSenha
} from "../controllers/auth.controller.js";

const router = Router();

// Cadastro do primeiro administrador
router.post("/cadastro", cadastrarUsuario);

// Login
router.post("/login", login);

// Solicitação de recuperação de senha
router.post("/recuperacao", solicitarRecuperacao);

// Redefinição de senha
router.post("/redefinir-senha", redefinirSenha);

export default router;