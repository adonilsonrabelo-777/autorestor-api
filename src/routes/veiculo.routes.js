
import { Router } from "express";

import {
  criarVeiculo,
  listarVeiculos,
  buscarVeiculoPorId,
  atualizarVeiculo,
  excluirVeiculo
} from "../controllers/veiculo.controller.js";

import {
  autenticar,
  autorizarAdmin
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as operações exigem autenticação e perfil ADMIN
router.use(autenticar, autorizarAdmin);

router.post("/", criarVeiculo);
router.get("/", listarVeiculos);
router.get("/:id", buscarVeiculoPorId);
router.put("/:id", atualizarVeiculo);
router.delete("/:id", excluirVeiculo);

export default router;
