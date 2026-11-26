
import { Router } from "express";

import {
    criarOrdemServico,
    listarOrdensServico,
    buscarOrdemServicoPorId,
    atualizarOrdemServico,
    excluirOrdemServico
} from "../controllers/ordemServico.controller.js";

import {
    autenticar,
    autorizarAdmin
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todas as operações exigem autenticação e perfil ADMIN
router.use(autenticar, autorizarAdmin);

// POST - Cadastrar ordem de serviço
router.post("/", criarOrdemServico);

// GET - Listar todas as ordens de serviço
router.get("/", listarOrdensServico);

// GET - Consultar ordem de serviço por ID
router.get("/:id", buscarOrdemServicoPorId);

// PUT - Atualizar ordem de serviço
router.put("/:id", atualizarOrdemServico);

// DELETE - Excluir ordem de serviço
router.delete("/:id", excluirOrdemServico);

export default router;
