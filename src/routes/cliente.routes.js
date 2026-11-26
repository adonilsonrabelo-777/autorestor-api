
import { Router } from "express";

import {
  criarCliente,
  listarClientes,
  buscarClientePorId,
  atualizarCliente,
  excluirCliente
} from "../controllers/cliente.controller.js";

import {
  autenticar,
  autorizarAdmin
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as operações exigem autenticação e perfil ADMIN
router.use(autenticar, autorizarAdmin);

router.post("/", criarCliente);
router.get("/", listarClientes);
router.get("/:id", buscarClientePorId);
router.put("/:id", atualizarCliente);
router.delete("/:id", excluirCliente);

export default router;

