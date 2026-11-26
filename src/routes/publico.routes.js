import { Router } from "express";
import { acompanharVeiculo } from "../controllers/publico.controller.js";

const router = Router();

router.get("/:token", acompanharVeiculo);

export default router;